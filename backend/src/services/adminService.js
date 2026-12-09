import crypto from 'crypto';
import { pool } from '../config/db.js';
import { signToken } from '../middleware/adminAuth.js';

const fail = (status, message) => Object.assign(new Error(message), { status });
const digest = (s) => crypto.createHash('sha256').update(String(s ?? '')).digest();
const same = (a, b) => crypto.timingSafeEqual(digest(a), digest(b));

export function login(username, password) {
  const { ADMIN_USERNAME = 'admin', ADMIN_PASSWORD, ADMIN_SECRET } = process.env;
  if (!ADMIN_PASSWORD || (ADMIN_SECRET || '').length < 16) {
    throw fail(503, 'Admin is not set up. Add ADMIN_PASSWORD and ADMIN_SECRET to backend/.env and restart.');
  }
  const userOk = same(username, ADMIN_USERNAME);
  const passOk = same(password, ADMIN_PASSWORD);
  if (!userOk || !passOk) throw fail(401, 'Incorrect username or password');
  return signToken(ADMIN_USERNAME);
}

export async function listRegistrations() {
  const { rows } = await pool.query(
    `SELECT id, name, course, mobile, alt_mobile AS "altMobile", email, college,
            contacted, created_at AS "createdAt"
     FROM registrations ORDER BY created_at DESC LIMIT 5000`
  );
  return rows;
}

export async function setContacted(id, contacted) {
  const { rowCount } = await pool.query('UPDATE registrations SET contacted = $2 WHERE id = $1', [id, contacted]);
  if (!rowCount) throw fail(404, 'Registration not found');
}

export async function removeRegistration(id) {
  const { rowCount } = await pool.query('DELETE FROM registrations WHERE id = $1', [id]);
  if (!rowCount) throw fail(404, 'Registration not found');
}
