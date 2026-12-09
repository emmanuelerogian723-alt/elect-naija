import pg from 'pg';
const url = (process.env.DIRECT_URL || process.env.DATABASE_URL || '').split('?')[0];
console.log('PROBE host:', url.split('@')[1]);
for (const ssl of [{ rejectUnauthorized: false }, false]) {
  const c = new pg.Client({ connectionString: url, ssl, connectionTimeoutMillis: 20000 });
  try {
    await c.connect();
    const r = await c.query('select version(), current_database()');
    console.log('PROBE ok ssl=' + JSON.stringify(ssl), r.rows[0].current_database, r.rows[0].version.slice(0, 40));
    await c.query('create schema if not exists naijadecides');
    console.log('PROBE schema ready');
    await c.end(); process.exit(0);
  } catch (e) { console.log('PROBE fail ssl=' + JSON.stringify(ssl), e.code || '', e.message.slice(0, 120)); try { await c.end(); } catch {} }
}
process.exit(0);
