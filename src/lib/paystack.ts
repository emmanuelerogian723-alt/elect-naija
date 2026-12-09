import crypto from 'node:crypto';

const SECRET = process.env.PAYSTACK_SECRET_KEY || '';
const BASE = 'https://api.paystack.co';

export const paystackReady = () => SECRET.startsWith('sk_');

export async function initialise(opts: {
  email: string; amountKobo: number; reference: string; callbackUrl: string; metadata?: Record<string, unknown>;
}) {
  const res = await fetch(`${BASE}/transaction/initialize`, {
    method: 'POST',
    headers: { authorization: `Bearer ${SECRET}`, 'content-type': 'application/json' },
    body: JSON.stringify({
      email: opts.email,
      amount: opts.amountKobo,
      reference: opts.reference,
      callback_url: opts.callbackUrl,
      metadata: opts.metadata ?? {},
    }),
    cache: 'no-store',
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok || !body?.status) {
    throw new Error(body?.message || `paystack rejected the request (${res.status})`);
  }
  return body.data as { authorization_url: string; access_code: string; reference: string };
}

export async function verify(reference: string) {
  const res = await fetch(`${BASE}/transaction/verify/${encodeURIComponent(reference)}`, {
    headers: { authorization: `Bearer ${SECRET}` },
    cache: 'no-store',
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok || !body?.status) return null;
  return body.data as { status: string; amount: number; reference: string; metadata?: Record<string, any>; customer?: { email?: string } };
}

// Paystack signs the raw webhook body with sha512 of the secret.
export function validSignature(rawBody: string, signature: string | null) {
  if (!SECRET || !signature) return false;
  const expected = crypto.createHmac('sha512', SECRET).update(rawBody).digest('hex');
  try {
    return crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(signature));
  } catch {
    return false;
  }
}
