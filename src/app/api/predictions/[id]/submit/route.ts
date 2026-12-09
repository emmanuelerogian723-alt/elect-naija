import { z } from 'zod';
import { Prisma } from '@prisma/client';
import { prisma } from '@/lib/db';
import { getSessionUser } from '@/lib/auth';
import { ok, bad, rateLimit } from '@/lib/http';

const Schema = z.object({
  optionId: z.string().optional(),
  numericValue: z.number().finite().optional(),
});

export async function POST(req: Request, { params }: { params: { id: string } }) {
  const user = await getSessionUser();
  if (!user) return bad('Sign in to predict', 401);
  if (!rateLimit('predict:' + user.id, 40, 60_000)) return bad('Slow down', 429);
  const parsed = Schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return bad('Invalid input', 422);

  try {
    const entry = await prisma.$transaction(async (tx) => {
      const ch = await tx.predictionChallenge.findUnique({
        where: { id: params.id }, include: { options: true },
      });
      if (!ch) throw new Error('NOT_FOUND');
      if (ch.status !== 'OPEN') throw new Error('LOCKED');
      const now = new Date();
      if (now > ch.closesAt) throw new Error('DEADLINE_PASSED');
      if (ch.type === 'NUMERICAL') {
        if (parsed.data.numericValue === undefined) throw new Error('NEEDS_NUMBER');
      } else {
        if (!parsed.data.optionId) throw new Error('NEEDS_OPTION');
        if (!ch.options.some((o) => o.id === parsed.data.optionId)) throw new Error('BAD_OPTION');
      }
      const existing = await tx.predictionEntry.findUnique({
        where: { challengeId_userId: { challengeId: ch.id, userId: user.id } }, select: { id: true },
      });
      if (existing) throw new Error('ALREADY_ENTERED');

      const created = await tx.predictionEntry.create({
        data: {
          challengeId: ch.id, userId: user.id,
          optionId: ch.type === 'NUMERICAL' ? null : parsed.data.optionId,
          numericValue: parsed.data.numericValue ?? null,
        },
        select: { id: true, createdAt: true },
      });
      await tx.auditLog.create({ data: { actorId: user.id, action: 'prediction.submit', target: ch.id } });
      return created;
    });
    return ok({ entry }, { status: 201 });
  } catch (e) {
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === 'P2002') {
      return bad('You already entered this challenge', 409);
    }
    const msg = e instanceof Error ? e.message : 'UNKNOWN';
    const map: Record<string, [string, number]> = {
      NOT_FOUND: ['Challenge not found', 404], LOCKED: ['Predictions are locked', 409],
      DEADLINE_PASSED: ['The deadline has passed', 409], NEEDS_OPTION: ['Pick an option', 422],
      NEEDS_NUMBER: ['Enter a number', 422], BAD_OPTION: ['Unknown option', 422],
      ALREADY_ENTERED: ['You already entered this challenge', 409],
    };
    const [m, s] = map[msg] || ['Could not save your prediction', 500];
    return bad(m, s);
  }
}
