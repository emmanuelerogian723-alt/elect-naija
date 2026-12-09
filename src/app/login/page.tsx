'use client';
import { useState } from 'react';
import Link from 'next/link';

export default function Login() {
  const [f, setF] = useState({ email: '', password: '' });
  const [msg, setMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true); setMsg(null);
    try {
      const r = await fetch('/api/auth/login', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(f),
      });
      const d = await r.json().catch(() => ({}));
      if (r.ok) { window.location.href = '/markets'; return; }
      setMsg(d.error || 'Those details did not match.');
    } catch { setMsg('Network error. Try again.'); }
    setBusy(false);
  };

  return (
    <main className="min-h-screen grid lg:grid-cols-2">
      <section className="p-6 sm:p-12 bg-[var(--en-paper)] flex items-center order-2 lg:order-1">
        <div className="w-full max-w-md">
          <Link href="/" className="en-display text-xl lg:hidden">ELECT<span className="text-[var(--en-green)]">NAIJA</span></Link>
          <h1 className="en-display text-3xl mt-4 lg:mt-0">Welcome back</h1>
          <p className="text-sm text-[var(--en-mute)] mt-2">Your markets are waiting.</p>

          <form onSubmit={submit} className="mt-6 space-y-4">
            <label className="block">
              <span className="text-[11px] font-extrabold uppercase tracking-widest">Email</span>
              <input type="email" required value={f.email}
                className="mt-1.5 w-full border-[1.5px] border-[var(--en-black)] bg-white px-3 py-3 outline-none focus:shadow-[4px_4px_0_var(--en-green)]"
                onChange={(e) => setF({ ...f, email: e.target.value })} />
            </label>
            <label className="block">
              <span className="text-[11px] font-extrabold uppercase tracking-widest">Password</span>
              <input type="password" required value={f.password}
                className="mt-1.5 w-full border-[1.5px] border-[var(--en-black)] bg-white px-3 py-3 outline-none focus:shadow-[4px_4px_0_var(--en-green)]"
                onChange={(e) => setF({ ...f, password: e.target.value })} />
            </label>
            {msg && <div className="border-[1.5px] border-red-700 bg-red-50 text-red-800 text-sm px-3 py-2">{msg}</div>}
            <button type="submit" disabled={busy} className="en-btn en-btn-green w-full">
              {busy ? 'Checking…' : 'Log in'}
            </button>
          </form>

          <p className="text-sm mt-4">New here? <Link href="/register" className="font-extrabold underline">Create an account</Link></p>
        </div>
      </section>

      <section className="bg-[var(--en-green)] text-white p-8 sm:p-12 flex flex-col justify-between order-1 lg:order-2">
        <div className="hidden lg:block"><span className="en-display text-2xl text-white">ELECTNAIJA</span></div>
        <div>
          <h2 className="en-display text-4xl sm:text-5xl leading-[0.95]">THE MARKET<br/>IS OPEN.</h2>
          <p className="text-white/80 text-sm mt-4 max-w-sm">
            19 tickets. One question. Every figure on this platform is computed from real recorded support.
          </p>
        </div>
        <div className="text-xs uppercase tracking-widest text-white/70 mt-8">Not INEC · Independent · 18+</div>
      </section>
    </main>
  );
}
