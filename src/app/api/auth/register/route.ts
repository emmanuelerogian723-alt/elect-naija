import { z } from 'zod';
import { prisma } from '@/lib/db';
import { hashPassword, createSession } from '@/lib/auth';
import { ok, bad, rateLimit, clientKey } from '@/lib/http';

const Schema = z.object({
  email: z.string().email(),
  username: z.string().min(3).max(20).regex(/^[a-zA-Z0-9_]+$/),
  password: z.string().min(8).max(72),
  displayName: z.string().min(2).max(40).optional(),
  stateCode: z.string().max(4).optional(),
});

export async function POST(req: Request) {
  if (!rateLimit('register:' + clientKey(req), 8, 60_000)) return bad('Too many attempts', 429);
  const parsed = Schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return bad('Invalid input', 422, { issues: parsed.error.flatten().fieldErrors });
  const { email, username, password, displayName, stateCode } = parsed.data;

  const clash = await prisma.user.findFirst({
    where: { OR: [{ email: email.toLowerCase() }, { username }] }, select: { id: true },
  });
  if (clash) return bad('Email or username already taken', 409);

  const state = stateCode
    ? await prisma.state.findUnique({ where: { code: stateCode } })
    : null;

  // Bootstrap: the address named in ADMIN_EMAIL becomes the first super admin.
  const isBootstrapAdmin =
    !!process.env.ADMIN_EMAIL && email.toLowerCase() === process.env.ADMIN_EMAIL.toLowerCase();

  const user = await prisma.user.create({
    data: {
      email: email.toLowerCase(),
      role: isBootstrapAdmin ? 'SUPER_ADMIN' : 'USER',
      username,
      passwordHash: await hashPassword(password),
      verifyToken: crypto.randomUUID(),
      profile: { create: { displayName: displayName || username, stateId: state?.id ?? null } },
      preferences: { create: {} },
    },
    select: { id: true, username: true, email: true },
  });
  await createSession(user.id);
  return ok({ user, emailVerificationRequired: true }, { status: 201 });
}
