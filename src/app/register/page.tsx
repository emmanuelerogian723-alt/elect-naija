'use client';
import { useState } from 'react';
import Link from 'next/link';
import { StewGuard } from '@/components/guard';

export default function Register() {
  const [f, setF] = useState({ email: '', username: '', password: '', displayName: '' });
  const [msg, setMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true); setMsg(null);
    const token = (document.querySelector('input[name="stew-guard-token"]') as HTMLInputElement | null)?.value || '';
    try {
      const r = await fetch('/api/auth/register', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...f, guardToken: token }),
      });
      const d = await r.json().catch(() => ({}));
      if (r.ok) { window.location.href = '/markets'; return; }
      setMsg(d.error || 'Could not create that account.');
    } catch { setMsg('Network error. Try again.'); }
    setBusy(false);
  };

  return (
    <main className="min-h-screen grid lg:grid-cols-2">
      <section className="bg-[var(--en-black)] text-white p-8 sm:p-12 flex flex-col justify-between">
        <div>
          <Link href="/" className="en-display text-2xl">ELECT<span className="text-[var(--en-green)]">NAIJA</span></Link>
          <div className="mt-10">
            <span className="en-tag en-tag-green">Not INEC</span>
            <h1 className="en-display text-4xl sm:text-5xl mt-4 leading-[0.95]">YOUR VOICE.<br/>YOUR CALL.</h1>
            <p className="text-white/60 text-sm mt-4 max-w-sm">
              Independent research, polls and predictions. No party, no government, no candidate owns this platform.
            </p>
          </div>
        </div>
        <ul className="mt-10 space-y-3 text-sm text-white/70">
          {['Free to join and to poll', 'Paid prediction markets from ₦500', '18+ only · strict no-refund policy'].map((t) => (
            <li key={t} className="flex items-center gap-3 border-t border-white/15 pt-3">
              <span className="w-2 h-2 bg-[var(--en-green)] shrink-0" />{t}
            </li>
          ))}
        </ul>
      </section>

      <section className="p-6 sm:p-12 bg-[var(--en-paper)] flex items-center">
        <div className="w-full max-w-md">
          <h2 className="en-display text-3xl">Create your account</h2>
          <p className="text-sm text-[var(--en-mute)] mt-2">Takes under a minute.</p>

          <form onSubmit={submit} className="mt-6 space-y-4">
            {[['displayName', 'Display name', 'Chinedu O.'], ['username', 'Username', 'chinedu'], ['email', 'Email', 'you@email.com']].map(([k, label, ph]) => (
              <label key={k} className="block">
                <span className="text-[11px] font-extrabold uppercase tracking-widest">{label}</span>
                <input
                  className="mt-1.5 w-full border-[1.5px] border-[var(--en-black)] bg-white px-3 py-3 outline-none focus:shadow-[4px_4px_0_var(--en-green)]"
                  value={(f as any)[k]} placeholder={ph} required
                  onChange={(e) => setF({ ...f, [k]: e.target.value })} />
              </label>
            ))}
            <label className="block">
              <span className="text-[11px] font-extrabold uppercase tracking-widest">Password</span>
              <input type="password" required minLength={8}
                className="mt-1.5 w-full border-[1.5px] border-[var(--en-black)] bg-white px-3 py-3 outline-none focus:shadow-[4px_4px_0_var(--en-green)]"
                value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} />
            </label>

            <StewGuard />

            {msg && <div className="border-[1.5px] border-red-700 bg-red-50 text-red-800 text-sm px-3 py-2">{msg}</div>}

            <button type="submit" disabled={busy} className="en-btn en-btn-green w-full">
              {busy ? 'Creating…' : 'Create account'}
            </button>
          </form>

          <p className="text-xs text-[var(--en-mute)] mt-4">
            By joining you accept our <Link href="/terms" className="underline">Terms</Link> and{' '}
            <Link href="/privacy" className="underline">Privacy Policy</Link>. Elect Naija is not INEC.
          </p>
          <p className="text-sm mt-4">Already registered? <Link href="/login" className="font-extrabold underline">Log in</Link></p>
        </div>
      </section>
    </main>
  );
}
