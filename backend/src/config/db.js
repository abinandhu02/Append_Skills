import 'dotenv/config';
import fs from 'fs';
import pg from 'pg';

export const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.DB_SSL === 'true' ? { rejectUnauthorized: false } : false,
});

export async function initDb() {
  const sql = fs.readFileSync(new URL('../../../database/schema.sql', import.meta.url), 'utf8');
  await pool.query(sql);
}
