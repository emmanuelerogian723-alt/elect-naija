import { prisma } from '@/lib/db';
import { ok, bad } from '@/lib/http';
export async function GET(_req: Request, { params }: { params: { id: string } }) {
  const poll = await prisma.poll.findUnique({
    where: { id: params.id },
    select: { id: true, slug: true, question: true, category: true, closesAt: true, _count: { select: { responses: true } } },
  });
  if (!poll) return bad('Poll not found', 404);
  const url = `${process.env.NEXT_PUBLIC_APP_URL || ''}/polls/${poll.slug}`;
  return ok({
    url,
    card: {
      title: poll.question, description: `${poll._count.responses} responses · closes ${poll.closesAt.toISOString().slice(0, 10)}`,
      image: `${process.env.NEXT_PUBLIC_APP_URL || ''}/api/og?title=${encodeURIComponent(poll.question)}`,
    },
    share: {
      x: `https://twitter.com/intent/tweet?text=${encodeURIComponent(poll.question)}&url=${encodeURIComponent(url)}`,
      whatsapp: `https://wa.me/?text=${encodeURIComponent(poll.question + ' ' + url)}`,
      facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`,
    },
  });
}
