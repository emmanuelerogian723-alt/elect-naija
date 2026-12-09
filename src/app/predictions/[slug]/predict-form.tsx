'use client';
import { useState } from 'react';

export function PredictForm({ challengeId, type, options }: { challengeId: string; type: string; options: { id: string; label: string }[] }) {
  const [choice, setChoice] = useState('');
  const [num, setNum] = useState('');
  const [state, setState] = useState<'idle' | 'sending' | 'done' | 'error'>('idle');
  const [msg, setMsg] = useState('');

  async function submit() {
    setState('sending'); setMsg('');
    const body = type === 'NUMERICAL' ? { numericValue: Number(num) } : { optionId: choice };
    if (type === 'NUMERICAL' && (num === '' || Number.isNaN(Number(num)))) { setState('error'); setMsg('Enter a number.'); return; }
    if (type !== 'NUMERICAL' && !choice) { setState('error'); setMsg('Pick an option first.'); return; }
    const res = await fetch(`/api/predictions/${challengeId}/submit`, {
      method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body),
    });
    const data = await res.json().catch(() => ({}));
    if (res.ok) { setState('done'); setMsg('Locked in. Good luck.'); }
    else { setState('error'); setMsg(data.error || 'Could not save your prediction.'); }
  }

  if (state === 'done') return <div className="text-center py-6"><div className="text-3xl">🎯</div><div className="font-bold mt-2">{msg}</div></div>;

  return (
    <div className="space-y-3">
      <div className="text-sm font-bold text-black/50">Your call</div>
      {type === 'NUMERICAL' ? (
        <input className="w-full rounded-xl border-2 border-black/10 p-3 font-semibold" inputMode="decimal"
          placeholder="e.g. 24.5" value={num} onChange={(e) => setNum(e.target.value)} />
      ) : (
        options.map((o) => (
          <label key={o.id} className={`flex items-center gap-3 rounded-xl border-2 p-3 cursor-pointer ${choice === o.id ? 'border-emerald2 bg-emerald-50' : 'border-black/10'}`}>
            <input type="radio" name="p" checked={choice === o.id} onChange={() => setChoice(o.id)} />
            <span className="font-semibold text-sm">{o.label}</span>
          </label>
        ))
      )}
      {msg && <div className={`text-sm font-semibold ${state === 'error' ? 'text-red-600' : 'text-emerald2'}`}>{msg}</div>}
      <button className="btn-flame w-full" onClick={submit} disabled={state === 'sending'}>
        {state === 'sending' ? 'Saving…' : 'Lock in my prediction'}
      </button>
      <p className="text-[11px] text-black/45">One entry per account. The server decides whether it is still open.</p>
    </div>
  );
}
