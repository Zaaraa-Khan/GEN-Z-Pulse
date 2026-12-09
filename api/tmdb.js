
module.exports = async function handler(req, res) {
  const token = process.env.TMDB_READ_ACCESS_TOKEN;

  if (!token) {
    return res.status(500).json({
      error: 'TMDB token is not configured.'
    });
  }

  try {
    const response = await fetch(
      'https://api.themoviedb.org/3/trending/all/day?language=en-US',
      {
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: 'application/json'
        }
      }
    );

    if (!response.ok) {
      const details = await response.text();
      return res.status(response.status).json({
        error: 'TMDB request failed.',
        details
      });
    }

    const data = await response.json();

    const results = (data.results || []).map(item => ({
      id: item.id,
      title: item.title || item.name || 'Untitled',
      mediaType: item.media_type,
      poster: item.poster_path
        ? `https://image.tmdb.org/t/p/w500${item.poster_path}`
        : null,
      rating: item.vote_average,
      releaseDate: item.release_date || item.first_air_date || '',
      overview: item.overview || ''
    }));

    return res.status(200).json({
      source: 'TMDB',
      results
    });

  } catch (error) {
    return res.status(500).json({
      error: 'Unable to fetch TMDB data.',
      details: error.message
    });
  }
};
