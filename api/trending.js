const scraper = require('../lib/scraper');

module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Credentials', true);
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS,POST');
  res.setHeader(
    'Access-Control-Allow-Headers',
    'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version'
  );

  if (req.method === 'OPTIONS') {
    res.status(200).end();
    return;
  }

  if (req.method !== 'GET') {
    return res.status(405).json({
      success: false,
      error: 'Método no permitido. Usa GET',
    });
  }

  try {
    const { count } = req.query;
    const videoCount = parseInt(count) || 20;
    if (videoCount > 50) {
      return res.status(400).json({
        success: false,
        error: 'El máximo de videos es 50',
      });
    }

    const result = await scraper.getTrendingVideos(videoCount);

    if (!result.success) {
      return res.status(500).json({
        success: false,
        error: 'Error al obtener videos en tendencia',
        details: result.error,
      });
    }

    let totalViews = 0;
    let totalLikes = 0;
    let totalShares = 0;
    let totalComments = 0;

    result.videos.forEach(video => {
      totalViews += video.playCount || 0;
      totalLikes += video.diggCount || 0;
      totalShares += video.shareCount || 0;
      totalComments += video.commentCount || 0;
    });

    const stats = {
      totalVideos: result.count,
      totalViews: totalViews,
      totalLikes: totalLikes,
      totalShares: totalShares,
      totalComments: totalComments,
      avgViews: result.count > 0 ? Math.round(totalViews / result.count) : 0,
      avgLikes: result.count > 0 ? Math.round(totalLikes / result.count) : 0,
    };

    const hashtagFrequency = {};
    result.videos.forEach(video => {
      if (video.hashtags && Array.isArray(video.hashtags)) {
        video.hashtags.forEach(tag => {
          if (tag.name) {
            hashtagFrequency[tag.name] = (hashtagFrequency[tag.name] || 0) + 1;
          }
        });
      }
    });

    const topHashtags = Object.entries(hashtagFrequency)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([name, count]) => ({ name, count }));

    return res.status(200).json({
      success: true,
      count: result.count,
      stats: stats,
      topHashtags: topHashtags,
      videos: result.videos,
      timestamp: new Date().toISOString(),
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      error: 'Error interno del servidor',
      details: error.message,
    });
  }
};