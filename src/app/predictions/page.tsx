import Link from 'next/link';
import { prisma } from '@/lib/db';
import { safe } from '@/lib/dbsafe';
import { DbNotice } from '@/components/dbnotice';
import { Card, Chip, Empty, Disclaimer } from '@/components/ui';

export const dynamic = 'force-dynamic';

export default async function PredictionsPage() {
  const live = await safe(
    () => prisma.predictionChallenge.findMany({
      orderBy: [{ status: 'asc' }, { closesAt: 'asc' }], take: 30,
      include: { _count: { select: { entries: true } } },
    }),
    [] as any[],
  );
  const challenges = live.data;
  return (
    <main className="mx-auto max-w-5xl px-4 py-10">
      {!live.ok && <div className="mb-4"><DbNotice /></div>}
      <h1 className="text-3xl font-extrabold">Prediction Arena</h1>
      <p className="text-black/55 mt-2">Call the outcome. Points for accuracy, never money.</p>
      <div className="mt-6 grid md:grid-cols-2 gap-4">
        {challenges.length === 0 && <Empty title="No challenges yet" body="Published challenges will appear here." />}
        {challenges.map((c: any) => (
          <Card key={c.id}>
            <div className="flex gap-2 mb-2">
              <Chip tone="emerald">{c.category}</Chip>
              <Chip tone="flame">{c.points} pts</Chip>
              <Chip tone={c.status === 'OPEN' ? 'violet' : 'slate'}>{c.status.toLowerCase()}</Chip>
            </div>
            <Link href={`/predictions/${c.slug}`} className="font-bold hover:underline">{c.title}</Link>
            <div className="text-xs text-black/50 mt-2">{c._count.entries} entries · closes {c.closesAt.toDateString()}</div>
          </Card>
        ))}
      </div>
      <div className="mt-8"><Disclaimer /></div>
    </main>
  );
}
