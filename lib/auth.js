const crypto = require('crypto');

const COOKIE = 'admin_session';
const MAX_AGE = 12 * 60 * 60; // 12 hours

const hash = (v) => crypto.createHash('sha256').update(String(v)).digest();
const safeEqual = (a, b) => crypto.timingSafeEqual(hash(a), hash(b));

// Values are trimmed so a pasted space or newline in Vercel can't break login.
const env = (n) => String(process.env[n] || '').trim();
const REQUIRED = ['ADMIN_USER', 'ADMIN_PASSWORD', 'ADMIN_SESSION_SECRET'];
const missing = () => REQUIRED.filter((n) => !env(n));
const configured = () => missing().length === 0;
const configError = () =>
  'Admin is not configured. Missing in Vercel: ' + missing().join(', ') + '. Add it, then redeploy.';

// Signing key mixes the secret with the password, so changing either signs everyone out.
const sign = (data) =>
  crypto.createHmac('sha256', hash(env('ADMIN_SESSION_SECRET') + '|' + env('ADMIN_PASSWORD'))).update(data).digest('base64url');

function checkLogin(user, pass) {
  const a = safeEqual(String(user).trim(), env('ADMIN_USER'));
  const b = safeEqual(pass, env('ADMIN_PASSWORD'));
  return a && b;
}

function createToken() {
  const payload = Buffer.from(JSON.stringify({ exp: Date.now() + MAX_AGE * 1000 })).toString('base64url');
  return payload + '.' + sign(payload);
}

function readCookie(req, name) {
  const m = (req.headers.cookie || '').split(/;\s*/).find((c) => c.startsWith(name + '='));
  return m ? m.slice(name.length + 1) : '';
}

function isAdmin(req) {
  const [payload, sig] = readCookie(req, COOKIE).split('.');
  if (!payload || !sig || !safeEqual(sign(payload), sig)) return false;
  try {
    return JSON.parse(Buffer.from(payload, 'base64url').toString()).exp > Date.now();
  } catch {
    return false;
  }
}

function setSession(req, res, token, maxAge) {
  const local = /^(localhost|127\.)/.test(req.headers.host || '');
  res.setHeader('Set-Cookie',
    `${COOKIE}=${token}; HttpOnly; SameSite=Strict; Path=/; Max-Age=${maxAge}${local ? '' : '; Secure'}`);
}

// Use at the top of every admin endpoint. Returns true when the request may continue.
function guard(req, res) {
  if (!configured()) { res.status(500).json({ error: configError() }); return false; }
  if (!isAdmin(req)) { res.status(401).json({ error: 'Please sign in' }); return false; }
  if (req.method !== 'GET' && req.headers['x-requested-with'] !== 'admin') {
    res.status(403).json({ error: 'Forbidden' }); return false;
  }
  return true;
}

module.exports = { configured, configError, checkLogin, createToken, isAdmin, setSession, guard, MAX_AGE };
