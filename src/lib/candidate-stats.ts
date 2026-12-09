import { prisma } from './db';

export type Stats = { up: number; mid: number; down: number; total: number; delta: number };

export async function statsFor(slug: string): Promise<Stats> {
  let rows: any[] = [];
  try {
    rows = await (prisma.candidateVote.groupBy as any)({
      by: ['stance'], where: { candidate: slug }, _count: { _all: true },
    });
  } catch {
    return { up: 0, mid: 0, down: 0, total: 0, delta: 0 };
  }
  const pick = (s: number) => rows.find((r) => r.stance === s)?._count._all ?? 0;
  const up = pick(1), mid = pick(0), down = pick(-1);
  return { up, mid, down, total: up + mid + down, delta: up - down };
}

export async function allStats(slugs: string[]) {
  let rows: any[] = [];
  try {
    rows = await (prisma.candidateVote.groupBy as any)({
      by: ['candidate', 'stance'], where: { candidate: { in: slugs } }, _count: { _all: true },
    });
  } catch {
    rows = [];
  }
  const out: Record<string, Stats> = {};
  for (const s of slugs) out[s] = { up: 0, mid: 0, down: 0, total: 0, delta: 0 };
  for (const r of rows) {
    const o = out[r.candidate]; const n = r._count._all;
    if (r.stance === 1) o.up = n; else if (r.stance === 0) o.mid = n; else o.down = n;
  }
  for (const s of slugs) { const o = out[s]; o.total = o.up + o.mid + o.down; o.delta = o.up - o.down; }
  return out;
}

// Daily net delta for the trend chart, built only from real vote timestamps.
export async function trendFor(slug: string, days = 14) {
  const since = new Date(Date.now() - days * 86400_000);
  let rows: any[] = [];
  try {
    rows = await (prisma.candidateVote.findMany as any)({
      where: { candidate: slug, createdAt: { gte: since } }, select: { stance: true, createdAt: true },
    });
  } catch {
    rows = [];
  }
  const buckets: Record<string, number> = {};
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(Date.now() - i * 86400_000).toISOString().slice(0, 10);
    buckets[d] = 0;
  }
  for (const r of rows) {
    const d = r.createdAt.toISOString().slice(0, 10);
    if (d in buckets) buckets[d] += r.stance;
  }
  return Object.entries(buckets).map(([date, net]) => ({ date, net }));
}
