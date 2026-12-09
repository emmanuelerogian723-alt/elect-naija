import { z } from 'zod';
import { prisma } from '@/lib/db';
import { getSessionUser } from '@/lib/auth';
import { ok, bad, rateLimit } from '@/lib/http';
import { CANDIDATES } from '@/data/candidates';

const Schema = z.object({ stance: z.union([z.literal(1), z.literal(0), z.literal(-1)]) });

export async function POST(req: Request, { params }: { params: { slug: string } }) {
  const user = await getSessionUser();
  if (!user) return bad('Sign in to vote', 401);
  if (!rateLimit('cvote:' + user.id, 30, 60_000)) return bad('Slow down', 429);
  if (!CANDIDATES.some((c) => c.slug === params.slug)) return bad('Unknown candidate', 404);
  const parsed = Schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return bad('Stance must be 1, 0 or -1', 422);

  // One row per (candidate, user): changing your mind updates it, it never double counts.
  await prisma.candidateVote.upsert({
    where: { candidate_userId: { candidate: params.slug, userId: user.id } },
    create: { candidate: params.slug, userId: user.id, stance: parsed.data.stance, stateId: user.stateId },
    update: { stance: parsed.data.stance },
  });
  return ok({ saved: true, stance: parsed.data.stance });
}
