const auth = require('../../lib/auth');

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// GET = am I signed in? POST = sign in. DELETE = sign out.
module.exports = async (req, res) => {
  if (!auth.configured()) {
    return res.status(500).json({ error: 'Admin is not configured. Set the environment variables in Vercel.' });
  }
  if (req.method === 'GET') return res.status(200).json({ authenticated: auth.isAdmin(req) });

  if (req.headers['x-requested-with'] !== 'admin') return res.status(403).json({ error: 'Forbidden' });

  if (req.method === 'POST') {
    const { username, password } = req.body && typeof req.body === 'object' ? req.body : {};
    if (!auth.checkLogin(username || '', password || '')) {
      await sleep(800); // slows down password guessing
      return res.status(401).json({ error: 'Wrong user ID or password' });
    }
    auth.setSession(req, res, auth.createToken(), auth.MAX_AGE);
    return res.status(200).json({ ok: true });
  }

  if (req.method === 'DELETE') {
    auth.setSession(req, res, '', 0);
    return res.status(200).json({ ok: true });
  }

  res.setHeader('Allow', 'GET, POST, DELETE');
  return res.status(405).json({ error: 'Method not allowed' });
};
