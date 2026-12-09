import Link from 'next/link';
import { prisma } from '@/lib/db';
import { safe } from '@/lib/dbsafe';
import { CANDIDATES } from '@/data/candidates';
import { statsFor } from '@/lib/candidate-stats';
import { Sq, Tag, Bar, Btn, SectionHead, Pct } from '@/components/kit';
import { Share } from '@/components/share';
import { Portrait } from '@/components/candidate-ui';

export const dynamic = 'force-dynamic';

export default async function Markets() {
  const stats = await Promise.all(CANDIDATES.map(async (c) => ({ c, s: await statsFor(c.slug) })));
  const totalVotes = stats.reduce((n, x) => n + x.s.total, 0);
  const ranked = [...stats].sort((a, b) => b.s.total - a.s.total);

  const challenges = await safe(
    () => prisma.predictionChallenge.findMany({
      where: { status: 'OPEN' }, orderBy: { closesAt: 'asc' }, take: 6,
      include: { _count: { select: { entries: true } } },
    }),
    [] as any[],
  );
  const entries = await safe(() => prisma.predictionEntry.count(), 0);

  return (
    <main>
      <section className="bg-[var(--en-black)] text-white">
        <div className="mx-auto max-w-6xl px-4 py-10">
          <div className="flex items-center gap-3">
            <span className="en-tag en-tag-green">Live market</span>
            <span className="text-xs uppercase tracking-widest text-white/50">Not INEC · independent</span>
          </div>
          <h1 className="en-display text-4xl sm:text-6xl mt-4">THE<br/>PRESIDENCY<br/>2027</h1>
          <p className="mt-4 max-w-xl text-white/70 text-sm">
            One question. Nineteen tickets. Every percentage below is calculated from real recorded
            support on this platform, not a survey and not a guess.
          </p>
          <div className="grid grid-cols-2 gap-px bg-white/15 mt-8 border border-white/15">
            <div className="bg-[var(--en-black)] p-4">
              <div className="text-[10px] uppercase tracking-widest text-white/45">Total signals</div>
              <div className="en-display text-xl sm:text-2xl mt-1">{totalVotes.toLocaleString()}</div>
            </div>
            <div className="bg-[var(--en-black)] p-4">
              <div className="text-[10px] uppercase tracking-widest text-white/45">Entries placed</div>
              <div className="en-display text-xl sm:text-2xl mt-1">{Number(entries.data).toLocaleString()}</div>
            </div>
          </div>
          <div className="mt-6"><Share url="/markets" text="The 2027 Presidency market on Elect Naija" dark /></div>
        </div>
      </section>
      {/* MARKET PULSE */}
      <section className="mx-auto max-w-6xl px-4 py-8">
        <div className="flex items-end justify-between gap-3 flex-wrap">
          <div>
            <h2 className="text-xl sm:text-2xl font-black tracking-tight">Market pulse</h2>
            <p className="text-sm text-black/50">The three tickets carrying the most recorded support right now.</p>
          </div>
          <Link href="/candidates" className="text-sm font-bold underline">All tickets →</Link>
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          {ranked.slice(0, 3).map(({ c, s: st }, idx) => {
            const pct = totalVotes > 0 ? Math.round((st.total / totalVotes) * 1000) / 10 : 0;
            return (
              <Link key={c.slug} href={`/candidates/${c.slug}`}
                className="group rounded-2xl border border-black/10 p-4 hover:shadow-md transition bg-white">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-black uppercase tracking-widest text-black/35">#{idx + 1} ticket</span>
                  <span className="text-lg font-black">{pct}%</span>
                </div>
                <div className="mt-2 font-bold leading-tight group-hover:underline">{c.name}</div>
                <div className="text-xs text-black/45">{c.party}</div>
                <div className="mt-3 h-1.5 w-full rounded-full bg-black/10 overflow-hidden">
                  <div className="h-full bg-black rounded-full" style={{ width: `${Math.min(100, pct)}%` }} />
                </div>
                <div className="mt-2 text-[11px] font-bold uppercase tracking-wider text-black/40">
                  {st.total.toLocaleString()} signals
                </div>
              </Link>
            );
          })}
        </div>
      </section>


      <section className="mx-auto max-w-6xl px-4 py-10">
        <SectionHead kicker="Main market" title="Who becomes President?" note="Support recorded here is public opinion only. It is not a vote and carries no legal weight." />
        <div className="space-y-3">
          {ranked.map(({ c, s }, i) => {
            const pct = totalVotes ? (s.total / totalVotes) * 100 : 0;
            return (
              <div key={c.slug} className="en-card p-3 sm:p-4 en-rise" style={{ animationDelay: `${i * 18}ms` }}>
                <div className="flex items-center gap-3">
                  <span className="en-display text-lg w-7 tabular-nums text-[var(--en-mute)]">{i + 1}</span>
                  <div className="w-11 shrink-0"><Portrait c={c} className="w-11 h-11" rounded="en-sq" /></div>
                  <div className="min-w-0 flex-1">
                    <div className="font-extrabold leading-tight truncate">{c.name}</div>
                    <div className="text-[11px] uppercase tracking-wide text-[var(--en-mute)] truncate">{c.party} · {c.runningMate}</div>
                  </div>
                  <div className="text-right shrink-0">
                    <Pct value={pct} />
                    <div className="text-[10px] uppercase tracking-widest text-[var(--en-mute)]">{s.total} signals</div>
                  </div>
                </div>
                <div className="mt-3"><Bar pct={pct} /></div>
                <div className="mt-3 flex flex-wrap gap-2">
                  <Link href={`/candidates/${c.slug}`} className="en-btn en-btn-ghost !py-2 !px-2 !text-[10px] sm:!px-3 sm:!text-[11px] whitespace-nowrap">Back</Link>
                  <Link href={`/candidates/${c.slug}`} className="en-btn en-btn-green !py-2 !px-3 !text-[11px]">Oppose</Link>
                  <Link href={`/candidates/${c.slug}`} className="en-btn !py-2 !px-2 !text-[10px] sm:!px-3 sm:!text-[11px] whitespace-nowrap">View profile</Link>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-16">
        <SectionHead kicker="Open challenges" title="Paid prediction markets" note="Entry from ₦500. 18+. Entry fees are non-refundable once locked." />
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {challenges.data.length === 0 && (
            <Sq className="p-5 sm:col-span-2 lg:col-span-3">
              <div className="font-extrabold">No live challenge is open right now.</div>
              <p className="text-sm text-[var(--en-mute)] mt-1">Challenges appear here the moment an admin publishes one. Nothing is shown until it is real.</p>
            </Sq>
          )}
          {challenges.data.map((ch: any) => (
            <Sq key={ch.id} className="p-4 flex flex-col">
              <div className="flex gap-2 mb-3"><Tag tone="green">{ch.category}</Tag><Tag>{ch.entryFee ? `₦${ch.entryFee}` : 'Free'}</Tag></div>
              <Link href={`/predictions/${ch.slug}`} className="font-extrabold leading-snug hover:underline">{ch.title}</Link>
              <div className="mt-3 text-[11px] uppercase tracking-widest text-[var(--en-mute)]">
                {ch._count.entries} entries · closes {new Date(ch.closesAt).toLocaleDateString('en-NG', { day: 'numeric', month: 'short' })}
              </div>
              <div className="mt-4"><Btn href={`/predictions/${ch.slug}`} kind="green">Enter market</Btn></div>
            </Sq>
          ))}
        </div>
      </section>
    </main>
  );
}
