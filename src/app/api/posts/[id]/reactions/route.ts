import { z } from 'zod';
import { prisma } from '@/lib/db';
import { getSessionUser } from '@/lib/auth';
import { ok, bad } from '@/lib/http';

const Schema = z.object({ kind: z.enum(['like', 'fire', 'clap']).default('like') });

export async function POST(req: Request, { params }: { params: { id: string } }) {
  const user = await getSessionUser();
  if (!user) return bad('Sign in to react', 401);
  const parsed = Schema.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) return bad('Unknown reaction', 422);
  const existing = await prisma.reaction.findUnique({
    where: { postId_userId_kind: { postId: params.id, userId: user.id, kind: parsed.data.kind } },
  });
  if (existing) {
    await prisma.reaction.delete({ where: { id: existing.id } });
    return ok({ reacted: false });
  }
  await prisma.reaction.create({ data: { postId: params.id, userId: user.id, kind: parsed.data.kind } });
  return ok({ reacted: true });
}
