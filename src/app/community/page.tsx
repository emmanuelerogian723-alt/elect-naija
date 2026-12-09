import { prisma } from '@/lib/db';
import { safe } from '@/lib/dbsafe';
import { DbNotice } from '@/components/dbnotice';
import { Card, Chip, Empty } from '@/components/ui';
import { Composer } from './composer';

export const dynamic = 'force-dynamic';

export default async function Community() {
  const _live = await safe(() => prisma.post.findMany({
    where: { deletedAt: null }, orderBy: { createdAt: 'desc' }, take: 30,
    include: {
      author: { select: { username: true, profile: { select: { displayName: true } } } },
      _count: { select: { comments: true, reactions: true } },
    },
  }), [] as any[]);
  const posts = _live.data;
  return (
    <main className="mx-auto max-w-3xl px-4 py-10">
      {!_live.ok && <div className="mb-4"><DbNotice /></div>}
      <h1 className="text-3xl font-extrabold">Community</h1>
      <p className="text-black/55 mt-2">Talk about the issues, not the people.</p>
      <div className="mt-5"><Composer /></div>
      <div className="mt-6 space-y-4">
        {posts.length === 0 && <Empty title="Nothing posted yet" body="Start the first conversation." />}
        {posts.map((p) => (
          <Card key={p.id}>
            <div className="flex items-center gap-2 mb-2">
              <Chip tone="violet">{p.author.profile?.displayName || p.author.username}</Chip>
              <span className="text-xs text-black/40">@{p.author.username}</span>
              <span className="ml-auto text-xs text-black/35">{p.createdAt.toDateString()}</span>
            </div>
            <p className="text-sm leading-relaxed">{p.body}</p>
            <div className="mt-3 text-xs text-black/45">{p._count.comments} comments · {p._count.reactions} reactions</div>
          </Card>
        ))}
      </div>
    </main>
  );
}
