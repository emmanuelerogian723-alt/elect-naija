import { z } from 'zod';
import { Prisma } from '@prisma/client';
import { prisma } from '@/lib/db';
import { getSessionUser } from '@/lib/auth';
import { ok, bad, rateLimit, clientKey } from '@/lib/http';

const Schema = z.object({ optionId: z.string().min(1), text: z.string().max(500).optional() });

export async function POST(req: Request, { params }: { params: { id: string } }) {
  const user = await getSessionUser();
  if (!user) return bad('Sign in to respond', 401);
  if (!rateLimit('poll:' + user.id, 30, 60_000)) return bad('Slow down', 429);
  const parsed = Schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return bad('Invalid input', 422);

  try {
    const result = await prisma.$transaction(async (tx) => {
      const poll = await tx.poll.findFirst({
        where: { id: params.id, deletedAt: null },
        include: { options: true },
      });
      if (!poll) throw new Error('NOT_FOUND');
      if (poll.status !== 'OPEN') throw new Error('POLL_CLOSED');
      const now = new Date();
      if (now < poll.opensAt) throw new Error('NOT_OPEN');
      if (now > poll.closesAt) throw new Error('DEADLINE_PASSED');
      if (!poll.options.some((o) => o.id === parsed.data.optionId)) throw new Error('BAD_OPTION');

      const existing = await tx.pollResponse.findUnique({
        where: { pollId_userId: { pollId: poll.id, userId: user.id } }, select: { id: true },
      });
      if (existing) throw new Error('ALREADY_RESPONDED');

      const created = await tx.pollResponse.create({
        data: {
          pollId: poll.id, optionId: parsed.data.optionId, userId: user.id,
          stateId: user.stateId, text: parsed.data.text?.trim() || null,
        },
        select: { id: true, createdAt: true },
      });
      await tx.auditLog.create({
        data: { actorId: user.id, action: 'poll.respond', target: poll.id },
      });
      return created;
    });
    return ok({ response: result }, { status: 201 });
  } catch (e) {
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === 'P2002') {
      return bad('You already answered this poll', 409);
    }
    const msg = e instanceof Error ? e.message : 'UNKNOWN';
    const map: Record<string, [string, number]> = {
      NOT_FOUND: ['Poll not found', 404], POLL_CLOSED: ['This poll is closed', 409],
      NOT_OPEN: ['This poll has not opened yet', 409],
      DEADLINE_PASSED: ['The deadline has passed', 409],
      BAD_OPTION: ['That option is not part of this poll', 422],
      ALREADY_RESPONDED: ['You already answered this poll', 409],
    };
    const [m, s] = map[msg] || ['Could not record your response', 500];
    return bad(m, s);
  }
}
