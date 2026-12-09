'use client';
import { useEffect, useState } from 'react';

const EMOJI = ['🇳🇬', '🎉', '🔥', '💚', '✨', '🏆', '🥳', '⚡'];

/**
 * Sharp post-action celebration: emoji burst, colour confetti and a short
 * hurrah line. CSS-only so it costs nothing and respects reduced motion.
 */
export function Celebrate({ show, message, sub }: { show: boolean; message: string; sub?: string }) {
  const [burst, setBurst] = useState<{ id: number; e: string; left: number; delay: number; size: number }[]>([]);

  useEffect(() => {
    if (!show) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) return;
    const items = Array.from({ length: 18 }, (_, i) => ({
      id: i,
      e: EMOJI[i % EMOJI.length],
      left: 6 + Math.random() * 88,
      delay: Math.random() * 0.5,
      size: 18 + Math.random() * 20,
    }));
    setBurst(items);
    const t = setTimeout(() => setBurst([]), 2600);
    return () => clearTimeout(t);
  }, [show]);

  if (!show) return null;
  return (
    <div className="fixed inset-0 pointer-events-none z-50 overflow-hidden" aria-live="polite">
      {burst.map((b) => (
        <span
          key={b.id}
          style={{
            position: 'absolute',
            left: `${b.left}%`,
            bottom: '12%',
            fontSize: b.size,
            animation: `floatUp 2.2s cubic-bezier(.2,.8,.2,1) ${b.delay}s forwards`,
          }}
        >
          {b.e}
        </span>
      ))}
      <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 pop">
        <div className="rounded-3xl bg-gradient-to-br from-emerald-500 via-emerald-600 to-violet-600 text-white px-7 py-6 text-center shadow-2xl">
          <div className="text-3xl font-black tracking-tight">{message}</div>
          {sub && <div className="mt-2 text-sm text-white/85">{sub}</div>}
        </div>
      </div>
    </div>
  );
}
