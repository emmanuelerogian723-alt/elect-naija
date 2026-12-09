// Real headlines from Nigerian newsrooms, read over public RSS. No API keys, no invented stories.
export type NewsItem = {
  id: string; title: string; link: string; source: string; published: string; ago: string;
  summary: string; hot: number; tag: string; image: string;
};

const FEEDS: { name: string; url: string }[] = [
  { name: 'Premium Times', url: 'https://www.premiumtimesng.com/category/news/politics/feed' },
  { name: 'Punch', url: 'https://punchng.com/topics/politics/feed/' },
  { name: 'Vanguard', url: 'https://www.vanguardngr.com/category/politics/feed/' },
  { name: 'Channels TV', url: 'https://www.channelstv.com/category/politics/feed/' },
  { name: 'TheCable', url: 'https://www.thecable.ng/feed' },
  { name: 'Daily Post', url: 'https://dailypost.ng/feed/' },
];

const HOT_WORDS = ['inec', '2027', 'election', 'tinubu', 'obi', 'atiku', 'kwankwaso', 'tribunal', 'apc', 'pdp', 'labour', 'senate', 'assembly', 'poll', 'defect'];

export function slugify(title: string) {
  const base = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60);
  let h = 0;
  for (let i = 0; i < title.length; i++) h = (h * 31 + title.charCodeAt(i)) >>> 0;
  return `${base}-${h.toString(36).slice(0, 6)}`;
}

function strip(html: string) {
  return html.replace(/<[^>]+>/g, ' ').replace(/&[a-z]+;|&#\d+;/gi, ' ').replace(/\s+/g, ' ').trim();
}

function pick(xml: string, tag: string) {
  const m = xml.match(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)</${tag}>`, 'i'));
  if (!m) return '';
  return m[1].replace(/^<!\[CDATA\[|\]\]>$/g, '').trim();
}

// Real image straight from the feed: media:content, media:thumbnail, enclosure, then the first img.
function pickImage(block: string) {
  const patterns = [
    /<media:content[^>]+url="([^"]+\.(?:jpg|jpeg|png|webp)[^"]*)"/i,
    /<media:thumbnail[^>]+url="([^"]+)"/i,
    /<enclosure[^>]+url="([^"]+)"[^>]*type="image/i,
    /<enclosure[^>]+type="image[^"]*"[^>]*url="([^"]+)"/i,
    /<img[^>]+src="([^"]+\.(?:jpg|jpeg|png|webp)[^"]*)"/i,
  ];
  for (const p of patterns) {
    const m = block.match(p);
    if (m && m[1] && m[1].startsWith('http')) return m[1].replace(/&amp;/g, '&');
  }
  return '';
}

function ago(d: Date) {
  const mins = Math.max(1, Math.round((Date.now() - d.getTime()) / 60000));
  if (mins < 60) return `${mins}m ago`;
  const h = Math.round(mins / 60);
  if (h < 24) return `${h}h ago`;
  return `${Math.round(h / 24)}d ago`;
}

function tagFor(text: string) {
  const t = text.toLowerCase();
  if (t.includes('inec')) return 'INEC';
  if (t.includes('court') || t.includes('tribunal') || t.includes('judge')) return 'Courts';
  if (t.includes('apc') || t.includes('pdp') || t.includes('labour') || t.includes('party')) return 'Parties';
  if (t.includes('2027') || t.includes('election')) return '2027';
  return 'Politics';
}

async function readFeed(name: string, url: string): Promise<NewsItem[]> {
  const ctl = new AbortController();
  const t = setTimeout(() => ctl.abort(), 7000);
  try {
    const res = await fetch(url, {
      signal: ctl.signal,
      headers: { 'user-agent': 'ElectNaijaBot/1.0 (+news aggregation)' },
      next: { revalidate: 600 },
    });
    if (!res.ok) return [];
    const xml = await res.text();
    const blocks = xml.split(/<item[\s>]/).slice(1, 13);
    return blocks.map((b) => {
      const title = strip(pick(b, 'title'));
      const link = pick(b, 'link') || pick(b, 'guid');
      const raw = pick(b, 'pubDate') || pick(b, 'dc:date');
      const d = raw ? new Date(raw) : new Date();
      const desc = strip(pick(b, 'description') || pick(b, 'content:encoded')).slice(0, 320);
      const body = `${title} ${desc}`.toLowerCase();
      const hot = HOT_WORDS.reduce((n, w) => n + (body.includes(w) ? 1 : 0), 0);
      return {
        id: slugify(title), title, link, source: name,
        published: isNaN(d.getTime()) ? '' : d.toISOString(),
        ago: ago(isNaN(d.getTime()) ? new Date() : d),
        summary: desc, hot, tag: tagFor(body), image: pickImage(b),
      } as NewsItem;
    }).filter((i) => i.title && i.link);
  } catch {
    return [];
  } finally {
    clearTimeout(t);
  }
}

export async function getNews() {
  const lists = await Promise.all(FEEDS.map((f) => readFeed(f.name, f.url)));
  const all = lists.flat();
  const seen = new Set<string>();
  const items = all
    .filter((i) => {
      const k = i.title.toLowerCase().slice(0, 70);
      if (seen.has(k)) return false;
      seen.add(k);
      return true;
    })
    .sort((a, b) => {
      if (b.hot !== a.hot) return b.hot - a.hot;
      return (b.published || '').localeCompare(a.published || '');
    });
  const sources = new Set(items.map((i) => i.source)).size;
  return { items, live: items.length, sources };
}

export async function getNewsItem(id: string) {
  const { items } = await getNews();
  return items.find((i) => i.id === id) || null;
}

// Pull the readable body of the original article so the story can be read here, with attribution.
export async function articleText(url: string) {
  try {
    const ctl = new AbortController();
    const t = setTimeout(() => ctl.abort(), 7000);
    const res = await fetch(url, {
      signal: ctl.signal,
      headers: { 'user-agent': 'Mozilla/5.0 (compatible; ElectNaijaBot/1.0)' },
      next: { revalidate: 1800 },
    });
    clearTimeout(t);
    if (!res.ok) return [];
    let html = await res.text();
    html = html.replace(/<script[\s\S]*?<\/script>/gi, ' ').replace(/<style[\s\S]*?<\/style>/gi, ' ');
    const paras = [...html.matchAll(/<p[^>]*>([\s\S]*?)<\/p>/gi)]
      .map((m) => strip(m[1]))
      .filter((p) => p.length > 80);
    return paras.slice(0, 14);
  } catch {
    return [];
  }
}
