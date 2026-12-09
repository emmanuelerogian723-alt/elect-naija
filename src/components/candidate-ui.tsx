import { initials, type Candidate } from '@/data/candidates';

export function Portrait({ c, className = '', rounded = 'rounded-2xl' }: { c: Candidate; className?: string; rounded?: string }) {
  if (c.photo) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={c.photo} alt={c.name} loading="lazy"
        className={`w-full h-full object-cover object-top ${rounded} ${className}`} />
    );
  }
  return (
    <div className={`relative w-full h-full flex flex-col items-center justify-center overflow-hidden ${rounded} ${className}`}
      style={{ background: `linear-gradient(160deg, ${c.colour}2e, ${c.colour}0d 55%, #ffffff)` }}>
      <div className="absolute inset-0 opacity-[.06]"
        style={{ backgroundImage: `repeating-linear-gradient(135deg, ${c.colour} 0 1px, transparent 1px 9px)` }} />
      <div className="relative w-20 h-20 sm:w-24 sm:h-24 rounded-full flex items-center justify-center text-2xl sm:text-3xl font-extrabold text-white ring-4 ring-white/70 shadow-sm"
        style={{ background: `radial-gradient(120% 120% at 30% 20%, ${c.colour}ee, ${c.colour})` }}>
        {c.withheld ? '?' : initials(c.name)}
      </div>
      <div className="relative mt-3 text-[9px] sm:text-[10px] uppercase tracking-[.16em] font-bold text-black/45 text-center px-2">
        {c.withheld ? 'Names withheld' : 'Portrait not published'}
      </div>
    </div>
  );
}

export function PartyTag({ c }: { c: Candidate }) {
  return (
    <span className="inline-flex items-center rounded-md px-2 py-0.5 text-[10px] font-extrabold tracking-wider text-white"
      style={{ background: c.colour }}>{c.party}</span>
  );
}

// Ring gauge: green share = support, grey = neutral, red = oppose. Pure SVG, no library.
export function Ring({ up, mid, down, size = 120 }: { up: number; mid: number; down: number; size?: number }) {
  const total = up + mid + down;
  const r = 44, C = 2 * Math.PI * r;
  const seg = (n: number) => (total ? (n / total) * C : 0);
  const a = seg(up), b = seg(mid), d = seg(down);
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" role="img" aria-label="Vote split">
      <circle cx="50" cy="50" r={r} fill="none" stroke="rgba(255,255,255,.12)" strokeWidth="9" />
      {total > 0 && (
        <g transform="rotate(-90 50 50)" fill="none" strokeWidth="9" strokeLinecap="butt">
          <circle cx="50" cy="50" r={r} stroke="#22c55e" strokeDasharray={`${a} ${C - a}`} strokeDashoffset="0" />
          <circle cx="50" cy="50" r={r} stroke="#94a3b8" strokeDasharray={`${b} ${C - b}`} strokeDashoffset={-a} />
          <circle cx="50" cy="50" r={r} stroke="#ef4444" strokeDasharray={`${d} ${C - d}`} strokeDashoffset={-(a + b)} />
        </g>
      )}
      <text x="50" y="47" textAnchor="middle" fontSize="15" fontWeight="800" fill="white">{total}</text>
      <text x="50" y="61" textAnchor="middle" fontSize="7" fill="rgba(255,255,255,.55)">VOTES</text>
    </svg>
  );
}

// Trend: net daily approval, bars above or below the zero line. Real data only.
export function Trend({ points }: { points: { date: string; net: number }[] }) {
  const max = Math.max(1, ...points.map((p) => Math.abs(p.net)));
  const W = 320, H = 150, mid = H / 2, bw = W / points.length;
  const empty = points.every((p) => p.net === 0);
  return (
    <svg viewBox={`0 0 ${W} ${H + 18}`} className="w-full" role="img" aria-label="Daily net approval">
      <line x1="0" x2={W} y1={mid} y2={mid} stroke="rgba(255,255,255,.25)" strokeDasharray="3 4" />
      {points.map((p, i) => {
        const h = (Math.abs(p.net) / max) * (mid - 10);
        const x = i * bw + bw * 0.2, w = bw * 0.6;
        const y = p.net >= 0 ? mid - h : mid;
        return p.net === 0 ? null : (
          <rect key={p.date} x={x} y={y} width={w} height={Math.max(h, 2)} rx="2"
            fill={p.net > 0 ? '#22c55e' : '#ef4444'} />
        );
      })}
      {[0, Math.floor(points.length / 2), points.length - 1].map((i) => (
        <text key={i} x={i * bw + bw / 2} y={H + 12} textAnchor="middle" fontSize="8" fill="rgba(255,255,255,.45)">
          {points[i]?.date.slice(5)}
        </text>
      ))}
      {empty && (
        <text x={W / 2} y={mid - 8} textAnchor="middle" fontSize="10" fill="rgba(255,255,255,.5)">
          No votes yet. Be the first to weigh in.
        </text>
      )}
    </svg>
  );
}
