import { prisma } from '@/lib/db';
import { ok } from '@/lib/http';

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const take = Math.min(Number(searchParams.get('take') || 20), 50);
  const cursor = searchParams.get('cursor') || undefined;
  const posts = await prisma.post.findMany({
    where: { deletedAt: null },
    orderBy: { createdAt: 'desc' },
    take, ...(cursor ? { skip: 1, cursor: { id: cursor } } : {}),
    include: {
      author: { select: { username: true, profile: { select: { displayName: true, avatarUrl: true } } } },
      _count: { select: { comments: true, reactions: true } },
    },
  });
  return ok({ posts, nextCursor: posts.length === take ? posts[posts.length - 1].id : null });
}
