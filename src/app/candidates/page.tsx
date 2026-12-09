import Link from 'next/link';
import { CANDIDATES, FRONT, SOURCE } from '@/data/candidates';
import { allStats } from '@/lib/candidate-stats';
import { Portrait, PartyTag } from '@/components/candidate-ui';
import { Disclaimer } from '@/components/ui';

export const dynamic = 'force-dynamic';

export default async function Candidates() {
  const stats = await allStats(CANDIDATES.map((c) => c.slug));
  return (
    <main className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="text-3xl md:text-4xl font-extrabold">2027 Presidential Candidates</h1>
      <p className="text-black/55 mt-2 max-w-2xl">
        All {CANDIDATES.length} tickets on INEC&apos;s final list for the 16 January 2027 election. Tap a candidate to see the ticket and have your say.
      </p>

      <h2 className="mt-8 mb-3 text-sm font-extrabold uppercase tracking-wider text-black/45">Four major tickets</h2>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {FRONT.map((c) => <Tile key={c.slug} c={c} s={stats[c.slug]} big />)}
      </div>

      <h2 className="mt-10 mb-3 text-sm font-extrabold uppercase tracking-wider text-black/45">The full field</h2>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
        {CANDIDATES.filter((c) => c.tier === 'field').map((c) => <Tile key={c.slug} c={c} s={stats[c.slug]} />)}
      </div>

      <div className="mt-10 card p-5 text-xs text-black/55 space-y-2">
        <div><b className="text-ink">Source:</b> <a className="text-violet2 font-bold" href={SOURCE.url} target="_blank" rel="noreferrer">{SOURCE.label}</a>, as of {SOURCE.asOf}.</div>
        <div>{SOURCE.note}</div>
        <div>Photos are shown only where a licence-clear portrait exists, with the credit on each profile. Where none exists we show a neutral tile rather than risk the wrong face.</div>
        <Disclaimer />
      </div>
    </main>
  );
}

function Tile({ c, s, big = false }: { c: (typeof CANDIDATES)[number]; s: { total: number; delta: number }; big?: boolean }) {
  return (
    <Link href={`/candidates/${c.slug}`} className="group card overflow-hidden hover:-translate-y-0.5 transition">
      <div className={`${big ? 'aspect-[4/5]' : 'aspect-[4/5]'} bg-black/5 relative`}>
        <Portrait c={c} rounded="rounded-none" />
        <span className="absolute top-2 left-2 text-[10px] font-extrabold bg-black/70 text-white rounded-md px-1.5 py-0.5">{c.n}</span>
      </div>
      <div className="p-3">
        <div className="flex items-center gap-2"><PartyTag c={c} />
          <span className={`ml-auto text-xs font-extrabold num ${s.delta > 0 ? 'text-emerald-600' : s.delta < 0 ? 'text-red-600' : 'text-black/35'}`}>
            {s.delta > 0 ? '+' : ''}{s.delta}
          </span>
        </div>
        <div className={`mt-1.5 font-extrabold leading-tight ${big ? 'text-base' : 'text-sm'}`}>{c.name}</div>
        <div className="text-[11px] text-black/45 mt-0.5">{c.partyFull}</div>
        <div className="text-[11px] text-black/40 mt-1 num">{s.total} votes</div>
      </div>
    </Link>
  );
}
