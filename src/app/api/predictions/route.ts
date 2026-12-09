import { prisma } from '@/lib/db';
import { ok } from '@/lib/http';

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const status = searchParams.get('status') as 'OPEN' | 'RESOLVED' | null;
  const take = Math.min(Number(searchParams.get('take') || 20), 50);
  const challenges = await prisma.predictionChallenge.findMany({
    where: status ? { status } : {},
    orderBy: [{ closesAt: 'asc' }],
    take,
    include: { options: { orderBy: { order: 'asc' } }, _count: { select: { entries: true } } },
  });
  return ok({ challenges });
}
