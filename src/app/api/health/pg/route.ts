import { NextResponse } from 'next/server';
import { Client } from 'pg';
import dns from 'node:dns/promises';

export const dynamic = 'force-dynamic';

export async function GET() {
  const raw = process.env.DIRECT_URL || process.env.DATABASE_URL || '';
  const url = raw.split('?')[0];
  const u = new URL(url);
  const host = u.hostname;
  const out: any = { host, port: u.port, user: u.username, db: u.pathname.slice(1), node: process.version };

  try {
    out.dns = (await dns.lookup(host, { all: true })).map((a) => `${a.address}/${a.family}`);
  } catch (e: any) {
    out.dns = 'lookup failed: ' + e.code;
  }

  const attempt = async (label: string, cfg: any) => {
    const c = new Client({ ...cfg, connectionTimeoutMillis: 12000 });
    try {
      await c.connect();
      const r = await c.query('select 1 as one');
      await c.end();
      return { label, ok: true, one: r.rows[0].one };
    } catch (e: any) {
      try { await c.end(); } catch {}
      return { label, ok: false, code: e?.code ?? null, msg: String(e?.message || e).slice(0, 160), stack: String(e?.stack || '').split('\n').slice(0, 2).join(' | ') };
    }
  };

  const base = { host, port: Number(u.port || 5432), user: u.username, password: decodeURIComponent(u.password), database: u.pathname.slice(1) };
  out.attempts = [];
  out.attempts.push(await attempt('explicit+noverify', { ...base, ssl: { rejectUnauthorized: false, servername: host } }));
  out.attempts.push(await attempt('connstring+noverify', { connectionString: url, ssl: { rejectUnauthorized: false } }));
  out.attempts.push(await attempt('explicit+tls13', { ...base, ssl: { rejectUnauthorized: false, servername: host, minVersion: 'TLSv1.3' as const } }));
  out.attempts.push(await attempt('explicit+no-tls', base));
  return NextResponse.json(out, { status: 200 });
}
