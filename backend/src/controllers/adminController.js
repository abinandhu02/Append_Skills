import { login, listRegistrations, setContacted, removeRegistration } from '../services/adminService.js';

const attempts = new Map(); // ip -> { n, reset } : blocks brute-force logins
const MAX = 8;
const WINDOW = 15 * 60 * 1000;

const parseId = (v) => {
  const id = Number(v);
  if (!Number.isInteger(id) || id < 1) throw Object.assign(new Error('Invalid registration id'), { status: 400 });
  return id;
};

export function adminLogin(req, res, next) {
  try {
    const now = Date.now();
    let a = attempts.get(req.ip);
    if (!a || a.reset < now) a = { n: 0, reset: now + WINDOW };
    if (a.n >= MAX) throw Object.assign(new Error('Too many attempts. Try again in a few minutes.'), { status: 429 });
    let token;
    try {
      token = login(req.body?.username, req.body?.password);
    } catch (err) {
      if (err.status === 401) attempts.set(req.ip, { ...a, n: a.n + 1 });
      throw err;
    }
    attempts.delete(req.ip);
    res.json({ success: true, token });
  } catch (err) {
    next(err);
  }
}

export async function list(_req, res, next) {
  try { res.json({ success: true, rows: await listRegistrations() }); } catch (err) { next(err); }
}

export async function update(req, res, next) {
  try {
    await setContacted(parseId(req.params.id), req.body?.contacted === true);
    res.json({ success: true });
  } catch (err) { next(err); }
}

export async function remove(req, res, next) {
  try {
    await removeRegistration(parseId(req.params.id));
    res.json({ success: true });
  } catch (err) { next(err); }
}
