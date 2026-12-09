import { pool } from '../config/db.js';
import { validate } from '../utils/validate.js';

export async function createRegistration(input) {
  const { errors, data } = validate(input);
  if (errors.length) {
    const err = new Error(errors.join('. '));
    err.status = 400;
    throw err;
  }
  const { rows } = await pool.query(
    `INSERT INTO registrations (name, course, mobile, alt_mobile, email, college)
     VALUES ($1, $2, $3, $4, $5, $6) RETURNING id, created_at`,
    [data.name, data.course, data.mobile, data.altMobile, data.email, data.college]
  );
  return rows[0];
}
