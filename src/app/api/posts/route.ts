import { z } from 'zod';
import { prisma } from '@/lib/db';
import { getSessionUser } from '@/lib/auth';
import { ok, bad, rateLimit } from '@/lib/http';

const Schema = z.object({ body: z.string().min(2).max(600), pollId: z.string().optional() });

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) return bad('Sign in to post', 401);
  if (!rateLimit('post:' + user.id, 12, 60_000)) return bad('You are posting too fast', 429);
  const parsed = Schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return bad('Write something first', 422);
  const post = await prisma.post.create({
    data: { authorId: user.id, body: parsed.data.body.trim(), pollId: parsed.data.pollId ?? null },
    select: { id: true, createdAt: true },
  });
  return ok({ post }, { status: 201 });
}
