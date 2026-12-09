// Vercel serverless function: GET /api/trends?geo=IN|US
// Fetches the Google Trends "Trending now" RSS feed server-side and returns it unchanged.
const ALLOWED = { IN: true, US: true };

module.exports = async (req, res) => {
  const geo = String((req.query && req.query.geo) || '').toUpperCase();
  if (!ALLOWED[geo]) {
    res.status(400).send('geo must be IN or US');
    return;
  }
  const url = 'https://trends.google.com/trending/rss?geo=' + geo;
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), 8000);
  try {
    const r = await fetch(url, {
      signal: ctl.signal,
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; GenZPulse/1.0)',
        'Accept': 'application/rss+xml, application/xml, text/xml'
      }
    });
    const body = await r.text();
    if (!r.ok) {
      res.status(502).send('Upstream answered HTTP ' + r.status);
      return;
    }
    res.setHeader('Content-Type', 'application/rss+xml; charset=utf-8');
    res.setHeader('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=600');
    res.status(200).send(body);
  } catch (e) {
    res.status(504).send('Could not reach the upstream feed');
  } finally {
    clearTimeout(timer);
  }
};
