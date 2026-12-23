const supabase = require('../../lib/supabase');
const { guard } = require('../../lib/auth');
const FIELDS = require('../../lib/content');

module.exports = async (req, res) => {
  if (!guard(req, res)) return;

  if (req.method === 'GET') {
    const { data, error } = await supabase.from('settings').select('key, value');
    if (error) return res.status(500).json({ error: 'Could not load content' });
    const values = {};
    (data || []).forEach((r) => { values[r.key] = r.value; });
    return res.status(200).json({ fields: FIELDS, values });
  }

  if (req.method === 'PUT') {
    const input = req.body && typeof req.body.values === 'object' && req.body.values ? req.body.values : {};
    const rows = [];
    for (const f of FIELDS) {
      if (typeof input[f.key] !== 'string') continue;
      let value = input[f.key].trim().slice(0, f.max);
      if (f.key === 'whatsapp_number') {
        value = value.replace(/\D/g, '');
        if (value && (value.length < 8 || value.length > 15)) {
          return res.status(400).json({ error: 'WhatsApp number must be 8 to 15 digits including the country code' });
        }
      }
      rows.push({ key: f.key, value, updated_at: new Date().toISOString() });
    }
    const { error } = await supabase.from('settings').upsert(rows, { onConflict: 'key' });
    if (error) return res.status(500).json({ error: 'Could not save content' });
    return res.status(200).json({ ok: true });
  }

  res.setHeader('Allow', 'GET, PUT');
  return res.status(405).json({ error: 'Method not allowed' });
};
