const BASE = process.env.BASE || 'http://localhost:3000';
let pass = 0, fail = 0;
const jars = {};

function jar(name) { return jars[name] ||= {}; }
function cookieHeader(name) { return Object.entries(jar(name)).map(([k, v]) => `${k}=${v}`).join('; '); }
function absorb(name, res) {
  const raw = res.headers.getSetCookie ? res.headers.getSetCookie() : [];
  for (const c of raw) {
    const [pair] = c.split(';');
    const [k, v] = pair.split('=');
    jar(name)[k] = v;
  }
}
async function call(who, path, method = 'GET', body) {
  const res = await fetch(BASE + path, {
    method,
    headers: { 'content-type': 'application/json', ...(jar(who) ? { cookie: cookieHeader(who) } : {}) },
    body: body ? JSON.stringify(body) : undefined,
    redirect: 'manual',
  });
  absorb(who, res);
  const text = await res.text();
  let data = null; try { data = JSON.parse(text); } catch {}
  return { status: res.status, data };
}
function check(label, cond, detail = '') {
  if (cond) { pass++; console.log(`  PASS  ${label}`); }
  else { fail++; console.log(`  FAIL  ${label} ${detail}`); }
}

const stamp = Date.now().toString().slice(-6);

console.log('\nAUTH');
let r = await call('admin', '/api/auth/register', 'POST', {
  email: 'admin@naijadecides.test', username: 'admin' + stamp, password: 'Passw0rd!23', displayName: 'Admin' });
check('bootstrap admin registers', r.status === 201 || r.status === 409, JSON.stringify(r.data));
if (r.status === 409) await call('admin', '/api/auth/login', 'POST', { email: 'admin@naijadecides.test', password: 'Passw0rd!23' });

r = await call('user', '/api/auth/register', 'POST', {
  email: `user${stamp}@test.ng`, username: 'user' + stamp, password: 'Passw0rd!23', displayName: 'Test User' });
check('member registers', r.status === 201, JSON.stringify(r.data));

r = await call('user', '/api/auth/register', 'POST', {
  email: `user${stamp}@test.ng`, username: 'other' + stamp, password: 'Passw0rd!23' });
check('duplicate email rejected', r.status === 409, String(r.status));

r = await call('anon', '/api/auth/login', 'POST', { email: 'admin@naijadecides.test', password: 'wrong-password' });
check('wrong password rejected', r.status === 401, String(r.status));

r = await call('user', '/api/auth/me');
check('session resolves to the right user', r.data?.user?.username === 'user' + stamp, JSON.stringify(r.data?.user));

console.log('\nPOLLS');
r = await call('anon', '/api/polls');
const poll = r.data.polls.find(p => p.options.length > 1);
check('polls list returns real rows', !!poll, JSON.stringify(r.data).slice(0, 80));

r = await call('anon', `/api/polls/${poll.id}/respond`, 'POST', { optionId: poll.options[0].id });
check('anonymous cannot respond', r.status === 401, String(r.status));

r = await call('user', `/api/polls/${poll.id}/respond`, 'POST', { optionId: poll.options[0].id });
check('member response accepted', r.status === 201, JSON.stringify(r.data));

r = await call('user', `/api/polls/${poll.id}/respond`, 'POST', { optionId: poll.options[1].id });
check('duplicate response blocked', r.status === 409, String(r.status));

r = await call('user', `/api/polls/${poll.id}/respond`, 'POST', { optionId: 'not-a-real-option' });
check('invalid option rejected', r.status === 409 || r.status === 422, String(r.status));

r = await call('anon', `/api/polls/${poll.id}/results`);
check('results count the real response', r.data.total >= 1, JSON.stringify(r.data.total));

console.log('\nPREDICTIONS');
r = await call('anon', '/api/predictions');
const ch = r.data.challenges.find(c => c.type === 'BINARY');
check('challenge list returns real rows', !!ch);

r = await call('anon', `/api/predictions/${ch.id}/submit`, 'POST', { optionId: ch.options[0].id });
check('anonymous cannot predict', r.status === 401, String(r.status));

r = await call('user', `/api/predictions/${ch.id}/submit`, 'POST', { optionId: ch.options[0].id });
check('member prediction accepted', r.status === 201, JSON.stringify(r.data));

r = await call('user', `/api/predictions/${ch.id}/submit`, 'POST', { optionId: ch.options[1].id });
check('duplicate prediction blocked', r.status === 409, String(r.status));

r = await call('user', `/api/predictions/${ch.id}/resolve`, 'POST',
  { correctOptionId: ch.options[0].id, evidenceUrl: 'https://example.com/evidence' });
check('member cannot resolve', r.status === 403, String(r.status));

r = await call('admin', `/api/predictions/${ch.id}/resolve`, 'POST',
  { correctOptionId: ch.options[0].id, evidenceUrl: 'https://example.com/evidence', note: 'Test resolution' });
check('authorised resolver can resolve', r.status === 200 && r.data.resolved === true, JSON.stringify(r.data));

r = await call('admin', `/api/predictions/${ch.id}/resolve`, 'POST',
  { correctOptionId: ch.options[0].id, evidenceUrl: 'https://example.com/evidence' });
check('second resolution rejected', r.status === 409, String(r.status));

r = await call('user', `/api/predictions/${ch.id}/submit`, 'POST', { optionId: ch.options[0].id });
check('closed challenge refuses entries', r.status === 409, String(r.status));

console.log('\nLEADERBOARD');
r = await call('anon', '/api/leaderboards/global');
const me = r.data.rows.find(x => x.username === 'user' + stamp);
check('points awarded to the correct caller', !!me && me.points === ch.points, JSON.stringify(me));

r = await call('anon', '/api/leaderboards/weekly');
check('weekly board reflects the score', (r.data.rows || []).some(x => x.username === 'user' + stamp), JSON.stringify(r.data.rows).slice(0, 80));

console.log('\nSECURITY');
r = await call('anon', '/api/admin/analytics');
check('analytics blocked without a session', r.status === 401, String(r.status));
r = await call('user', '/api/admin/analytics');
check('analytics blocked for ordinary members', r.status === 403, String(r.status));
r = await call('admin', '/api/admin/analytics');
check('analytics opens for an admin', r.status === 200 && typeof r.data.users === 'number', JSON.stringify(r.data).slice(0, 60));

console.log('\nSOCIAL');
r = await call('user', '/api/posts', 'POST', { body: 'Testing the community feed.' });
check('member can post', r.status === 201, JSON.stringify(r.data));
const postId = r.data?.post?.id;
r = await call('user', `/api/posts/${postId}/comments`, 'POST', { body: 'First comment.' });
check('member can comment', r.status === 201, JSON.stringify(r.data));
r = await call('user', `/api/posts/${postId}/reactions`, 'POST', { kind: 'fire' });
check('reaction toggles on', r.status === 200 && r.data.reacted === true);
r = await call('user', `/api/posts/${postId}/reactions`, 'POST', { kind: 'fire' });
check('reaction toggles off', r.status === 200 && r.data.reacted === false);

console.log(`\nRESULT  ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
