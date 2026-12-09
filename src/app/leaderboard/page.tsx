import Link from 'next/link';
import { prisma } from '@/lib/db';
import { safe } from '@/lib/dbsafe';
import { DbNotice } from '@/components/dbnotice';
import { Card, Chip } from '@/components/ui';

export const dynamic = 'force-dynamic';

export default async function LeaderboardPage({ searchParams }: { searchParams: { scope?: string; page?: string } }) {
  const scope = searchParams.scope || 'global';
  const page = Math.max(Number(searchParams.page || 1), 1);
  const take = 25;
  const since = new Date();
  if (scope === 'weekly') since.setDate(since.getDate() - 7);
  if (scope === 'monthly') since.setMonth(since.getMonth() - 1);

  let rows: { rank: number; name: string; username: string; points: number }[] = [];
  let dbOk = true;

  if (scope === 'weekly' || scope === 'monthly') {
    const groupedRes = await safe(() => prisma.predictionScore.groupBy({
      by: ['userId'], where: { createdAt: { gte: since } },
      _sum: { points: true }, orderBy: { _sum: { points: 'desc' } },
      skip: (page - 1) * take, take,
    }), [] as any[]);
    const grouped = groupedRes.data;
    dbOk = groupedRes.ok;
    const users = await prisma.user.findMany({
      where: { id: { in: grouped.map((g) => g.userId) } },
      select: { id: true, username: true, profile: { select: { displayName: true } } },
    });
    const byId = new Map(users.map((u) => [u.id, u]));
    rows = grouped.map((g: any, i: number) => ({
      rank: (page - 1) * take + i + 1,
      name: byId.get(g.userId)?.profile?.displayName ?? 'Member',
      username: byId.get(g.userId)?.username ?? '',
      points: g._sum.points ?? 0,
    }));
  } else {
    const profilesRes = await safe(() => prisma.profile.findMany({
      where: { isPublic: true }, orderBy: [{ points: 'desc' }, { userId: 'asc' }],
      skip: (page - 1) * take, take,
      include: { user: { select: { username: true } } },
    }), [] as any[]);
    const profiles = profilesRes.data;
    dbOk = profilesRes.ok;
    rows = profiles.map((p: any, i: number) => ({
      rank: (page - 1) * take + i + 1,
      name: p.displayName, username: p.user.username, points: p.points,
    }));
  }

  const tabs = [['global', 'All time'], ['weekly', 'This week'], ['monthly', 'This month']];

  return (
    <main className="mx-auto max-w-4xl px-4 py-10">
      <h1 className="text-3xl font-extrabold">Leaderboard</h1>
      <p className="text-black/55 mt-2">Ranked by prediction points. Ties break by account age.</p>
      <div className="mt-5 flex gap-2">
        {tabs.map(([k, label]) => (
          <Link key={k} href={`/leaderboard?scope=${k}`}
            className={`chip ${scope === k ? 'bg-emerald2 text-white' : 'bg-white border border-black/10 text-black/60'}`}>{label}</Link>
        ))}
      </div>
      <Card className="mt-5 p-0 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-black/[.03] text-left text-[11px] uppercase tracking-wider text-black/45">
            <tr><th className="p-3">Rank</th><th className="p-3">Member</th><th className="p-3 text-right">Points</th></tr>
          </thead>
          <tbody>
            {rows.length === 0 && (
              <tr><td colSpan={3} className="p-8 text-center text-black/50">No scores recorded yet for this period.</td></tr>
            )}
            {rows.map((r) => (
              <tr key={r.username + r.rank} className="border-t border-black/5">
                <td className="p-3 font-bold text-black/40">{r.rank}</td>
                <td className="p-3"><div className="font-semibold">{r.name}</div><div className="text-xs text-black/40">@{r.username}</div></td>
                <td className="p-3 text-right num font-extrabold text-emerald2">{r.points}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
      <div className="mt-4 flex justify-between">
        {page > 1 ? <Link className="btn-ghost" href={`/leaderboard?scope=${scope}&page=${page - 1}`}>← Previous</Link> : <span />}
        {rows.length === take ? <Link className="btn-ghost" href={`/leaderboard?scope=${scope}&page=${page + 1}`}>Next →</Link> : <span />}
      </div>
    </main>
  );
}
