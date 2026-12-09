import { prisma } from '@/lib/db';
import { getSessionUser } from '@/lib/auth';
import { ok, bad } from '@/lib/http';

const ALLOWED = ['SUPER_ADMIN', 'ADMIN', 'ANALYST'];

export async function GET() {
  const user = await getSessionUser();
  if (!user) return bad('Sign in', 401);
  if (!ALLOWED.includes(user.role)) return bad('Analytics is restricted', 403);

  const day = new Date(Date.now() - 24 * 3600 * 1000);
  const [users, newUsers, polls, responses, challenges, entries, resolved, openReports, posts] =
    await Promise.all([
      prisma.user.count({ where: { deletedAt: null } }),
      prisma.user.count({ where: { createdAt: { gte: day } } }),
      prisma.poll.count({ where: { deletedAt: null } }),
      prisma.pollResponse.count(),
      prisma.predictionChallenge.count(),
      prisma.predictionEntry.count(),
      prisma.predictionChallenge.count({ where: { status: 'RESOLVED' } }),
      prisma.report.count({ where: { status: 'OPEN' } }),
      prisma.post.count({ where: { deletedAt: null } }),
    ]);
  return ok({ users, newUsers24h: newUsers, polls, responses, challenges, entries, resolved, openReports, posts });
}
