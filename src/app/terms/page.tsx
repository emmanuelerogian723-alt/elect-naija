import { Card } from '@/components/ui';

export const metadata = { title: 'Terms & Refunds — Elect Naija' };

export default function Terms() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-10 space-y-5 text-sm text-black/70">
      <h1 className="text-3xl font-black text-ink">Terms of Use</h1>
      <p className="text-xs text-black/40">Last updated 9 December 2026.</p>

      <Card className="border-l-4 border-orange-500">
        <h2 className="font-black text-ink">Not INEC. Not an election.</h2>
        <p className="mt-2">Elect Naija is an independent private platform for research, news, opinion polls and predictions. It is not affiliated with INEC or any government body. Nothing here is a ballot, and our results are not election results.</p>
      </Card>

      <Card className="border-l-4 border-orange-500">
        <h2 className="font-black text-ink">No refunds</h2>
        <p className="mt-2">Prediction entry fees are <b>non-refundable</b>. Once you pay and your prediction is locked, the fee is final — including where you change your mind, pick the wrong option, or your prediction loses. Fees are only returned where the platform itself cancels a competition without resolving it, or where a duplicate payment is proven and no entry was created.</p>
        <p className="mt-2">Entry fees are never held as a customer deposit and are not a wager stake. They fund the prize pool and platform operations.</p>
      </Card>

      <Card>
        <h2 className="font-black text-ink">Eligibility</h2>
        <p className="mt-2">You must be 18 or older to open an account or pay an entry fee. One account per person. Duplicate accounts, automated entries, or attempts to manipulate a result lead to disqualification without refund.</p>
      </Card>

      <Card>
        <h2 className="font-black text-ink">How predictions resolve</h2>
        <p className="mt-2">Every paid competition publishes its closing time, resolution criteria, resolution source and scoring before you pay. Resolution is performed by an authorised resolver and published with evidence. Corrections are logged and never silently rewritten.</p>
      </Card>

      <Card>
        <h2 className="font-black text-ink">Fair play</h2>
        <p className="mt-2">No candidate, party, campaign or sponsor can buy a ranking, edit a result, or influence scoring. Sponsored content is labelled.</p>
      </Card>

      <Card>
        <h2 className="font-black text-ink">Content and conduct</h2>
        <p className="mt-2">You are responsible for what you post. Hate speech, incitement, impersonation and disinformation are removed and may lead to a ban.</p>
      </Card>
    </main>
  );
}
