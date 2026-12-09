import { getSessionUser } from '@/lib/auth';
import { ok } from '@/lib/http';
export async function GET() { return ok({ user: await getSessionUser() }); }
