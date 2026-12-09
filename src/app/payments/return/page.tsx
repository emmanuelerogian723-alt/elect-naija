'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Celebrate } from '@/components/celebrate';

export default function Return() {
  const [state, setState] = useState<'checking' | 'ok' | 'failed'>('checking');
  const [detail, setDetail] = useState('');

  useEffect(() => {
    const ref = new URLSearchParams(window.location.search).get('reference');
    if (!ref) { setState('failed'); setDetail('No payment reference in the link.'); return; }
    fetch(`/api/payments/verify?reference=${encodeURIComponent(ref)}`)
      .then((r) => r.json())
      .then((d) => {
        if (d.ok) { setState('ok'); }
        else { setState('failed'); setDetail(d.error || d.reason || d.status || 'Payment was not completed.'); }
      })
      .catch(() => { setState('failed'); setDetail('Could not reach the payment checker.'); });
  }, []);

  return (
    <main className="mx-auto max-w-xl px-4 py-20 text-center">
      <Celebrate show={state === 'ok'} message="You're in! 🇳🇬" sub="Your prediction is locked in. Points land the moment it resolves." />
      {state === 'checking' && <p className="text-black/60">Confirming your payment…</p>}
      {state === 'ok' && (
        <div className="rise">
          <h1 className="text-3xl font-black">Prediction confirmed</h1>
          <p className="mt-3 text-black/60">Your entry is live on the leaderboard. Good luck.</p>
          <Link href="/predictions" className="inline-block mt-6 rounded-full bg-ink text-white px-6 py-3 font-bold">Back to the arena</Link>
        </div>
      )}
      {state === 'failed' && (
        <div className="rise">
          <h1 className="text-2xl font-black">Payment not confirmed</h1>
          <p className="mt-3 text-black/60">{detail}</p>
          <p className="mt-2 text-xs text-black/40">If you were debited, keep the reference and contact support with it.</p>
          <Link href="/predictions" className="inline-block mt-6 rounded-full bg-ink text-white px-6 py-3 font-bold">Try again</Link>
        </div>
      )}
    </main>
  );
}
