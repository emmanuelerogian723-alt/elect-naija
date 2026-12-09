import { Card } from '@/components/ui';

export const metadata = { title: 'Privacy Policy — Elect Naija' };

export default function Privacy() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-10 space-y-5 text-sm text-black/70">
      <h1 className="text-3xl font-black text-ink">Privacy Policy</h1>
      <p className="text-xs text-black/40">Last updated 9 December 2026.</p>

      <Card>
        <h2 className="font-black text-ink">1. Who we are</h2>
        <p className="mt-2">Elect Naija is an independent prediction and public opinion platform operated from Nigeria. We are not INEC and not a government body.</p>
      </Card>

      <Card>
        <h2 className="font-black text-ink">2. What we collect</h2>
        <p className="mt-2">Account data (email, username, hashed password), optional profile details (display name, state, diaspora country), the polls and predictions you take part in, posts and comments you publish, payment records (amount, reference, status — never your card details), and basic technical logs.</p>
      </Card>

      <Card>
        <h2 className="font-black text-ink">3. Political opinion is sensitive data</h2>
        <p className="mt-2">Your poll answers and predictions are political opinions. We treat them as sensitive personal data: we collect the minimum, we do not publish your individual answers, we never sell identifiable political records, and access is restricted to a small number of authorised staff under audit.</p>
      </Card>

      <Card>
        <h2 className="font-black text-ink">4. Payments</h2>
        <p className="mt-2">Card payments are processed by Paystack. We never see or store your card number. We keep the reference, amount and status so entries and payouts can be verified.</p>
      </Card>

      <Card>
        <h2 className="font-black text-ink">5. Your rights</h2>
        <p className="mt-2">Under the Nigeria Data Protection Act you can request access to your data, correct it, export it, or delete your account and personal data. Deletion removes your profile and identifying details; anonymised aggregate statistics may be retained for research integrity. Write to privacy@electnaija.ng.</p>
      </Card>

      <Card>
        <h2 className="font-black text-ink">6. Retention and security</h2>
        <p className="mt-2">We keep account data while your account is open. Passwords are hashed, traffic is encrypted, sessions are httpOnly, and administrative actions are written to an audit log.</p>
      </Card>

      <Card>
        <h2 className="font-black text-ink">7. Children</h2>
        <p className="mt-2">You must be 18 or older to hold an account or pay a prediction entry fee.</p>
      </Card>
    </main>
  );
}
