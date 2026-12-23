const supabase = require('../../lib/supabase');
const { guard } = require('../../lib/auth');

module.exports = async (req, res) => {
  if (!guard(req, res)) return;

  if (req.method === 'GET') {
    const { data, error } = await supabase
      .from('messages').select('*').order('created_at', { ascending: false }).limit(200);
    if (error) return res.status(500).json({ error: 'Could not load messages' });
    return res.status(200).json(data);
  }

  if (req.method === 'DELETE') {
    const id = Number(req.query.id);
    if (!Number.isInteger(id)) return res.status(400).json({ error: 'Missing message id' });
    const { error } = await supabase.from('messages').delete().eq('id', id);
    if (error) return res.status(500).json({ error: 'Could not delete message' });
    return res.status(200).json({ ok: true });
  }

  res.setHeader('Allow', 'GET, DELETE');
  return res.status(405).json({ error: 'Method not allowed' });
};
