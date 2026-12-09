import Link from 'next/link';
import type { ReactNode } from 'react';

export function Sq({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`en-card ${className}`}>{children}</div>;
}

export function Tag({ children, tone = 'plain' }: { children: ReactNode; tone?: 'plain' | 'green' | 'ink' }) {
  const cls = tone === 'green' ? 'en-tag en-tag-green' : tone === 'ink' ? 'en-tag en-tag-ink' : 'en-tag';
  return <span className={cls}>{children}</span>;
}

export function Bar({ pct, ink = false }: { pct: number; ink?: boolean }) {
  return (
    <div className="en-bar">
      <i className={ink ? 'ink' : ''} style={{ width: `${Math.max(0, Math.min(100, pct))}%` }} />
    </div>
  );
}

export function Btn({ href, children, kind = 'ink', type, onClick }: {
  href?: string; children: ReactNode; kind?: 'ink' | 'green' | 'ghost';
  type?: 'button' | 'submit'; onClick?: () => void;
}) {
  const cls = kind === 'green' ? 'en-btn en-btn-green' : kind === 'ghost' ? 'en-btn en-btn-ghost' : 'en-btn';
  if (href) return <Link href={href} className={cls}>{children}</Link>;
  return <button type={type || 'button'} onClick={onClick} className={cls}>{children}</button>;
}

export function SectionHead({ kicker, title, note }: { kicker: string; title: string; note?: string }) {
  return (
    <div className="mb-5">
      <div className="flex items-center gap-3">
        <span className="en-tag en-tag-green">{kicker}</span>
        <span className="h-[1.5px] flex-1 bg-[var(--en-black)]" />
      </div>
      <h2 className="en-display text-2xl sm:text-3xl mt-3">{title}</h2>
      {note && <p className="text-sm text-[var(--en-mute)] mt-1.5">{note}</p>}
    </div>
  );
}

export function Pct({ value }: { value: number }) {
  return <span className="en-display text-3xl tabular-nums">{Math.round(value)}<span className="text-base align-top">%</span></span>;
}
