import { prisma } from '@/lib/db';
import { ok, bad } from '@/lib/http';

export async function GET(_req: Request, { params }: { params: { id: string } }) {
  const poll = await prisma.poll.findFirst({
    where: { id: params.id, deletedAt: null },
    include: { options: { orderBy: { order: 'asc' }, include: { _count: { select: { responses: true } } } } },
  });
  if (!poll) return bad('Poll not found', 404);
  const total = poll.options.reduce((n, o) => n + o._count.responses, 0);
  return ok({
    poll: { id: poll.id, question: poll.question, status: poll.status, closesAt: poll.closesAt, methodology: poll.methodology, limitation: poll.limitation },
    total,
    results: poll.options.map((o) => ({
      optionId: o.id, label: o.label, count: o._count.responses,
      pct: total ? Math.round((o._count.responses / total) * 1000) / 10 : 0,
    })),
  });
}
