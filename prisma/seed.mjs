import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

const STATES = [
  ['AB','Abia'],['AD','Adamawa'],['AK','Akwa Ibom'],['AN','Anambra'],['BA','Bauchi'],['BY','Bayelsa'],
  ['BE','Benue'],['BO','Borno'],['CR','Cross River'],['DE','Delta'],['EB','Ebonyi'],['ED','Edo'],
  ['EK','Ekiti'],['EN','Enugu'],['FC','FCT Abuja',true],['GO','Gombe'],['IM','Imo'],['JI','Jigawa'],
  ['KD','Kaduna'],['KN','Kano'],['KT','Katsina'],['KE','Kebbi'],['KO','Kogi'],['KW','Kwara'],
  ['LA','Lagos'],['NA','Nasarawa'],['NI','Niger'],['OG','Ogun'],['ON','Ondo'],['OS','Osun'],
  ['OY','Oyo'],['PL','Plateau'],['RI','Rivers'],['SO','Sokoto'],['TA','Taraba'],['YO','Yobe'],['ZA','Zamfara'],
];

async function main() {
  for (const [code, name, isFct] of STATES) {
    await prisma.state.upsert({ where: { code }, update: { name }, create: { code, name, isFct: !!isFct } });
  }

  const polls = [
    {
      slug: 'cost-of-living-2026', question: 'What is the biggest pressure on your household budget right now?',
      description: 'A quick read on what Nigerians say is squeezing them hardest this quarter.',
      category: 'Economy', methodology: 'Voluntary online poll of registered members. One response per account.',
      limitation: 'Self-selected participation, not a representative national survey.',
      options: ['Food prices', 'Transport and fuel', 'Rent', 'School fees', 'Data and electricity'],
    },
    {
      slug: 'power-supply-experience', question: 'How many hours of public power did you get yesterday?',
      description: 'Tracking the everyday experience of electricity across the country.',
      category: 'Infrastructure', methodology: 'Voluntary online poll. One response per account.',
      limitation: 'Self-reported. Not a metered measurement.',
      options: ['None', 'Under 4 hours', '4 to 8 hours', '8 to 16 hours', 'More than 16 hours'],
    },
    {
      slug: 'diaspora-vote-priority', question: 'For Nigerians abroad, what should be the top diaspora priority?',
      description: 'Opinion from the diaspora on what matters most.',
      category: 'Diaspora', methodology: 'Voluntary online poll. One response per account.',
      limitation: 'Diaspora members only in spirit; location is self-declared.',
      options: ['Diaspora voting rights', 'Easier remittances', 'Consular services', 'Investment protection'],
    },
  ];
  for (const p of polls) {
    const closesAt = new Date(Date.now() + 1000 * 60 * 60 * 24 * 21);
    const poll = await prisma.poll.upsert({
      where: { slug: p.slug },
      update: {},
      create: {
        slug: p.slug, question: p.question, description: p.description, category: p.category,
        methodology: p.methodology, limitation: p.limitation, closesAt,
        options: { create: p.options.map((label, i) => ({ label, order: i })) },
      },
    });
    const count = await prisma.pollOption.count({ where: { pollId: poll.id } });
    if (count === 0) {
      await prisma.pollOption.createMany({ data: p.options.map((label, i) => ({ pollId: poll.id, label, order: i })) });
    }
  }

  const challenges = [
    {
      slug: 'lagos-traffic-next-quarter', title: 'Will average Lagos commute time rise next quarter?',
      description: 'Call the direction of average commute times reported by riders in Lagos.',
      category: 'Cities', type: 'BINARY', points: 100,
      rules: 'Resolves using the next published commute index. If no index is published, the challenge is voided.',
      resolveSource: 'Published commute index', options: ['Yes, it rises', 'No, it falls or stays flat'],
    },
    {
      slug: 'npl-title-race', title: 'Which club finishes top of the NPFL table?',
      description: 'Predict the league winner at the end of the season.',
      category: 'Sports', type: 'MULTIPLE_CHOICE', points: 150,
      rules: 'Resolves on the official final league table. Ties resolved by official ranking rules.',
      resolveSource: 'Official league table',
      options: ['Rangers', 'Enyimba', 'Remo Stars', 'Shooting Stars', 'Another club'],
    },
    {
      slug: 'inflation-direction-month', title: 'Where does headline inflation land next month?',
      description: 'Numerical call on the next published headline inflation rate.',
      category: 'Economy', type: 'NUMERICAL', points: 200,
      rules: 'Resolves to the next official headline inflation figure, rounded to one decimal.',
      resolveSource: 'National statistics release', options: [],
    },
  ];
  for (const c of challenges) {
    const closesAt = new Date(Date.now() + 1000 * 60 * 60 * 24 * 14);
    const existing = await prisma.predictionChallenge.findUnique({ where: { slug: c.slug } });
    if (existing) continue;
    await prisma.predictionChallenge.create({
      data: {
        slug: c.slug, title: c.title, description: c.description, category: c.category,
        type: c.type, points: c.points, closesAt, rules: c.rules, resolveSource: c.resolveSource,
        options: c.options.length ? { create: c.options.map((label, i) => ({ label, order: i })) } : undefined,
      },
    });
  }

  const badges = [
    ['first_prediction', 'First Call', '🎯', 'Submitted your first prediction'],
    ['sharp_eye', 'Sharp Eye', '🦅', 'Got five predictions right'],
    ['poll_regular', 'Poll Regular', '🗳️', 'Responded to ten polls'],
  ];
  for (const [key, name, emoji, desc] of badges) {
    await prisma.badge.upsert({ where: { key }, update: { name, emoji, desc }, create: { key, name, emoji, desc } });
  }
  console.log('seed complete');
}
main().finally(() => prisma.$disconnect());
