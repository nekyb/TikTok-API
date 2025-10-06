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
    const { hashtag, count } = req.query;
    if (!hashtag) {
      return res.status(400).json({
        success: false,
        error: 'Falta el parámetro "hashtag"',
        usage: '/api/hashtag?hashtag=fyp&count=10',
      });
    }

    const videoCount = parseInt(count) || 20;
    if (videoCount > 50) {
      return res.status(400).json({
        success: false,
        error: 'El máximo de videos es 50',
      });
    }

    const cleanHashtag = hashtag.replace('#', '');
    const result = await scraper.getHashtagVideos(cleanHashtag, videoCount);
    if (!result.success) {
      return res.status(500).json({
        success: false,
        error: 'Error al obtener videos del hashtag',
        details: result.error,
        hint: 'Verifica que el hashtag sea correcto',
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

    let mostPopular = null;
    if (result.videos.length > 0) {
      mostPopular = result.videos.reduce((prev, current) => {
        return (current.playCount > prev.playCount) ? current : prev;
      });
    }

    const creatorFrequency = {};
    result.videos.forEach(video => {
      const username = video.authorMeta.name;
      if (!creatorFrequency[username]) {
        creatorFrequency[username] = {
          username: username,
          nickname: video.authorMeta.nickName,
          verified: video.authorMeta.verified,
          avatar: video.authorMeta.avatar,
          videoCount: 0,
        };
      }
      creatorFrequency[username].videoCount++;
    });

    const topCreators = Object.values(creatorFrequency)
      .sort((a, b) => b.videoCount - a.videoCount)
      .slice(0, 5);

    const stats = {
      totalVideos: result.count,
      totalViews: totalViews,
      totalLikes: totalLikes,
      totalShares: totalShares,
      totalComments: totalComments,
      avgViews: result.count > 0 ? Math.round(totalViews / result.count) : 0,
      avgLikes: result.count > 0 ? Math.round(totalLikes / result.count) : 0,
      avgEngagement: result.count > 0 ? Math.round((totalLikes + totalComments + totalShares) / result.count) : 0,
    };

    return res.status(200).json({
      success: true,
      hashtag: cleanHashtag,
      count: result.count,
      stats: stats,
      mostPopular: mostPopular ? {
        id: mostPopular.id,
        views: mostPopular.playCount,
        likes: mostPopular.diggCount,
        author: mostPopular.authorMeta.name,
      } : null,
      topCreators: topCreators,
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