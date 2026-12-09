'use client';
import { useState } from 'react';

export function Share({ url, text, dark = false }: { url: string; text: string; dark?: boolean }) {
  const [copied, setCopied] = useState(false);
  const full = url.startsWith('http') ? url : `https://naija-decides.vercel.app${url}`;
  const enc = encodeURIComponent(`${text} — vote and predict on Elect Naija`);
  const base = dark ? 'bg-white text-black border-white' : 'bg-white text-black border-[var(--en-line)]';

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(full);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch { /* clipboard blocked, link is still selectable */ }
  };

  return (
    <div className="flex flex-wrap gap-2">
      <a href={`https://wa.me/?text=${enc}%20${encodeURIComponent(full)}`} target="_blank" rel="noreferrer"
         className={`en-tag ${base} hover:bg-[var(--en-green-lt)]`}>WhatsApp</a>
      <a href={`https://twitter.com/intent/tweet?text=${enc}&url=${encodeURIComponent(full)}`} target="_blank" rel="noreferrer"
         className={`en-tag ${base} hover:bg-[var(--en-green-lt)]`}>X</a>
      <a href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(full)}`} target="_blank" rel="noreferrer"
         className={`en-tag ${base} hover:bg-[var(--en-green-lt)]`}>Facebook</a>
      <button onClick={copy} className={`en-tag ${base} hover:bg-[var(--en-green-lt)]`}>
        {copied ? 'Copied ✓' : 'Copy link'}
      </button>
    </div>
  );
}
