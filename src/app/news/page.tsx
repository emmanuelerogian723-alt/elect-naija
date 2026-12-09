import Link from 'next/link';
import { getNews } from '@/lib/news';

export const dynamic = 'force-dynamic';

const TAGS = ['All', 'INEC', '2027', 'Parties', 'Courts', 'Politics'];

function Time({ ago }: { ago: string }) {
  return <span className="text-[11px] font-bold uppercase tracking-wider text-black/40">{ago}</span>;
}

function Thumb({ src, alt, big }: { src: string; alt: string; big?: boolean }) {
  if (!src) {
    return (
      <div className={`w-full ${big ? 'h-64 sm:h-80' : 'h-40'} bg-gradient-to-br from-black to-neutral-700 flex items-center justify-center`}>
        <span className="text-white/25 text-3xl font-black">{alt.slice(0, 2).toUpperCase()}</span>
      </div>
    );
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt={alt} loading="lazy"
      className={`w-full ${big ? 'h-64 sm:h-80' : 'h-40'} object-cover bg-neutral-100 transition duration-500 group-hover:scale-[1.03]`} />
  );
}

export default async function News({ searchParams }: { searchParams: { tag?: string } }) {
  const { items, live, sources } = await getNews();
  const tag = searchParams.tag && TAGS.includes(searchParams.tag) ? searchParams.tag : 'All';
  const shown = tag === 'All' ? items : items.filter((i) => i.tag === tag);
  const [lead, ...rest] = shown;

  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <div className="flex items-end justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-3xl sm:text-4xl font-black tracking-tight">Naija Politics Live</h1>
          <p className="mt-1 text-sm text-black/55">
            Straight from Nigerian newsrooms. Every story opens here with its real picture, and links back to the publisher.
          </p>
        </div>
        <div className="flex gap-2 text-xs">
          <span className="rounded-full bg-emerald-50 text-emerald-700 px-3 py-1 font-bold">{live} live stories</span>
          <span className="rounded-full bg-violet-50 text-violet-700 px-3 py-1 font-bold">{sources} sources</span>
        </div>
      </div>

      <div className="mt-5 flex gap-2 overflow-x-auto pb-2">
        {TAGS.map((t) => (
          <Link key={t} href={`/news${t === 'All' ? '' : `?tag=${t}`}`}
            className={`shrink-0 rounded-full px-4 py-2 text-sm font-bold transition ${
              tag === t ? 'bg-black text-white' : 'bg-white text-black/60 hover:bg-black/5'
            }`}>{t}</Link>
        ))}
      </div>

      {!lead && (
        <div className="mt-10 rounded-2xl border border-black/10 p-8 text-center">
          <p className="font-bold">No stories in this filter right now.</p>
          <p className="text-sm text-black/50 mt-1">Feeds refresh every ten minutes.</p>
        </div>
      )}

      {lead && (
        <Link href={`/news/${lead.id}`} className="group mt-6 grid md:grid-cols-2 gap-0 overflow-hidden rounded-2xl border border-black/10 bg-white hover:shadow-lg transition">
          <div className="overflow-hidden"><Thumb src={lead.image} alt={lead.title} big /></div>
          <div className="p-6 sm:p-8 flex flex-col justify-center">
            <div className="flex items-center gap-2">
              <span className="rounded-full bg-black text-white px-2.5 py-0.5 text-[10px] font-black uppercase tracking-wider">{lead.tag}</span>
              <span className="text-[11px] font-bold uppercase tracking-wider text-black/45">{lead.source}</span>
              <Time ago={lead.ago} />
            </div>
            <h2 className="mt-3 text-2xl sm:text-3xl font-black leading-tight tracking-tight group-hover:underline">{lead.title}</h2>
            {lead.summary && <p className="mt-3 text-sm text-black/60 leading-relaxed line-clamp-3">{lead.summary}</p>}
            <span className="mt-4 inline-flex items-center gap-1 text-sm font-bold">Read the full story <span aria-hidden>→</span></span>
          </div>
        </Link>
      )}

      <div className="mt-8 grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {rest.map((i) => (
          <Link key={i.id} href={`/news/${i.id}`} className="group flex flex-col overflow-hidden rounded-2xl border border-black/10 bg-white hover:shadow-md transition">
            <div className="overflow-hidden"><Thumb src={i.image} alt={i.title} /></div>
            <div className="p-4 flex flex-col flex-1">
              <div className="flex items-center gap-2">
                <span className="rounded-full bg-black/5 px-2 py-0.5 text-[10px] font-black uppercase tracking-wider text-black/60">{i.tag}</span>
                <span className="text-[11px] font-bold uppercase tracking-wider text-black/45">{i.source}</span>
                <Time ago={i.ago} />
              </div>
              <h3 className="mt-2 font-bold leading-snug group-hover:underline line-clamp-3">{i.title}</h3>
              {i.summary && <p className="mt-2 text-xs text-black/50 leading-relaxed line-clamp-2">{i.summary}</p>}
            </div>
          </Link>
        ))}
      </div>
    </main>
  );
}
