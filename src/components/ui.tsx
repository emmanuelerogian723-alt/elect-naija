import Link from 'next/link';
import type { ReactNode } from 'react';

export function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`card p-5 ${className}`}>{children}</div>;
}
export function Stat({ label, value, hint }: { label: string; value: string | number; hint?: string }) {
  return (
    <div className="card p-4">
      <div className="text-[11px] uppercase tracking-wider font-bold text-black/45">{label}</div>
      <div className="text-2xl font-extrabold num mt-1">{value}</div>
      {hint && <div className="text-xs text-black/50 mt-1">{hint}</div>}
    </div>
  );
}
export function Chip({ children, tone = 'emerald' }: { children: ReactNode; tone?: 'emerald' | 'flame' | 'violet' | 'slate' | 'ink' }) {
  const tones: Record<string, string> = {
    emerald: 'bg-emerald-50 text-emerald-700',
    flame: 'bg-orange-50 text-orange-700',
    violet: 'bg-violet-50 text-violet-700',
    slate: 'bg-slate-100 text-slate-600',
    ink: 'bg-ink/8 text-ink',
  };
  return <span className={`chip ${tones[tone]}`}>{children}</span>;
}
export function Bar({ pct, tone = '#00A86B' }: { pct: number; tone?: string }) {
  return (
    <div className="h-2.5 w-full rounded-full bg-black/8 overflow-hidden">
      <div className="h-full rounded-full" style={{ width: `${Math.min(100, Math.max(0, pct))}%`, background: tone }} />
    </div>
  );
}
export function Empty({ title, body }: { title: string; body: string }) {
  return (
    <div className="card p-10 text-center">
      <div className="text-3xl mb-2">🫙</div>
      <div className="font-bold">{title}</div>
      <div className="text-sm text-black/55 mt-1">{body}</div>
    </div>
  );
}
export function Nav() {
  const links = [
    ['/markets', 'Markets'], ['/candidates', 'Candidates'], ['/news', 'News'], ['/polls', 'Polls'],
    ['/predictions', 'Arena'], ['/leaderboard', 'Leaders'], ['/community', 'Talk'],
  ];
  return (
    <header className="sticky top-0 z-40 backdrop-blur bg-white/85 border-b border-black/5">
      <div className="mx-auto max-w-6xl px-4 h-16 flex items-center gap-6">
        <Link href="/" className="flex items-center gap-2 shrink-0">
          <span className="flex items-center bg-[var(--en-black)] px-1.5 py-1">
            <img src="/brand/logo-nav.png" alt="Elect Naija" className="h-8 w-auto block" />
          </span>
        </Link>
        <nav className="hidden md:flex items-center gap-5 text-sm font-semibold text-black/65" style={{ overflowX: "auto" }}>
          {links.map(([href, label]) => <Link key={href} href={href} className="hover:text-black">{label}</Link>)}
        </nav>
        <div className="ml-auto flex items-center gap-2">
          <Link href="/login" className="btn-ghost">Log in</Link>
          <Link href="/register" className="btn-primary">Join free</Link>
        </div>
      </div>
    </header>
  );
}
export function Disclaimer() {
  return (
    <p className="text-[11px] leading-relaxed text-black/45">
      Elect Naija is an independent, nonpartisan public opinion platform. It is not INEC and does not
      conduct legally binding elections. Polls reflect voluntary participation only, not a representative
      national survey. Prediction competitions award points, never money.
    </p>
  );
}
