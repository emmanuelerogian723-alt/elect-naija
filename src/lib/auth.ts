import { cookies } from 'next/headers';
import bcrypt from 'bcryptjs';
import { SignJWT, jwtVerify } from 'jose';
import { prisma } from './db';

const SECRET = new TextEncoder().encode(process.env.SESSION_SECRET || 'dev-secret-change-me');
export const COOKIE = 'nd_session';

export async function hashPassword(pw: string) { return bcrypt.hash(pw, 11); }
export async function verifyPassword(pw: string, hash: string) { return bcrypt.compare(pw, hash); }

export async function createSession(userId: string) {
  const token = await new SignJWT({ sub: userId })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('30d')
    .sign(SECRET);
  cookies().set(COOKIE, token, {
    httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production',
    path: '/', maxAge: 60 * 60 * 24 * 30,
  });
  return token;
}
export function destroySession() { cookies().delete(COOKIE); }

export type SessionUser = {
  id: string; email: string; username: string; role: string;
  displayName: string; points: number; stateId: string | null;
};

export async function getSessionUser(): Promise<SessionUser | null> {
  const token = cookies().get(COOKIE)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, SECRET);
    const id = String(payload.sub);
    const u = await prisma.user.findFirst({
      where: { id, deletedAt: null },
      include: { profile: true },
    });
    if (!u) return null;
    return {
      id: u.id, email: u.email, username: u.username, role: u.role,
      displayName: u.profile?.displayName ?? u.username,
      points: u.profile?.points ?? 0, stateId: u.profile?.stateId ?? null,
    };
  } catch { return null; }
}

const ADMIN_ROLES = ['SUPER_ADMIN', 'ADMIN', 'PREDICTION_RESOLVER'];
export function canResolve(role?: string) { return !!role && ADMIN_ROLES.includes(role); }
