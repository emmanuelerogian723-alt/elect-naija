import { NextResponse } from 'next/server';
import { validSignature } from '@/lib/paystack';
import { activateEntry } from '@/lib/entries';

export async function POST(req: Request) {
  const raw = await req.text();
  const sig = req.headers.get('x-paystack-signature');
  if (!validSignature(raw, sig)) {
    return NextResponse.json({ error: 'bad signature' }, { status: 401 });
  }
  let event: any = {};
  try { event = JSON.parse(raw); } catch { return NextResponse.json({ ok: true }); }

  if (event?.event === 'charge.success' && event?.data?.reference) {
    await activateEntry(String(event.data.reference));
  }
  return NextResponse.json({ ok: true });
}
