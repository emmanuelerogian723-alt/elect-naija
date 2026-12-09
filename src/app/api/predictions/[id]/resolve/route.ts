import { z } from 'zod';
import { prisma } from '@/lib/db';
import { getSessionUser, canResolve } from '@/lib/auth';
import { ok, bad } from '@/lib/http';

const Schema = z.object({
  correctOptionId: z.string().optional(),
  numericAnswer: z.number().finite().optional(),
  evidenceUrl: z.string().url(),
  note: z.string().max(500).optional(),
});

export async function POST(req: Request, { params }: { params: { id: string } }) {
  const user = await getSessionUser();
  if (!user) return bad('Sign in', 401);
  if (!canResolve(user.role)) return bad('You do not have permission to resolve predictions', 403);
  const parsed = Schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return bad('Evidence URL and a result are required', 422);

  try {
    const summary = await prisma.$transaction(async (tx) => {
      const ch = await tx.predictionChallenge.findUnique({
        where: { id: params.id }, include: { entries: true },
      });
      if (!ch) throw new Error('NOT_FOUND');
      if (ch.status === 'RESOLVED') throw new Error('ALREADY_RESOLVED');
      if (ch.status === 'VOID') throw new Error('VOIDED');

      const result = await tx.predictionResult.create({
        data: {
          challengeId: ch.id,
          correctOptionId: parsed.data.correctOptionId ?? null,
          numericAnswer: parsed.data.numericAnswer ?? null,
          evidenceUrl: parsed.data.evidenceUrl,
          note: parsed.data.note ?? null,
        },
      });

      let correctCount = 0;
      for (const entry of ch.entries) {
        const correct = parsed.data.correctOptionId
          ? entry.optionId === parsed.data.correctOptionId
          : parsed.data.numericAnswer !== undefined && entry.numericValue !== null
            ? Math.abs(Number(entry.numericValue) - parsed.data.numericAnswer) <= 0.01
            : false;
        if (correct) correctCount += 1;
        await tx.predictionScore.upsert({
          where: { userId_challengeId: { userId: entry.userId, challengeId: ch.id } },
          create: { userId: entry.userId, challengeId: ch.id, correct, points: correct ? ch.points : 0 },
          update: { correct, points: correct ? ch.points : 0 },
        });
        if (correct) {
          await tx.profile.updateMany({
            where: { userId: entry.userId }, data: { points: { increment: ch.points } },
          });
          await tx.notification.create({
            data: {
              userId: entry.userId, kind: 'COMPETITION_RESULT',
              title: 'You called it right',
              body: `+${ch.points} points in ${ch.title}`,
              href: `/predictions/${ch.slug}`,
            },
          });
        }
      }

      await tx.predictionChallenge.update({
        where: { id: ch.id },
        data: {
          status: 'RESOLVED', resolvedAt: new Date(), resolvedById: user.id,
          resolvedOptionId: parsed.data.correctOptionId ?? null,
          evidenceUrl: parsed.data.evidenceUrl,
        },
      });
      await tx.auditLog.create({
        data: {
          actorId: user.id, action: 'prediction.resolve', target: ch.id,
          meta: JSON.stringify({ resultId: result.id, correctCount, entries: ch.entries.length }),
        },
      });
      return { resultId: result.id, correctCount, entries: ch.entries.length };
    });
    return ok({ resolved: true, ...summary });
  } catch (e) {
    const msg = e instanceof Error ? e.message : 'UNKNOWN';
    const map: Record<string, [string, number]> = {
      NOT_FOUND: ['Challenge not found', 404],
      ALREADY_RESOLVED: ['This challenge is already resolved', 409],
      VOIDED: ['This challenge was voided', 409],
    };
    const [m, s] = map[msg] || ['Could not resolve', 500];
    return bad(m, s);
  }
}
