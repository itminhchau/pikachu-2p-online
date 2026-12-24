const { Pool } = require('pg');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const { rootCertificates } = require('node:tls');

const defaultMessage = '🔒 Trò chơi hiện đang tạm khóa bởi quản trị viên. Vui lòng quay lại sau!';

function connectDatabase() {
  const connectionString = process.env.DATABASE_URL?.trim();
  if (!connectionString) {
    if (process.env.RENDER) throw new Error('DATABASE_URL is required on Render');
    return null;
  }
  const url = new URL(connectionString);
  if (!['postgres:', 'postgresql:'].includes(url.protocol)) throw new Error('Invalid database protocol');
  // pg's URL parser can replace the entire ssl object, including the trusted CA.
  for (const key of ['ssl', 'sslmode', 'sslrootcert', 'sslcert', 'sslkey']) url.searchParams.delete(key);
  const ssl = { rejectUnauthorized: true };
  if (/\.(supabase\.co|supabase\.com)$/i.test(url.hostname)) {
    // https://supabase-downloads.s3-ap-southeast-1.amazonaws.com/prod/ssl/prod-ca-2021.crt
    ssl.ca = [...rootCertificates, readFileSync(join(__dirname, 'supabase-ca.crt'), 'utf8')];
  }
  const pool = new Pool({
    connectionString: url.toString(),
    ssl,
    max: 1,
    connectionTimeoutMillis: 8000,
    query_timeout: 12000,
    idleTimeoutMillis: 30000,
  });
  pool.on('error', () => console.warn('Idle database connection lost'));
  return pool;
}

async function loadState(db) {
  if (!db) return { locked: false, message: defaultMessage, visits: 0 };
  // Keep administrative data outside the schema exposed by the Supabase Data API.
  await db.query('CREATE SCHEMA IF NOT EXISTS pikachu_private');
  await db.query(`CREATE TABLE IF NOT EXISTS pikachu_private.game_state (
    singleton boolean PRIMARY KEY DEFAULT true CHECK (singleton),
    locked boolean NOT NULL DEFAULT true,
    message text NOT NULL,
    visits bigint NOT NULL DEFAULT 0,
    last_batch uuid
  )`);
  await db.query(`INSERT INTO pikachu_private.game_state (message) VALUES ($1)
    ON CONFLICT (singleton) DO NOTHING`, [defaultMessage]);
  const { rows: [state] } = await db.query(
    'SELECT locked, message, visits FROM pikachu_private.game_state WHERE singleton'
  );
  return { ...state, visits: Number(state.visits) };
}

async function saveLock(db, locked, message) {
  if (!db) return;
  const result = await db.query(
    'UPDATE pikachu_private.game_state SET locked = $1, message = $2 WHERE singleton',
    [locked, message]
  );
  if (result.rowCount !== 1) throw new Error('Missing game state');
}

// A single writer retries the same batch ID if the database reply was lost.
async function addVisits(db, count, batch) {
  const result = await db.query(`UPDATE pikachu_private.game_state
    SET visits = visits + CASE WHEN last_batch = $2 THEN 0 ELSE $1::bigint END,
        last_batch = $2
    WHERE singleton`, [count, batch]);
  if (result.rowCount !== 1) throw new Error('Missing game state');
}

module.exports = { connectDatabase, loadState, saveLock, addVisits };
