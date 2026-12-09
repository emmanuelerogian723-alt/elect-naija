import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getNewsItem, getNews, articleText } from '@/lib/news';

export const dynamic = 'force-dynamic';

export default async function Story({ params }: { params: { id: string } }) {
  const item = await getNewsItem(params.id);
  if (!item) notFound();
  const body = await articleText(item.link);
  const { items } = await getNews();
  const more = items.filter((i) => i.id !== item.id).slice(0, 4);
  const published = item.published ? new Date(item.published).toLocaleString('en-NG', {
    dateStyle: 'medium', timeStyle: 'short', timeZone: 'Africa/Lagos',
  }) : item.ago;

  return (
    <main className="mx-auto max-w-3xl px-4 py-8">
      <Link href="/news" className="text-sm font-bold text-black/50 hover:text-black">← All stories</Link>

      <div className="mt-5 flex items-center gap-2">
        <span className="rounded-full bg-black text-white px-2.5 py-0.5 text-[10px] font-black uppercase tracking-wider">{item.tag}</span>
        <span className="text-[11px] font-bold uppercase tracking-wider text-black/50">{item.source}</span>
        <span className="text-[11px] font-bold uppercase tracking-wider text-black/40">{published}</span>
      </div>

      <h1 className="mt-3 text-3xl sm:text-4xl font-black leading-[1.1] tracking-tight">{item.title}</h1>

      {item.image && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={item.image} alt={item.title}
          className="mt-5 w-full rounded-2xl object-cover max-h-[420px] bg-neutral-100" />
      )}

      <p className="mt-6 text-lg leading-relaxed text-black/75 font-medium">{item.summary}</p>

      {body.length > 0 && (
        <div className="mt-6 space-y-4 text-[17px] leading-relaxed text-black/80">
          {body.map((p, i) => <p key={i}>{p}</p>)}
        </div>
      )}

      {body.length === 0 && (
        <div className="mt-6 rounded-xl border border-black/10 bg-black/[0.02] p-4 text-sm text-black/60">
          The publisher did not allow the body to be read here. The headline and summary above are theirs; open the original for the rest.
        </div>
      )}

      <a href={item.link} target="_blank" rel="noopener noreferrer"
        className="mt-8 inline-flex items-center gap-2 rounded-full bg-black text-white px-5 py-3 text-sm font-bold hover:opacity-90">
        Read at {item.source} <span aria-hidden>↗</span>
      </a>

      <p className="mt-4 text-xs text-black/40">
        Headline and picture belong to {item.source}. Elect Naija is independent and not affiliated with any party or with INEC.
      </p>

      {more.length > 0 && (
        <section className="mt-10 border-t border-black/10 pt-6">
          <h2 className="text-sm font-black uppercase tracking-widest text-black/40">More stories</h2>
          <div className="mt-3 grid sm:grid-cols-2 gap-3">
            {more.map((m) => (
              <Link key={m.id} href={`/news/${m.id}`} className="group flex gap-3 rounded-xl border border-black/10 p-3 hover:shadow-sm">
                {m.image
                  // eslint-disable-next-line @next/next/no-img-element
                  ? <img src={m.image} alt="" className="h-16 w-20 shrink-0 rounded-lg object-cover bg-neutral-100" />
                  : <div className="h-16 w-20 shrink-0 rounded-lg bg-neutral-900" />}
                <div>
                  <div className="text-[10px] font-black uppercase tracking-wider text-black/40">{m.source}</div>
                  <div className="text-sm font-bold leading-snug group-hover:underline line-clamp-2">{m.title}</div>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
