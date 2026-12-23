const supabase = require('../../lib/supabase');
const { guard } = require('../../lib/auth');

const TYPES = { 'image/png': 'png', 'image/jpeg': 'jpg', 'image/webp': 'webp', 'image/svg+xml': 'svg' };

// Logo upload. Body: { type, data } where data is base64. Returns the public URL.
module.exports = async (req, res) => {
  if (!guard(req, res)) return;
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { type, data } = req.body && typeof req.body === 'object' ? req.body : {};
  const ext = TYPES[type];
  if (!ext || typeof data !== 'string') return res.status(400).json({ error: 'Use a PNG, JPG, WebP or SVG image' });

  const buf = Buffer.from(data, 'base64');
  if (!buf.length || buf.length > 1024 * 1024) return res.status(400).json({ error: 'Image must be under 1 MB' });

  const path = `logo-${Date.now()}.${ext}`;
  const { error } = await supabase.storage.from('site').upload(path, buf, { contentType: type, upsert: true });
  if (error) {
    console.error(error);
    return res.status(500).json({ error: 'Upload failed. Did you run supabase/admin.sql?' });
  }
  const { data: pub } = supabase.storage.from('site').getPublicUrl(path);
  return res.status(200).json({ url: pub.publicUrl });
};
