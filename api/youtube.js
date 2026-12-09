
const ALLOWED_REGIONS = ["IN", "US"];

module.exports = async (req, res) => {
  const geo = String(req.query.geo || "IN").toUpperCase();

  if (!ALLOWED_REGIONS.includes(geo)) {
    return res.status(400).json({ error: "Use IN or US" });
  }

  const key = process.env.YOUTUBE_API_KEY;

  if (!key) {
    return res.status(500).json({
      error: "YOUTUBE_API_KEY is missing from Vercel"
    });
  }

  const params = new URLSearchParams({
    part: "snippet,statistics,contentDetails",
    chart: "mostPopular",
    regionCode: geo,
    maxResults: "12",
    key
  });

  try {
    const response = await fetch(
      `https://www.googleapis.com/youtube/v3/videos?${params}`
    );

    const data = await response.json();

    if (!response.ok) {
      return res.status(response.status).json({
        error: data.error?.message || "YouTube API request failed"
      });
    }

    const videos = (data.items || []).map(video => ({
      id: video.id,
      title: video.snippet.title,
      channel: video.snippet.channelTitle,
      thumbnail: video.snippet.thumbnails.high?.url ||
                 video.snippet.thumbnails.medium?.url,
      publishedAt: video.snippet.publishedAt,
      views: Number(video.statistics.viewCount || 0),
      likes: video.statistics.likeCount == null
        ? null
        : Number(video.statistics.likeCount),
      comments: video.statistics.commentCount == null
        ? null
        : Number(video.statistics.commentCount),
      categoryId: video.snippet.categoryId
    }));

    res.setHeader(
      "Cache-Control",
      "public, s-maxage=300, stale-while-revalidate=600"
    );

    return res.status(200).json({
      source: "YouTube Data API v3",
      region: geo,
      fetchedAt: new Date().toISOString(),
      count: videos.length,
      videos
    });

  } catch (error) {
    return res.status(502).json({
      error: "Could not connect to YouTube",
      details: error.message
    });
  }
};
