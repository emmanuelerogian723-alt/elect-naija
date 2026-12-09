import { NextResponse } from 'next/server';
import { verify } from '@/lib/paystack';
import { activateEntry } from '@/lib/entries';

export async function GET(req: Request) {
  const reference = new URL(req.url).searchParams.get('reference');
  if (!reference) return NextResponse.json({ error: 'reference required' }, { status: 400 });

  const tx = await verify(reference);
  if (!tx) return NextResponse.json({ error: 'Could not verify with Paystack' }, { status: 502 });
  if (tx.status !== 'success') return NextResponse.json({ ok: false, status: tx.status }, { status: 402 });

  const result = await activateEntry(reference);
  return NextResponse.json({ ...result });
}
