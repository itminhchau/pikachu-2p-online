const { test } = require('node:test');
const assert = require('node:assert/strict');
const { randomUUID } = require('node:crypto');
const { PGlite } = require('@electric-sql/pglite');
const { connectDatabase, loadState, saveLock, addVisits } = require('../game-state');

test('pooler keeps certificate validation and Supabase CA even with URL SSL options', async (t) => {
  const previous = process.env.DATABASE_URL;
  t.after(() => {
    if (previous === undefined) delete process.env.DATABASE_URL;
    else process.env.DATABASE_URL = previous;
  });
  process.env.DATABASE_URL = 'postgres://test@aws-0-ap-southeast-1.pooler.supabase.com/postgres?sslmode=require';
  const pool = connectDatabase();
  const client = new pool.Client(pool.options);
  assert.equal(client.ssl.rejectUnauthorized, true);
  const ca = new (require('node:crypto').X509Certificate)(client.ssl.ca.at(-1));
  assert.match(ca.subject, /Supabase Root 2021 CA/);
  assert.ok(ca.ca && ca.verify(ca.publicKey));
  await pool.end();
});

test('restore lock, message and visits after PostgreSQL restart', async () => {
  let pg = new PGlite();
  const db = {
    async query(sql, args) {
      const result = await pg.query(sql, args);
      return { rows: result.rows, rowCount: result.affectedRows };
    },
  };
  try {
    assert.equal((await loadState(db)).locked, true);
    await saveLock(db, false, 'Mở cửa');
    assert.equal((await loadState(db)).locked, false);
    const message = "Bảo trì 'game' 🔒";
    await saveLock(db, true, message);
    const batch = randomUUID();
    await addVisits(db, 2, batch);
    await addVisits(db, 2, batch);
    await addVisits(db, 1, randomUUID());
    const snapshot = await pg.dumpDataDir();
    await pg.close();
    pg = new PGlite({ loadDataDir: snapshot });
    assert.deepEqual(await loadState(db), { locked: true, message, visits: 3 });
    await saveLock(db, false, message);
    assert.deepEqual(await loadState(db), { locked: false, message, visits: 3 });
  } finally {
    await pg.close();
  }
});
