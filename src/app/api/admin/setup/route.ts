import { NextResponse } from 'next/server';
import fs from 'node:fs';
import path from 'node:path';
import { prisma } from '@/lib/db';

export const dynamic = 'force-dynamic';
export const maxDuration = 60;

const STATES = ['Abia','Adamawa','Akwa Ibom','Anambra','Bauchi','Bayelsa','Benue','Borno','Cross River','Delta','Ebonyi','Edo','Ekiti','Enugu','FCT','Gombe','Imo','Jigawa','Kaduna','Kano','Katsina','Kebbi','Kogi','Kwara','Lagos','Nasarawa','Niger','Ogun','Ondo','Osun','Oyo','Plateau','Rivers','Sokoto','Taraba','Yobe','Zamfara'];

export async function POST(req: Request) {
  const secret = req.headers.get('x-setup-secret');
  if (!process.env.SETUP_SECRET || secret !== process.env.SETUP_SECRET) {
    return NextResponse.json({ error: 'not authorised' }, { status: 403 });
  }
  const steps: string[] = [];
  try {
    await prisma.$executeRawUnsafe('create schema if not exists naijadecides');
    await prisma.$executeRawUnsafe('set search_path to naijadecides');
    steps.push('schema ready');

    const sql = fs.readFileSync(path.join(process.cwd(), 'prisma', 'setup.sql'), 'utf8');
    const stmts = sql.split(/;\s*\n/)
      .map((s) => s.split('\n').filter((l) => !l.trim().startsWith('--')).join('\n').trim())
      .filter(Boolean);
    let created = 0, skipped = 0;
    for (const s of stmts) {
      try { await prisma.$executeRawUnsafe(s); created++; }
      catch (e: any) { if (/already exists/i.test(String(e?.message))) skipped++; else throw e; }
    }
    steps.push(`ddl: ${created} applied, ${skipped} already present`);

    const used = new Set<string>();
    for (const name of STATES) {
      let code = name === 'FCT' ? 'FC' : name.slice(0, 2).toUpperCase();
      if (used.has(code)) code = name.slice(0, 3).toUpperCase();
      let n = 1;
      while (used.has(code)) code = (name.slice(0, 2).toUpperCase() + n++);
      used.add(code);
      await prisma.state.upsert({ where: { name }, update: {}, create: { name, code, isFct: name === 'FCT' } });
    }
    steps.push('states seeded');

    const pollCount = await prisma.poll.count();
    if (pollCount === 0) {
      await prisma.poll.create({
        data: {
          slug: 'diaspora-vote-priority', question: 'For Nigerians abroad, what should be the top diaspora priority?',
          description: 'Voluntary platform poll. Not a representative national survey.',
          category: 'Diaspora', status: 'OPEN', methodology: 'Open voluntary poll, one response per verified account.',
          closesAt: new Date('2027-01-10T00:00:00Z'),
          options: { create: [{ label: 'Cheaper remittance', order: 0 }, { label: 'Dual citizenship clarity', order: 1 }, { label: 'Consular services', order: 2 }, { label: 'Voting from abroad', order: 3 }] },
        },
      });
      await prisma.poll.create({
        data: {
          slug: 'youth-jobs-first', question: 'What should the next government fix first?',
          description: 'Voluntary platform poll. Not a representative national survey.',
          category: 'Priorities', status: 'OPEN', methodology: 'Open voluntary poll, one response per verified account.',
          closesAt: new Date('2027-01-10T00:00:00Z'),
          options: { create: [{ label: 'Jobs', order: 0 }, { label: 'Power', order: 1 }, { label: 'Security', order: 2 }, { label: 'Education', order: 3 }] },
        },
      });
      steps.push('polls seeded');
    }

    const chCount = await prisma.predictionChallenge.count();
    if (chCount === 0) {
      await prisma.predictionChallenge.create({
        data: {
          slug: 'who-wins-2027', title: 'Who becomes President of Nigeria in 2027?',
          description: 'Predict the winner of the 2027 presidential election.',
          category: 'Election', type: 'MULTIPLE_CHOICE', status: 'OPEN',
          opensAt: new Date('2026-12-09T00:00:00Z'), closesAt: new Date('2027-01-15T23:59:00Z'),
          rules: 'Resolved on the official INEC declaration of the winner.',
          resolveSource: 'inecnigeria.org official results',
          points: 100,
          options: { create: [
            { label: 'APC ticket', order: 0 }, { label: 'PDP ticket', order: 1 },
            { label: 'Labour ticket', order: 2 }, { label: 'ADC ticket', order: 3 }, { label: 'Other party', order: 4 }] },
        },
      });
      await prisma.predictionChallenge.create({
        data: {
          slug: 'turnout-over-40', title: 'Will 2027 turnout pass 40 percent?',
          description: 'Binary prediction on national voter turnout.',
          category: 'Turnout', type: 'BINARY', status: 'OPEN',
          opensAt: new Date('2026-12-09T00:00:00Z'), closesAt: new Date('2027-01-15T23:59:00Z'),
          rules: 'Resolved on INEC published turnout for the presidential election.',
          resolveSource: 'inecnigeria.org official results',
          points: 60,
          options: { create: [{ label: 'Yes, above 40%', order: 0 }, { label: 'No, 40% or below', order: 1 }] },
        },
      });
      steps.push('challenges seeded');
    }

    return NextResponse.json({ ok: true, steps });
  } catch (e: any) {
    return NextResponse.json({ ok: false, steps, code: e?.code ?? null, message: String(e?.message || e).slice(0, 400) }, { status: 500 });
  }
}
