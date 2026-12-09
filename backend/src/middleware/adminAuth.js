import crypto from 'crypto';

const secret = () => process.env.ADMIN_SECRET || '';
const sign = (body) => crypto.createHmac('sha256', secret()).update(body).digest('base64url');

export function signToken(user, ttlMs = 8 * 60 * 60 * 1000) {
  const body = Buffer.from(JSON.stringify({ u: user, exp: Date.now() + ttlMs })).toString('base64url');
  return `${body}.${sign(body)}`;
}

export function verifyToken(token = '') {
  if (secret().length < 16) return null;
  const [body, sig] = token.split('.');
  if (!body || !sig) return null;
  const a = Buffer.from(sig);
  const b = Buffer.from(sign(body));
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const payload = JSON.parse(Buffer.from(body, 'base64url').toString());
    return payload.exp > Date.now() ? payload : null;
  } catch {
    return null;
  }
}

export function requireAdmin(req, _res, next) {
  const token = (req.headers.authorization || '').replace(/^Bearer /, '');
  if (!verifyToken(token)) {
    return next(Object.assign(new Error('Please sign in again'), { status: 401 }));
  }
  next();
}
