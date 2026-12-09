import { notFound } from 'next/navigation';
import { prisma } from '@/lib/db';
import { Card, Chip, Bar, Disclaimer } from '@/components/ui';
import { VoteForm } from './vote-form';

export const dynamic = 'force-dynamic';

export default async function PollPage({ params }: { params: { slug: string } }) {
  const poll = await prisma.poll.findUnique({
    where: { slug: params.slug },
    include: {
      options: { orderBy: { order: 'asc' }, include: { _count: { select: { responses: true } } } },
      _count: { select: { responses: true, comments: true } },
    },
  });
  if (!poll || poll.deletedAt) notFound();
  const total = poll._count.responses;
  const closed = poll.status !== 'OPEN' || new Date() > poll.closesAt;

  return (
    <main className="mx-auto max-w-3xl px-4 py-10">
      <div className="flex gap-2 mb-3">
        <Chip tone="violet">{poll.category}</Chip>
        <Chip tone={closed ? 'slate' : 'emerald'}>{closed ? 'closed' : 'open'}</Chip>
        <Chip tone="slate">{total} responses</Chip>
      </div>
      <h1 className="text-3xl font-extrabold leading-tight">{poll.question}</h1>
      {poll.description && <p className="text-black/60 mt-3">{poll.description}</p>}

      <Card className="mt-6">
        {closed ? (
          <div className="space-y-4">
            <div className="text-sm font-bold text-black/50">Final results</div>
            {poll.options.map((o) => {
              const pct = total ? Math.round((o._count.responses / total) * 1000) / 10 : 0;
              return (
                <div key={o.id}>
                  <div className="flex justify-between text-sm font-semibold mb-1">
                    <span>{o.label}</span><span className="num">{pct}% · {o._count.responses}</span>
                  </div>
                  <Bar pct={pct} />
                </div>
              );
            })}
          </div>
        ) : (
          <VoteForm pollId={poll.id} options={poll.options.map((o) => ({ id: o.id, label: o.label }))} />
        )}
      </Card>

      <div className="mt-6 grid gap-3 text-sm text-black/60">
        {poll.methodology && <div><b className="text-ink">Methodology:</b> {poll.methodology}</div>}
        {poll.limitation && <div><b className="text-ink">Limitations:</b> {poll.limitation}</div>}
        <div><b className="text-ink">Closes:</b> {poll.closesAt.toUTCString()}</div>
      </div>
      <div className="mt-8"><Disclaimer /></div>
    </main>
  );
}
