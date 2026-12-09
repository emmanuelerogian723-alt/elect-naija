'use client';
import { useState } from 'react';

export function Composer() {
  const [body, setBody] = useState('');
  const [msg, setMsg] = useState('');
  async function post() {
    if (body.trim().length < 2) { setMsg('Write something first.'); return; }
    const res = await fetch('/api/posts', {
      method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ body }),
    });
    const data = await res.json().catch(() => ({}));
    if (res.ok) { setBody(''); location.reload(); }
    else setMsg(data.error || 'Could not post.');
  }
  return (
    <div className="card p-4">
      <textarea value={body} onChange={(e) => setBody(e.target.value)} rows={3}
        placeholder="What should Nigerians be deciding right now?"
        className="w-full rounded-xl border-2 border-black/10 p-3 text-sm" />
      {msg && <div className="text-sm font-semibold text-red-600 mt-2">{msg}</div>}
      <div className="flex justify-end mt-2">
        <button className="btn-primary" onClick={post}>Post</button>
      </div>
    </div>
  );
}
