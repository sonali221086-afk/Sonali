const supabase = require('../../lib/supabase');
const { guard } = require('../../lib/auth');

function clean(b) {
  const str = (v, max) => String(v || '').trim().slice(0, max);
  const p = {
    name: str(b.name, 100),
    origin: str(b.origin, 100),
    description: str(b.description, 300),
    price: Number(b.price),
    type: b.type,
    active: b.active !== false,
  };
  if (!p.name || !p.origin || !p.description) return null;
  if (!Number.isFinite(p.price) || p.price < 0 || p.price > 100000) return null;
  if (!['filter', 'espresso'].includes(p.type)) return null;
  return p;
}

module.exports = async (req, res) => {
  if (!guard(req, res)) return;
  const body = req.body && typeof req.body === 'object' ? req.body : {};

  if (req.method === 'GET') {
    const { data, error } = await supabase.from('products').select('*').order('id');
    if (error) return res.status(500).json({ error: 'Could not load products' });
    return res.status(200).json(data);
  }

  if (req.method === 'POST' || req.method === 'PUT') {
    const p = clean(body);
    if (!p) return res.status(400).json({ error: 'Check the product fields (name, origin, description, price, type)' });
    let q;
    if (req.method === 'POST') {
      q = supabase.from('products').insert(p).select().single();
    } else {
      const id = Number(body.id);
      if (!Number.isInteger(id)) return res.status(400).json({ error: 'Missing product id' });
      q = supabase.from('products').update(p).eq('id', id).select().single();
    }
    const { data, error } = await q;
    if (error) return res.status(500).json({ error: 'Could not save product' });
    return res.status(req.method === 'POST' ? 201 : 200).json(data);
  }

  if (req.method === 'DELETE') {
    const id = Number(req.query.id);
    if (!Number.isInteger(id)) return res.status(400).json({ error: 'Missing product id' });
    const { error } = await supabase.from('products').delete().eq('id', id);
    if (error) return res.status(500).json({ error: 'Could not delete product' });
    return res.status(200).json({ ok: true });
  }

  res.setHeader('Allow', 'GET, POST, PUT, DELETE');
  return res.status(405).json({ error: 'Method not allowed' });
};
