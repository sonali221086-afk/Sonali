const supabase = require('../lib/supabase');
const FIELDS = require('../lib/content');

// Public site content (only the keys listed in lib/content.js) + WhatsApp number.
module.exports = async (req, res) => {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const keys = FIELDS.map((f) => f.key);
  const { data, error } = await supabase.from('settings').select('key, value').in('key', keys);
  if (error) {
    console.error(error);
    return res.status(500).json({ error: 'Could not load settings' });
  }

  const content = {};
  (data || []).forEach((r) => { if (r.value) content[r.key] = r.value; });

  const digits = String(content.whatsapp_number || '').replace(/\D/g, '');
  const whatsapp = digits.length >= 8 && digits.length <= 15 ? digits : null;
  delete content.whatsapp_number;

  res.setHeader('Cache-Control', 'no-store');
  return res.status(200).json({ whatsapp, content });
};
