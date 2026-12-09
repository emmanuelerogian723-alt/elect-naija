import { NextResponse } from 'next/server';

export function ok(data: unknown, init?: ResponseInit) { return NextResponse.json(data, init); }
export function bad(message: string, status = 400, extra?: Record<string, unknown>) {
  return NextResponse.json({ error: message, ...extra }, { status });
}

const buckets = new Map<string, { n: number; t: number }>();
export function rateLimit(key: string, limit: number, windowMs: number) {
  const now = Date.now();
  const b = buckets.get(key);
  if (!b || now - b.t > windowMs) { buckets.set(key, { n: 1, t: now }); return true; }
  if (b.n >= limit) return false;
  b.n += 1; return true;
}
export function clientKey(req: Request) {
  const f = req.headers.get('x-forwarded-for') || '';
  return (f.split(',')[0] || 'local').trim();
}
