import { prisma } from '@/lib/db';
import { ok } from '@/lib/http';

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const category = searchParams.get('category') || undefined;
  const take = Math.min(Number(searchParams.get('take') || 20), 50);
  const cursor = searchParams.get('cursor') || undefined;

  const polls = await prisma.poll.findMany({
    where: { deletedAt: null, status: { in: ['OPEN', 'CLOSED'] }, ...(category ? { category } : {}) },
    orderBy: [{ createdAt: 'desc' }],
    take, ...(cursor ? { skip: 1, cursor: { id: cursor } } : {}),
    include: { options: { orderBy: { order: 'asc' } }, _count: { select: { responses: true } } },
  });
  return ok({ polls, nextCursor: polls.length === take ? polls[polls.length - 1].id : null });
}
