import Link from 'next/link';
import { prisma } from '@/lib/db';
import { safe } from '@/lib/dbsafe';
import { DbNotice } from '@/components/dbnotice';
import { Card, Chip, Empty, Disclaimer } from '@/components/ui';

export const dynamic = 'force-dynamic';

export default async function PollsPage() {
  const _live = await safe(() => prisma.poll.findMany({
    where: { deletedAt: null, status: { in: ['OPEN', 'CLOSED'] } },
    orderBy: { createdAt: 'desc' }, take: 30,
    include: { _count: { select: { responses: true } } },
  }), [] as any[]);
  const polls = _live.data;
  return (
    <main className="mx-auto max-w-5xl px-4 py-10">
      {!_live.ok && <div className="mb-4"><DbNotice /></div>}
      <h1 className="text-3xl font-extrabold">Public polls</h1>
      <p className="text-black/55 mt-2">Voluntary opinion from real accounts. Not a representative national survey.</p>
      <div className="mt-6 grid md:grid-cols-2 gap-4">
        {polls.length === 0 && <Empty title="No polls yet" body="Published polls will appear here." />}
        {polls.map((p) => (
          <Card key={p.id}>
            <div className="flex gap-2 mb-2">
              <Chip tone="violet">{p.category}</Chip>
              <Chip tone={p.status === 'OPEN' ? 'emerald' : 'slate'}>{p.status.toLowerCase()}</Chip>
            </div>
            <Link href={`/polls/${p.slug}`} className="font-bold hover:underline">{p.question}</Link>
            <div className="text-xs text-black/50 mt-2">{p._count.responses} responses · closes {p.closesAt.toDateString()}</div>
          </Card>
        ))}
      </div>
      <div className="mt-8"><Disclaimer /></div>
    </main>
  );
}
