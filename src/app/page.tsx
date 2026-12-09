import Link from 'next/link';
import { prisma } from '@/lib/db';
import { safe } from '@/lib/dbsafe';
import { DbNotice } from '@/components/dbnotice';
import { Card, Stat, Chip, Bar, Disclaimer } from '@/components/ui';
import { FRONT } from '@/data/candidates';
import { allStats } from '@/lib/candidate-stats';
import { Portrait, PartyTag } from '@/components/candidate-ui';

export const dynamic = 'force-dynamic';

export default async function Home() {
  const frontStats = await allStats(FRONT.map((c) => c.slug));
  const live = await safe(async () => {
    const [users, responses, entries, polls, challenges, topPolls, openChallenges, leaders] = await Promise.all([
    prisma.user.count({ where: { deletedAt: null } }),
    prisma.pollResponse.count(),
    prisma.predictionEntry.count(),
    prisma.poll.count({ where: { deletedAt: null } }),
    prisma.predictionChallenge.count(),
    prisma.poll.findMany({
      where: { status: 'OPEN', deletedAt: null }, take: 3, orderBy: { createdAt: 'desc' },
      include: { options: { orderBy: { order: 'asc' } }, _count: { select: { responses: true } } },
    }),
    prisma.predictionChallenge.findMany({
      where: { status: 'OPEN' }, take: 3, orderBy: { closesAt: 'asc' },
      include: { _count: { select: { entries: true } } },
    }),
    prisma.profile.findMany({ where: { isPublic: true }, take: 5, orderBy: { points: 'desc' }, include: { user: { select: { username: true } } } }),
    ]);
    return { users, responses, entries, polls, challenges, topPolls, openChallenges, leaders };
  }, {
    users: 0, responses: 0, entries: 0, polls: 0, challenges: 0,
    topPolls: [] as any[], openChallenges: [] as any[], leaders: [] as any[],
  });
  const { users, responses, entries, polls, challenges, topPolls, openChallenges, leaders } = live.data;

  return (
    <main>
      {!live.ok && <div className="mx-auto max-w-6xl px-4 pt-6"><DbNotice /></div>}
      <section className="hero-grad text-white overflow-hidden">
        <div className="mx-auto max-w-6xl px-4 py-12 md:py-16 grid md:grid-cols-2 gap-8 items-center">
          <div>
            <img src="/brand/logo-nav.png" alt="Elect Naija" className="h-16 w-auto mb-6 block" />
            <Chip tone="flame">16 January 2027 · Independent · Not INEC</Chip>
            <h1 className="mt-5 text-4xl md:text-6xl font-extrabold tracking-tight leading-[1.04]">
              Who will Nigeria <span className="text-emerald2">decide</span> on?
            </h1>
            <p className="mt-4 max-w-md text-white/70 text-base md:text-lg">
              Back a candidate, call the outcome and see where the country stands. Your voice, tracked live.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link href="/candidates" className="btn-flame">Vote on the candidates</Link>
              <Link href="/predictions" className="btn bg-white/10 text-white border border-white/20">Prediction Arena</Link>
            </div>
            <div className="mt-8 grid grid-cols-2 gap-3 max-w-sm">
              {[['Members', users], ['Votes and responses', responses + entries]].map(([l, v]: any) => (
                <div key={String(l)} className="rounded-2xl bg-white/10 border border-white/15 p-3">
                  <div className="text-[11px] uppercase tracking-wider text-white/60 font-bold">{l}</div>
                  <div className="text-2xl font-extrabold num">{Number(v).toLocaleString()}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-4 gap-2 md:gap-3">
            {FRONT.map((c: any) => {
              const st = frontStats[c.slug];
              return (
                <Link key={c.slug} href={`/candidates/${c.slug}`} className="group relative block">
                  <div className="aspect-[3/4] rounded-2xl overflow-hidden ring-1 ring-white/15 bg-white/5 group-hover:ring-emerald2 transition">
                    <Portrait c={c} rounded="rounded-none" />
                  </div>
                  <div className="absolute inset-x-0 bottom-0 rounded-b-2xl p-2 pt-8 bg-gradient-to-t from-black/85 to-transparent">
                    <div className="text-[11px] md:text-xs font-extrabold leading-tight">{c.short}</div>
                    <div className="mt-1 flex items-center gap-1"><PartyTag c={c} />
                      <span className="text-[10px] text-white/70 num">{st.total}</span></div>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-4 -mt-8 relative">
        <div className="grid md:grid-cols-3 gap-4">
          <Stat label="Open polls" value={polls} hint="Live right now" />
          <Stat label="Prediction challenges" value={challenges} hint="Points only, no money" />
          <Stat label="Responses recorded" value={responses} hint="Every one from a real account" />
        </div>
      </div>

      <section className="mx-auto max-w-6xl px-4 mt-10 grid lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 space-y-4">
          <h2 className="text-xl font-extrabold">Trending polls</h2>
          {topPolls.length === 0 && <Card><p className="text-sm text-black/60">No polls yet. An administrator can publish the first one.</p></Card>}
          {topPolls.map((p) => {
            const total = p._count.responses;
            return (
              <Card key={p.id}>
                <div className="flex items-center gap-2 mb-2">
                  <Chip tone="violet">{p.category}</Chip>
                  <Chip tone="slate">{total} responses</Chip>
                </div>
                <Link href={`/polls/${p.slug}`} className="font-bold text-lg hover:underline">{p.question}</Link>
                <div className="mt-3 space-y-2">
                  {p.options.slice(0, 3).map((o: any) => (
                    <div key={o.id}>
                      <div className="flex justify-between text-xs font-semibold text-black/60 mb-1"><span>{o.label}</span></div>
                      <Bar pct={total ? 33 : 0} />
                    </div>
                  ))}
                </div>
                <div className="mt-3 text-xs text-black/45">Closes {p.closesAt.toDateString()}</div>
              </Card>
            );
          })}

          <h2 className="text-xl font-extrabold pt-4">Open predictions</h2>
          {openChallenges.map((c) => (
            <Card key={c.id} className="flex items-center justify-between gap-4">
              <div>
                <div className="flex gap-2 mb-1"><Chip tone="emerald">{c.category}</Chip><Chip tone="flame">{c.points} pts</Chip></div>
                <Link href={`/predictions/${c.slug}`} className="font-bold hover:underline">{c.title}</Link>
                <div className="text-xs text-black/50 mt-1">{c._count.entries} entries · closes {c.closesAt.toDateString()}</div>
              </div>
              <Link href={`/predictions/${c.slug}`} className="btn-primary shrink-0">Predict</Link>
            </Card>
          ))}
        </div>

        <aside className="space-y-4">
          <Card>
            <h3 className="font-extrabold mb-3">National leaderboard</h3>
            {leaders.length === 0 && <p className="text-sm text-black/55">No scores yet. Be the first.</p>}
            <ol className="space-y-2">
              {leaders.map((l, i) => (
                <li key={l.id} className="flex items-center gap-3 text-sm">
                  <span className="w-6 text-black/40 font-bold">{i + 1}</span>
                  <span className="font-semibold truncate">{l.displayName}</span>
                  <span className="ml-auto num font-bold text-emerald2">{l.points}</span>
                </li>
              ))}
            </ol>
            <Link href="/leaderboard" className="mt-4 block text-sm font-bold text-violet2">Full leaderboard →</Link>
          </Card>
          <Card>
            <h3 className="font-extrabold mb-2">How this works</h3>
            <ul className="text-sm text-black/60 space-y-2">
              <li>• One account, one response per poll.</li>
              <li>• Predictions lock at the deadline, server time.</li>
              <li>• Results are published with evidence.</li>
              <li>• Points, never money.</li>
            </ul>
          </Card>
          <Card><Disclaimer /></Card>
        </aside>
      </section>
    </main>
  );
}
