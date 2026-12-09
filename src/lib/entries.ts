import { prisma } from '@/lib/db';

/**
 * Turns a successful payment into a live prediction entry.
 * Idempotent: the unique (challengeId, userId) constraint means a replayed
 * webhook can never create a second entry or charge twice.
 */
export async function activateEntry(reference: string) {
  const payment = await prisma.payment.findUnique({ where: { reference } });
  if (!payment) return { ok: false, reason: 'unknown reference' as const };
  if (payment.status === 'success') return { ok: true, already: true as const, payment };

  const challengeId = payment.challengeId;
  if (!challengeId) return { ok: false, reason: 'payment has no challenge' as const };

  const challenge = await prisma.predictionChallenge.findUnique({ where: { id: challengeId } });
  if (!challenge) return { ok: false, reason: 'challenge missing' as const };
  if (new Date(challenge.closesAt).getTime() < Date.now()) {
    return { ok: false, reason: 'this prediction has closed' as const };
  }

  const existing = await prisma.predictionEntry.findUnique({
    where: { challengeId_userId: { challengeId, userId: payment.userId } },
  });
  if (existing) {
    await prisma.payment.update({ where: { id: payment.id }, data: { status: 'success' } });
    return { ok: true, already: true as const, payment };
  }

  await prisma.$transaction([
    prisma.predictionEntry.create({
      data: { challengeId, userId: payment.userId, optionId: payment.optionId ?? null },
    }),
    prisma.payment.update({ where: { id: payment.id }, data: { status: 'success' } }),
    prisma.auditLog.create({
      data: {
        actorId: payment.userId,
        action: 'prediction.paid_entry',
        target: challengeId,
        meta: JSON.stringify({ reference, amountKobo: payment.amountKobo }),
      },
    }),
  ]);
  return { ok: true, already: false as const, payment };
}
