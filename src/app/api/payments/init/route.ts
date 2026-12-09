import { NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/db';
import { getSessionUser } from '@/lib/auth';
import { initialise, paystackReady } from '@/lib/paystack';

const Body = z.object({
  challengeId: z.string().min(1),
  optionId: z.string().min(1),
});

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: 'Sign in first' }, { status: 401 });
  if (!paystackReady()) {
    return NextResponse.json({ error: 'Payments are not configured yet. Add PAYSTACK_SECRET_KEY.' }, { status: 503 });
  }

  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: 'Pick an option first' }, { status: 400 });

  const challenge = await prisma.predictionChallenge.findUnique({
    where: { id: parsed.data.challengeId },
    include: { options: true },
  });
  if (!challenge) return NextResponse.json({ error: 'Prediction not found' }, { status: 404 });
  if (challenge.status !== 'OPEN' || new Date(challenge.closesAt).getTime() < Date.now()) {
    return NextResponse.json({ error: 'This prediction is closed' }, { status: 409 });
  }
  if (!challenge.options.some((o) => o.id === parsed.data.optionId)) {
    return NextResponse.json({ error: 'That option does not belong to this prediction' }, { status: 400 });
  }

  const already = await prisma.predictionEntry.findUnique({
    where: { challengeId_userId: { challengeId: challenge.id, userId: user.id } },
  });
  if (already) return NextResponse.json({ error: 'You already entered this prediction' }, { status: 409 });

  const fee = Math.max(500, challenge.entryFee || 500); // ₦500 floor, in naira
  const reference = `EN-${challenge.id.slice(-6)}-${user.id.slice(-6)}-${Date.now()}`;

  await prisma.payment.create({
    data: {
      userId: user.id,
      reference,
      amountKobo: fee * 100,
      status: 'pending',
      purpose: 'prediction',
      challengeId: challenge.id,
      optionId: parsed.data.optionId,
    },
  });

  try {
    const origin = new URL(req.url).origin;
    const tx = await initialise({
      email: user.email,
      amountKobo: fee * 100,
      reference,
      callbackUrl: `${origin}/payments/return?reference=${reference}`,
      metadata: { challengeId: challenge.id, optionId: parsed.data.optionId, userId: user.id },
    });
    return NextResponse.json({ ok: true, authorization_url: tx.authorization_url, reference, fee });
  } catch (e: any) {
    await prisma.payment.update({ where: { reference }, data: { status: 'failed' } });
    return NextResponse.json({ error: String(e?.message || e).slice(0, 200) }, { status: 502 });
  }
}
