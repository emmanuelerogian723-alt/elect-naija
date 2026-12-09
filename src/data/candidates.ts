// Source of truth: INEC final list of presidential candidates (19 tickets),
// January 2027 elections, as compiled by Nigeria Open Data from inecnigeria.org.
// A photo is shown only where a licence-clear portrait exists. Everyone else gets a
// neutral initials tile. A face is never shown for a person we have not verified.
export type Candidate = {
  n: number; slug: string; name: string; short: string;
  party: string; partyFull: string; runningMate: string; runningMatePhoto?: string;
  age: number | null; photo: string | null; colour: string;
  credit?: string; tier: 'front' | 'field'; withheld?: boolean;
};

export const CANDIDATES: Candidate[] = [
  { n: 1,  slug: 'tinubu',    name: 'Bola Ahmed Tinubu',        short: 'Tinubu',    party: 'APC', partyFull: 'All Progressives Congress',     runningMate: 'Kashim Shettima',        runningMatePhoto: '/candidates/shettima.jpg',  age: 75, photo: '/candidates/tinubu.jpg',    colour: '#047857', credit: 'Nosa Asemota, CC BY-SA 4.0, Wikimedia Commons', tier: 'front' },
  { n: 2,  slug: 'atiku',     name: 'Atiku Abubakar',           short: 'Atiku',     party: 'ADC', partyFull: 'African Democratic Congress',   runningMate: 'Rotimi Amaechi',         runningMatePhoto: '/candidates/amaechi.jpg',   age: 81, photo: '/candidates/atiku.jpg',     colour: '#0e7490', credit: 'CC0, Wikimedia Commons', tier: 'front' },
  { n: 3,  slug: 'obi',       name: 'Peter Gregory Obi',        short: 'Obi',       party: 'NDC', partyFull: 'Nigerian Democratic Congress',  runningMate: 'Rabiu Musa Kwankwaso',   runningMatePhoto: '/candidates/kwankwaso.jpg', age: 66, photo: '/candidates/obi.jpg',       colour: '#4338ca', credit: 'CC0, Wikimedia Commons', tier: 'front' },
  { n: 4,  slug: 'onor',      name: 'Sandy Ojang Onor',         short: 'Onor',      party: 'PDP', partyFull: 'Peoples Democratic Party',      runningMate: 'Umaru Babangida',        age: 61, photo: '/candidates/onor.jpg',      colour: '#dc2626', credit: 'Official Nigerian Senate portrait', tier: 'front' },
  { n: 5,  slug: 'makinde',   name: 'Oluseyi Abiodun Makinde',  short: 'Makinde',   party: 'APM', partyFull: 'Allied Peoples Movement',       runningMate: 'Musa Lawal Daura',       age: 60, photo: '/candidates/makinde.jpg',   colour: '#c2410c', credit: 'Oduola Matthew, CC BY-SA 4.0, Wikimedia Commons', tier: 'field' },
  { n: 6,  slug: 'sowore',    name: 'Omoyele Sowore',           short: 'Sowore',    party: 'AAC', partyFull: 'African Action Congress',       runningMate: 'Haruna Garba Magashi',   age: 56, photo: '/candidates/sowore.jpg',    colour: '#b91c1c', credit: 'Mohamed Nanabhay, CC BY 2.0, Wikimedia Commons', tier: 'field' },
  { n: 7,  slug: 'duke',      name: 'Donald Duke',              short: 'Duke',      party: 'PRP', partyFull: 'Peoples Redemption Party',      runningMate: 'Mohammed Sule',          age: 66, photo: '/candidates/duke.jpg',      colour: '#0369a1', credit: 'Press photo (Daily Post)', tier: 'field' },
  { n: 8,  slug: 'adebayo',   name: 'Adewole Ebenezer Adebayo', short: 'Adebayo',   party: 'SDP', partyFull: 'Social Democratic Party',       runningMate: 'Usman Muhammed Bugaje',  age: 55, photo: '/candidates/adebayo.jpg',   colour: '#ca8a04', credit: 'CC0, Wikimedia Commons', tier: 'field' },
  { n: 9,  slug: 'abbas-bin', name: 'Abbas-Bin Aliyu',          short: 'Abbas-Bin', party: 'ADP', partyFull: 'Action Democratic Party',       runningMate: 'Ike Chinazam',           age: 44, photo: '/candidates/abbas-bin.jpg', colour: '#7c3aed', credit: 'Ultimatemastery, CC BY-SA 4.0, Wikimedia Commons (cropped)', tier: 'field' },
  { n: 10, slug: 'agada',     name: 'Peter Ada Agada',          short: 'Agada',     party: 'YPP', partyFull: 'Young Progressives Party',      runningMate: 'Patience Ndidi Key',     age: 54, photo: null, colour: '#0891b2', tier: 'field' },
  { n: 11, slug: 'nwanyanwu', name: 'Daniel Daberechukwu Nwanyanwu', short: 'Nwanyanwu', party: 'ZLP', partyFull: 'Zenith Labour Party',    runningMate: 'Khalid Hassan',          age: 66, photo: null, colour: '#16a34a', tier: 'field' },
  { n: 12, slug: 'okereke-s', name: 'Sunday Chibuzo Okereke',   short: 'S. Okereke',party: 'LP',  partyFull: 'Labour Party',                  runningMate: 'Hajja Bintu Konto',      age: 43, photo: null, colour: '#b91c1c', tier: 'field' },
  { n: 13, slug: 'okereke-e', name: 'Nkem Esther Okereke',      short: 'E. Okereke',party: 'NRM', partyFull: 'National Rescue Movement',      runningMate: 'Sulaiman Nasir Muhammed',age: 43, photo: null, colour: '#9333ea', tier: 'field' },
  { n: 14, slug: 'okwori',    name: 'Ada Elizabeth Okwori',     short: 'Okwori',    party: 'NDP', partyFull: 'National Democratic Party',     runningMate: 'Uchenna Anthony Chukwuemeka', age: 48, photo: null, colour: '#0f766e', tier: 'field' },
  { n: 15, slug: 'adebisi',   name: 'Moses Olusoji Adebisi',    short: 'Adebisi',   party: 'DLA', partyFull: 'Democratic Labour Alliance',    runningMate: 'Nafisat Usaku Abubakar', age: 35, photo: null, colour: '#be185d', tier: 'field' },
  { n: 16, slug: 'omo-aje',   name: 'Rufai Adekunle Omo-Aje',   short: 'Omo-Aje',   party: 'AA',  partyFull: 'Action Alliance',               runningMate: 'Shehu Hussaini',         age: 71, photo: null, colour: '#1d4ed8', tier: 'field' },
  { n: 17, slug: 'adenuga',   name: 'Sunday Adenuga',           short: 'Adenuga',   party: 'BP',  partyFull: 'Boot Party',                    runningMate: 'Mustapha Usman Turaki',  age: 52, photo: null, colour: '#a16207', tier: 'field' },
  { n: 18, slug: 'kabiru',    name: 'Yusuf Kabiru',             short: 'Kabiru',    party: 'APP', partyFull: 'Action Peoples Party',          runningMate: 'Peace Egobia Ofordile',  age: 54, photo: null, colour: '#15803d', tier: 'field' },
  { n: 19, slug: 'accord',    name: 'Accord Party ticket',      short: 'Accord',    party: 'A',   partyFull: 'Accord',                        runningMate: 'Withheld',               age: null, photo: null, colour: '#475569', tier: 'field', withheld: true },
];

export const FRONT = CANDIDATES.filter((c) => c.tier === 'front');
export function initials(name: string) {
  return name.split(/\s+/).filter(Boolean).slice(0, 2).map((p) => p[0]).join('').toUpperCase();
}
export const SOURCE = {
  label: 'INEC final list of presidential candidates, January 2027 (19 tickets)',
  url: 'https://www.nigeriaopendata.com/elections/candidates',
  asOf: '2026-10-31',
  note: 'The Accord ticket is shown with names withheld under a court order. NNPP has no presidential candidate on the final list.',
};
