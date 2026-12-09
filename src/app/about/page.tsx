import { Card } from '@/components/ui';

export const metadata = { title: 'About & Disclaimer — Elect Naija' };

export default function About() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-10 space-y-6">
      <img src="/brand/logo-full.jpg" alt="Elect Naija" className="w-full max-w-sm" />
      <h1 className="text-3xl font-black">What Elect Naija is, and what it is not</h1>

      <Card className="border-l-4 border-orange-500">
        <h2 className="font-black text-lg">We are not INEC</h2>
        <p className="mt-2 text-sm text-black/70">
          Elect Naija is a privately owned, independent platform. It is <b>not</b> the Independent
          National Electoral Commission (INEC), is not a government body, and has no connection to
          INEC, the Federal Government, any state government, or any political party.
        </p>
        <p className="mt-2 text-sm text-black/70">
          Nothing on this platform is an election. Our polls and predictions carry no legal weight,
          cannot register a vote, and do not replace voting in any way. Only INEC runs Nigerian
          elections and publishes official results at inecnigeria.org.
        </p>
      </Card>

      <Card>
        <h2 className="font-black text-lg">What we actually do</h2>
        <ul className="mt-2 space-y-2 text-sm text-black/70 list-disc pl-5">
          <li><b>Research:</b> aggregate public opinion on issues Nigerians care about.</li>
          <li><b>News:</b> surface political headlines from Nigerian newsrooms with links to the originals.</li>
          <li><b>Predictions:</b> run skill-based prediction competitions with published rules and evidence.</li>
          <li><b>Civic information:</b> keep a sourced directory of candidates, parties and official announcements.</li>
        </ul>
      </Card>

      <Card>
        <h2 className="font-black text-lg">Independence and neutrality</h2>
        <p className="mt-2 text-sm text-black/70">
          No candidate, party, campaign or sponsor can buy a ranking, edit a result, or influence a
          prediction outcome. Sponsored content is always labelled. Correction requests are welcome
          and every correction is logged.
        </p>
      </Card>

      <Card>
        <h2 className="font-black text-lg">Paid predictions</h2>
        <p className="mt-2 text-sm text-black/70">
          Some prediction competitions charge an entry fee from ₦500 upwards. These are skill-based
          competitions with published rules, not casino games. Entry is strictly 18+, fees are
          non-refundable once a prediction is submitted, and results are published with evidence.
          Paid prediction competitions are operated in line with Nigerian law; where a licence is
          required, the platform operates under the applicable regulatory framework.
        </p>
      </Card>

      <Card>
        <h2 className="font-black text-lg">Data we will never build</h2>
        <p className="mt-2 text-sm text-black/70">
          We do not build voter-targeting tools, do not sell identifiable political opinion records,
          and do not publish how any individual voted. Aggregate statistics only.
        </p>
      </Card>
    </main>
  );
}
