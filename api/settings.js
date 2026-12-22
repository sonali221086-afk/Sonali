const supabase = require('../lib/supabase');

// Public site settings. Currently only the WhatsApp number.
module.exports = async (req, res) => {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { data, error } = await supabase
    .from('settings')
    .select('value')
    .eq('key', 'whatsapp_number')
    .maybeSingle();

  if (error) {
    console.error(error);
    return res.status(500).json({ error: 'Could not load settings' });
  }

  // Digits only, with country code (8 to 15 digits). Anything else hides the button.
  const digits = String(data?.value || '').replace(/\D/g, '');
  const whatsapp = digits.length >= 8 && digits.length <= 15 ? digits : null;

  res.setHeader('Cache-Control', 's-maxage=60, stale-while-revalidate=300');
  return res.status(200).json({ whatsapp });
};
