const supabase = require('../lib/supabase');

const EMAIL = /^\S+@\S+\.\S+$/;

module.exports = async (req, res) => {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const body = req.body && typeof req.body === 'object' ? req.body : {};
  const name = String(body.name || '').trim();
  const email = String(body.email || '').trim();
  const message = String(body.message || '').trim();

  if (!name || name.length > 100) return res.status(400).json({ error: 'Invalid name' });
  if (!EMAIL.test(email) || email.length > 254) return res.status(400).json({ error: 'Invalid email' });
  if (!message || message.length > 2000) return res.status(400).json({ error: 'Invalid message' });

  const { error } = await supabase.from('messages').insert({ name, email, message });

  if (error) {
    console.error(error);
    return res.status(500).json({ error: 'Could not save message' });
  }
  return res.status(201).json({ ok: true });
};
