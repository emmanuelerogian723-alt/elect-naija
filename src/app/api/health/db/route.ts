import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET() {
  const started = Date.now();
  try {
    const r = await prisma.$queryRawUnsafe<{ now: Date }[]>('select now() as now');
    return NextResponse.json({ ok: true, ms: Date.now() - started, now: r[0]?.now, host: (process.env.DATABASE_URL || '').split('@')[1]?.split('/')[0] });
  } catch (e: any) {
    return NextResponse.json({
      ok: false,
      ms: Date.now() - started,
      code: e?.code ?? null,
      message: String(e?.message || e).slice(0, 300),
      host: (process.env.DATABASE_URL || '').split('@')[1]?.split('/')[0] ?? null,
    }, { status: 500 });
  }
}
