import { ImageResponse } from 'next/og';

export const runtime = 'edge';

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const title = (searchParams.get('title') || 'Elect Naija').slice(0, 120);
  return new ImageResponse(
    (
      <div style={{
        width: '1200px', height: '630px', display: 'flex', flexDirection: 'column',
        justifyContent: 'space-between', padding: '64px',
        background: 'linear-gradient(135deg,#0B1020 0%,#0B1020 55%,#123 100%)', color: 'white',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, fontSize: 34, fontWeight: 800 }}>
          <div style={{ width: 48, height: 48, borderRadius: 14, background: 'linear-gradient(135deg,#00A86B,#7C3AED)' }} />
          Elect Naija
        </div>
        <div style={{ fontSize: 64, fontWeight: 800, lineHeight: 1.1 }}>{title}</div>
        <div style={{ display: 'flex', gap: 24, fontSize: 26, color: '#9AE6C4' }}>
          <span>Your Voice.</span><span>Your Prediction.</span><span>Your Nigeria.</span>
        </div>
      </div>
    ),
    { width: 1200, height: 630 },
  );
}
