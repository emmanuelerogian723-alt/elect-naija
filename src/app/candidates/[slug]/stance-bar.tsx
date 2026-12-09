'use client';
import { useState } from 'react';

export function StanceBar({ slug }: { slug: string }) {
  const [msg, setMsg] = useState('');
  const [mine, setMine] = useState<number | null>(null);

  async function vote(stance: 1 | 0 | -1) {
    setMsg('');
    const res = await fetch(`/api/candidates/${slug}/vote`, {
      method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ stance }),
    });
    const data = await res.json().catch(() => ({}));
    if (res.ok) { setMine(stance); setMsg('Saved. You can change it any time.'); setTimeout(() => location.reload(), 600); }
    else if (res.status === 401) setMsg('Log in to vote.');
    else setMsg(data.error || 'Could not save your vote.');
  }

  const btn = (stance: 1 | 0 | -1, icon: string, label: string, on: string) => (
    <button onClick={() => vote(stance)} aria-label={label}
      className={`flex-1 h-12 rounded-full text-xl font-bold transition ${mine === stance ? on : 'bg-white/10 text-white/80 hover:bg-white/20'}`}>
      {icon}
    </button>
  );

  return (
    <div className="fixed bottom-0 inset-x-0 z-30 px-4 pb-4 pt-2 bg-gradient-to-t from-[#0B1020] via-[#0B1020]/95 to-transparent">
      <div className="mx-auto max-w-lg">
        {msg && <div className="text-center text-xs font-semibold text-white/70 mb-2">{msg}</div>}
        <div className="flex gap-2 rounded-full bg-white/10 p-1.5 backdrop-blur">
          {btn(-1, '👎', 'Oppose', 'bg-red-500 text-white')}
          {btn(0, '✋', 'Neutral', 'bg-slate-500 text-white')}
          {btn(1, '👍', 'Support', 'bg-green-500 text-white')}
        </div>
      </div>
    </div>
  );
}
