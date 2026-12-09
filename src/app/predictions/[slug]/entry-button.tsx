'use client';
import { useState } from 'react';
import { Celebrate } from '@/components/celebrate';

export function EntryButton({ challengeId, optionId, fee }: { challengeId: string; optionId: string; fee: number }) {
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState('');
  const [party, setParty] = useState(false);

  async function pay() {
    setLoading(true); setErr('');
    try {
      const r = await fetch('/api/payments/init', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ challengeId, optionId }),
      });
      const d = await r.json();
      if (!r.ok) {
        if (r.status === 401) { window.location.href = '/login'; return; }
        setErr(d.error || 'Could not start the payment.');
        return;
      }
      setParty(true);
      setTimeout(() => { window.location.href = d.authorization_url; }, 900);
    } catch {
      setErr('Network problem. Try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <Celebrate show={party} message="Locking it in… 🔥" sub="Taking you to Paystack to complete your entry." />
      <button onClick={pay} disabled={loading}
        className="mt-3 w-full rounded-2xl bg-gradient-to-r from-emerald-600 to-violet-600 px-5 py-4 font-black text-white pulse disabled:opacity-60">
        {loading ? 'Opening Paystack…' : `Pay ₦${fee.toLocaleString()} and lock this in`}
      </button>
      <p className="mt-2 text-[11px] text-black/45">
        18+. Entry fee is non-refundable once paid. This is a prediction competition, not an INEC vote.
      </p>
      {err && <p className="mt-2 text-sm font-bold text-orange-700">{err}</p>}
    </div>
  );
}
