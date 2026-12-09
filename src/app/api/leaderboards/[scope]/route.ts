import { prisma } from '@/lib/db';
import { ok, bad } from '@/lib/http';

export async function GET(req: Request, { params }: { params: { scope: string } }) {
  const scope = params.scope;
  const { searchParams } = new URL(req.url);
  const take = Math.min(Number(searchParams.get('take') || 25), 100);
  const page = Math.max(Number(searchParams.get('page') || 1), 1);

  if (scope === 'global' || scope === 'state') {
    const where = scope === 'state' ? { stateId: searchParams.get('stateId') || undefined } : {};
    const rows = await prisma.profile.findMany({
      where: { isPublic: true, ...where },
      orderBy: [{ points: 'desc' }, { userId: 'asc' }],
      skip: (page - 1) * take, take,
      include: { user: { select: { username: true } }, state: { select: { name: true, code: true } } },
    });
    let rank = (page - 1) * take;
    return ok({
      scope, page,
      rows: rows.map((r) => ({ rank: ++rank, username: r.user.username, name: r.displayName, points: r.points, state: r.state?.name ?? null })),
    });
  }

  if (scope === 'weekly' || scope === 'monthly') {
    const since = new Date();
    if (scope === 'weekly') since.setDate(since.getDate() - 7);
    else since.setMonth(since.getMonth() - 1);
    const grouped = await prisma.predictionScore.groupBy({
      by: ['userId'], where: { createdAt: { gte: since } },
      _sum: { points: true }, orderBy: { _sum: { points: 'desc' } },
      skip: (page - 1) * take, take,
    });
    const users = await prisma.user.findMany({
      where: { id: { in: grouped.map((g) => g.userId) } },
      select: { id: true, username: true, profile: { select: { displayName: true } } },
    });
    const byId = new Map(users.map((u) => [u.id, u]));
    let rank = (page - 1) * take;
    return ok({
      scope, page, since,
      rows: grouped.map((g) => {
        const u = byId.get(g.userId);
        return { rank: ++rank, username: u?.username ?? 'unknown', name: u?.profile?.displayName ?? '', points: g._sum.points ?? 0 };
      }),
    });
  }
  return bad('Unknown leaderboard scope', 404);
}
