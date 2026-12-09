import './globals.css';
import type { Metadata } from 'next';
import { Nav } from '@/components/ui';

export const metadata: Metadata = {
  title: 'ELECT NAIJA — Your Voice. Your Prediction. Your Nigeria.',
  description: 'Independent prediction and public opinion platform for Nigeria. Not INEC, not a government body. Research, news, predictions.',
  icons: { icon: '/favicon.ico', apple: '/brand/icon-192.png' },
  openGraph: {
    title: 'Elect Naija',
    description: 'Your Vote. Our Voice. A Better Naija.',
    type: 'website',
    images: ['/brand/og.png'],
  },
  twitter: { card: 'summary_large_image', title: 'Elect Naija', images: ['/brand/og.png'] },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Nav />
        <div className="inecBar">
          <strong>NOT INEC.</strong> Elect Naija is an independent, privately owned platform for
          research, news, opinion polls and predictions. It is not affiliated with INEC, the
          Federal Government or any political party, and its polls do not replace voting.
        </div>
        {children}
        <footer className="mt-16 border-t border-black/5 bg-white">
          <div className="mx-auto max-w-6xl px-4 py-8 text-sm text-black/50 flex flex-col gap-2">
            <div className="font-bold text-ink">ELECT NAIJA</div>
            <div>Your Voice. Your Prediction. Your Nigeria.</div>
            <div className="flex flex-wrap gap-4 text-xs">
              <a href="/about" className="hover:text-ink">About &amp; Disclaimer</a>
              <a href="/privacy" className="hover:text-ink">Privacy Policy</a>
              <a href="/terms" className="hover:text-ink">Terms &amp; Refunds</a>
              <a href="/news" className="hover:text-ink">News</a>
            </div>
            <div className="text-xs max-w-3xl">
              Elect Naija is an independent private platform for research, news, opinion polling and
              prediction. It is <strong>not</strong> INEC and is not connected to INEC or any government
              body. Polls and predictions are not elections and carry no legal weight. Paid prediction
              entries are 18+ and entry fees are non-refundable once a prediction is placed.
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
