'use client';
import { useState } from 'react';

export function VoteForm({ pollId, options }: { pollId: string; options: { id: string; label: string }[] }) {
  const [choice, setChoice] = useState<string>('');
  const [state, setState] = useState<'idle' | 'sending' | 'done' | 'error'>('idle');
  const [msg, setMsg] = useState('');

  async function submit() {
    if (!choice) { setMsg('Pick an option first.'); return; }
    setState('sending'); setMsg('');
    const res = await fetch(`/api/polls/${pollId}/respond`, {
      method: 'POST', headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ optionId: choice }),
    });
    const data = await res.json().catch(() => ({}));
    if (res.ok) { setState('done'); setMsg('Recorded. Your response is counted once.'); }
    else { setState('error'); setMsg(data.error || 'Could not record your response.'); }
  }

  if (state === 'done') {
    return (
      <div className="text-center py-6">
        <div className="text-3xl">✅</div>
        <div className="font-bold mt-2">{msg}</div>
        <button className="btn-ghost mt-4" onClick={() => location.reload()}>See live results</button>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="text-sm font-bold text-black/50">Pick one answer</div>
      {options.map((o) => (
        <label key={o.id} className={`flex items-center gap-3 rounded-xl border-2 p-3 cursor-pointer ${choice === o.id ? 'border-emerald2 bg-emerald-50' : 'border-black/10'}`}>
          <input type="radio" name="opt" value={o.id} checked={choice === o.id} onChange={() => setChoice(o.id)} />
          <span className="font-semibold text-sm">{o.label}</span>
        </label>
      ))}
      {msg && <div className={`text-sm font-semibold ${state === 'error' ? 'text-red-600' : 'text-emerald2'}`}>{msg}</div>}
      <button className="btn-primary w-full" onClick={submit} disabled={state === 'sending'}>
        {state === 'sending' ? 'Saving…' : 'Submit my response'}
      </button>
      <p className="text-[11px] text-black/45">One response per account. Sign in first. Responses are never sold or used for targeting.</p>
    </div>
  );
}
