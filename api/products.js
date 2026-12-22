const supabase = require('../lib/supabase');

module.exports = async (req, res) => {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { data, error } = await supabase
    .from('products')
    .select('id, name, origin, description, price, type')
    .eq('active', true)
    .order('id');

  if (error) {
    console.error(error);
    return res.status(500).json({ error: 'Could not load products' });
  }

  res.setHeader('Cache-Control', 's-maxage=60, stale-while-revalidate=300');
  return res.status(200).json(data);
};
