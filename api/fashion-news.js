
module.exports = async (req, res) => {
  const query = encodeURIComponent(
  '(fashion OR beauty OR skincare OR makeup OR streetwear OR clothing OR runway OR designer OR style) India -site:facebook.com -site:instagram.com'
);

  const url =
    'https://news.google.com/rss/search?q=' +
    query +
    '&hl=en-IN&gl=IN&ceid=IN:en';

  try {
    const response = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; GenZPulse/1.0)'
      },
      signal: AbortSignal.timeout(8000)
    });

    if (!response.ok) {
      return res.status(502).send('News feed unavailable');
    }

    const xml = await response.text();

    res.setHeader(
      'Content-Type',
      'application/rss+xml; charset=utf-8'
    );
    res.setHeader(
      'Cache-Control',
      'public, s-maxage=300, stale-while-revalidate=600'
    );

    return res.status(200).send(xml);
  } catch (error) {
    return res.status(504).send('Could not reach news feed');
  }
};
