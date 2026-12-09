import { z } from 'zod';
import { prisma } from '@/lib/db';
import { getSessionUser } from '@/lib/auth';
import { ok, bad, rateLimit } from '@/lib/http';

const Schema = z.object({ body: z.string().min(1).max(400), parentId: z.string().optional() });

export async function POST(req: Request, { params }: { params: { id: string } }) {
  const user = await getSessionUser();
  if (!user) return bad('Sign in to comment', 401);
  if (!rateLimit('comment:' + user.id, 20, 60_000)) return bad('Too many comments', 429);
  const parsed = Schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return bad('Write a comment first', 422);
  const post = await prisma.post.findFirst({ where: { id: params.id, deletedAt: null }, select: { id: true } });
  if (!post) return bad('Post not found', 404);
  const comment = await prisma.comment.create({
    data: { postId: post.id, authorId: user.id, body: parsed.data.body.trim(), parentId: parsed.data.parentId ?? null },
    select: { id: true, createdAt: true },
  });
  return ok({ comment }, { status: 201 });
}
