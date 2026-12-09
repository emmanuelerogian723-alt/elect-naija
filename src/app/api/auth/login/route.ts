import { z } from 'zod';
import { prisma } from '@/lib/db';
import { verifyPassword, createSession } from '@/lib/auth';
import { ok, bad, rateLimit, clientKey } from '@/lib/http';

const Schema = z.object({ email: z.string().email(), password: z.string().min(1) });

export async function POST(req: Request) {
  if (!rateLimit('login:' + clientKey(req), 10, 60_000)) return bad('Too many attempts', 429);
  const parsed = Schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return bad('Invalid input', 422);

  const user = await prisma.user.findFirst({
    where: { email: parsed.data.email.toLowerCase(), deletedAt: null },
  });
  // Same response for unknown email and wrong password: no account enumeration.
  if (!user || !(await verifyPassword(parsed.data.password, user.passwordHash))) {
    return bad('Email or password is incorrect', 401);
  }
  await createSession(user.id);
  return ok({ user: { id: user.id, username: user.username, role: user.role } });
}
