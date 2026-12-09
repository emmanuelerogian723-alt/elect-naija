import Link from 'next/link';
import { notFound } from 'next/navigation';
import { CANDIDATES, SOURCE } from '@/data/candidates';
import { statsFor, trendFor } from '@/lib/candidate-stats';
import { Portrait, PartyTag, Ring, Trend } from '@/components/candidate-ui';
import { StanceBar } from './stance-bar';

export const dynamic = 'force-dynamic';

export default async function CandidatePage({ params }: { params: { slug: string } }) {
  const c = CANDIDATES.find((x) => x.slug === params.slug);
  if (!c) notFound();
  const [s, trend] = await Promise.all([statsFor(c.slug), trendFor(c.slug, 14)]);

  return (
    <main className="min-h-screen" style={{ background: 'radial-gradient(900px 500px at 80% -10%, rgba(124,58,237,.35), transparent 60%), #0B1020' }}>
      <div className="mx-auto max-w-lg px-4 pt-5 pb-28 text-white">
        <Link href="/candidates" className="text-sm font-bold text-orange-400">‹ Back</Link>

        {/* Header: name left, portrait and ring gauge right, as in the reference */}
        <div className="mt-4 flex items-start gap-3">
          <div className="flex-1 pt-6">
            <PartyTag c={c} />
            <h1 className="mt-2 text-3xl font-extrabold leading-tight">{c.name}</h1>
            <div className="text-sm text-white/55 mt-1">{c.partyFull}</div>
            <div className="text-xs text-white/40 mt-1">Running mate: {c.runningMate}</div>
          </div>
          <div className="w-36 shrink-0">
            <div className="aspect-[4/5] rounded-2xl overflow-hidden bg-white/5 ring-1 ring-white/10"><Portrait c={c} /></div>
          </div>
        </div>

        <div className="mt-4 flex items-center gap-4">
          <div className="flex-1 grid grid-cols-2 gap-3">
            <div className="rounded-2xl border border-white/15 bg-white/5 p-4 text-center">
              <div className="text-3xl font-extrabold num">{s.total}</div>
              <div className="text-[11px] text-white/50 mt-1">Total votes</div>
            </div>
            <div className="rounded-2xl border border-white/15 bg-white/5 p-4 text-center">
              <div className={`text-3xl font-extrabold num ${s.delta > 0 ? 'text-green-400' : s.delta < 0 ? 'text-red-400' : 'text-white'}`}>
                {s.delta > 0 ? '+' : ''}{s.delta}
              </div>
              <div className="text-[11px] text-white/50 mt-1">Live delta</div>
            </div>
          </div>
          <div className="shrink-0 flex flex-col items-center">
            <Ring up={s.up} mid={s.mid} down={s.down} size={104} />
            <div className="mt-1 flex gap-2 text-[10px] font-bold">
              <span className="text-green-400">▲ {s.up}</span><span className="text-slate-400">✋ {s.mid}</span><span className="text-red-400">▼ {s.down}</span>
            </div>
          </div>
        </div>

        <div className="mt-6 rounded-2xl border border-white/10 bg-white/[.03] p-4">
          <div className="text-xs font-extrabold uppercase tracking-wider text-white/45 mb-2">Net approval, last 14 days</div>
          <Trend points={trend} />
        </div>

        <div className="mt-4 rounded-2xl border border-white/10 bg-white/[.03] p-4 text-sm text-white/70 space-y-1.5">
          <div><b className="text-white">Party:</b> {c.partyFull} ({c.party})</div>
          <div><b className="text-white">Running mate:</b> {c.runningMate}</div>
          {c.age && <div><b className="text-white">Age on INEC list:</b> {c.age}</div>}
          <div className="text-xs text-white/40 pt-1">Source: <a className="underline" href={SOURCE.url} target="_blank" rel="noreferrer">INEC final list</a>, as of {SOURCE.asOf}.</div>
          {c.credit && <div className="text-xs text-white/40">Photo: {c.credit}</div>}
        </div>

        <p className="mt-4 text-[11px] leading-relaxed text-white/40">
          This is a voluntary opinion vote on Elect Naija, one stance per account. It is not an INEC poll, is not
          representative of all voters, and does not predict the result.
        </p>
      </div>
      <StanceBar slug={c.slug} />
    </main>
  );
}
