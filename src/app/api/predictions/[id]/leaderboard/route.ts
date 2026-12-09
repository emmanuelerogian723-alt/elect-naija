import { prisma } from '@/lib/db';
import { ok } from '@/lib/http';
export async function GET(_req: Request, { params }: { params: { id: string } }) {
  const rows = await prisma.predictionEntry.findMany({
    where: { challengeId: params.id },
    take: 50,
    orderBy: { createdAt: 'asc' },
    include: { user: { select: { username: true, profile: { select: { displayName: true } } } } },
  });
  return ok({ entries: rows.map((r) => ({ username: r.user.username, name: r.user.profile?.displayName, at: r.createdAt })) });
}
