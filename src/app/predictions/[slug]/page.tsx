import { notFound } from 'next/navigation';
import { prisma } from '@/lib/db';
import { Card, Chip, Disclaimer } from '@/components/ui';
import { PredictForm } from './predict-form';
import { EntryButton } from './entry-button';

export const dynamic = 'force-dynamic';

export default async function ChallengePage({ params }: { params: { slug: string } }) {
  const ch = await prisma.predictionChallenge.findUnique({
    where: { slug: params.slug },
    include: {
      options: { orderBy: { order: 'asc' } },
      _count: { select: { entries: true } },
      results: { orderBy: { publishedAt: 'desc' }, take: 1 },
    },
  });
  if (!ch) notFound();
  const locked = ch.status !== 'OPEN' || new Date() > ch.closesAt;
  const result = ch.results[0];

  return (
    <main className="mx-auto max-w-3xl px-4 py-10">
      <div className="flex gap-2 mb-3">
        <Chip tone="emerald">{ch.category}</Chip>
        <Chip tone="flame">{ch.points} pts</Chip>
        <Chip tone={locked ? 'slate' : 'violet'}>{locked ? 'locked' : 'open'}</Chip>
        <Chip tone="slate">{ch._count.entries} entries</Chip>
        {ch.entryFee > 0 && <Chip tone="flame">₦{ch.entryFee.toLocaleString()} to enter</Chip>}
      </div>
      <h1 className="text-3xl font-extrabold leading-tight">{ch.title}</h1>
      <p className="text-black/60 mt-3">{ch.description}</p>

      <Card className="mt-6">
        {result ? (
          <div className="space-y-3">
            <div className="text-sm font-bold text-black/50">Resolved</div>
            <div className="text-lg font-extrabold">
              {result.correctOptionId
                ? ch.options.find((o) => o.id === result.correctOptionId)?.label ?? 'See evidence'
                : result.numericAnswer?.toString() ?? 'See evidence'}
            </div>
            {result.note && <p className="text-sm text-black/60">{result.note}</p>}
            {result.evidenceUrl && (
              <a className="text-sm font-bold text-violet2 break-all" href={result.evidenceUrl} target="_blank" rel="noreferrer">
                Published evidence →
              </a>
            )}
          </div>
        ) : locked ? (
          <p className="text-sm text-black/60">Predictions are locked. Results will be published with evidence.</p>
        ) : (
          ch.entryFee > 0 ? (
            <EntryButton challengeId={ch.id} optionId={ch.options[0].id} fee={ch.entryFee} />
          ) : (
            <PredictForm challengeId={ch.id} type={ch.type} options={ch.options.map((o) => ({ id: o.id, label: o.label }))} />
          )
        )}
      </Card>

      <div className="mt-6 grid gap-3 text-sm text-black/60">
        <div><b className="text-ink">Rules:</b> {ch.rules}</div>
        <div><b className="text-ink">Resolution source:</b> {ch.resolveSource}</div>
        <div><b className="text-ink">Closes:</b> {ch.closesAt.toUTCString()}</div>
      </div>
      <div className="mt-8"><Disclaimer /></div>
    </main>
  );
}
