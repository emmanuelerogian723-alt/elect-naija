'use client';
import { useEffect } from 'react';

/**
 * Stew Guard: press-and-hold gate from https://stew-cloud.vercel.app.
 * The widget writes its result into a hidden input named stew-guard-token,
 * which the register route forwards. Verification stays server-side.
 */
export function StewGuard({ siteKey }: { siteKey?: string }) {
  useEffect(() => {
    const id = 'stew-guard-script';
    if (document.getElementById(id)) return;
    const s = document.createElement('script');
    s.id = id;
    s.src = 'https://stew-cloud.vercel.app/guard.js';
    s.setAttribute('data-api', 'https://stew-cloud.vercel.app/api');
    if (siteKey) s.setAttribute('data-site-key', siteKey);
    s.async = true;
    document.body.appendChild(s);
  }, [siteKey]);

  return <div data-stew-guard data-site-key={siteKey || ''} className="my-4" />;
}
