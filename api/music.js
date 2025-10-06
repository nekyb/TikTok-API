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
    const { musicId, count } = req.query;
    if (!musicId) {
      return res.status(400).json({
        success: false,
        error: 'Falta el parámetro "musicId"',
        usage: '/api/music?musicId=1234567890&count=10',
        hint: 'El musicId lo puedes obtener de la metadata de otros videos',
      });
    }

    const videoCount = parseInt(count) || 20;
    if (videoCount > 50) {
      return res.status(400).json({
        success: false,
        error: 'El máximo de videos es 50',
      });
    }

    const result = await scraper.getMusicVideos(musicId, videoCount);
    if (!result.success) {
      return res.status(500).json({
        success: false,
        error: 'Error al obtener videos con esta música',
        details: result.error,
        hint: 'Verifica que el musicId sea correcto',
      });
    }

    let musicInfo = null;
    if (result.videos.length > 0) {
      const firstVideo = result.videos[0];
      musicInfo = {
        id: firstVideo.musicMeta.musicId,
        name: firstVideo.musicMeta.musicName,
        author: firstVideo.musicMeta.musicAuthor,
      };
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

    let mostViral = null;
    if (result.videos.length > 0) {
      mostViral = result.videos.reduce((prev, current) => {
        const prevEngagement = (prev.playCount || 0) + (prev.diggCount || 0) * 10;
        const currentEngagement = (current.playCount || 0) + (current.diggCount || 0) * 10;
        return currentEngagement > prevEngagement ? current : prev;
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
          totalViews: 0,
        };
      }
      creatorFrequency[username].videoCount++;
      creatorFrequency[username].totalViews += video.playCount || 0;
    });

    const topCreators = Object.values(creatorFrequency)
      .sort((a, b) => b.totalViews - a.totalViews)
      .slice(0, 5);

    const stats = {
      totalVideos: result.count,
      totalViews: totalViews,
      totalLikes: totalLikes,
      totalShares: totalShares,
      totalComments: totalComments,
      avgViews: result.count > 0 ? Math.round(totalViews / result.count) : 0,
      avgLikes: result.count > 0 ? Math.round(totalLikes / result.count) : 0,
      totalEngagement: totalLikes + totalComments + totalShares,
    };

    return res.status(200).json({
      success: true,
      musicId: musicId,
      musicInfo: musicInfo,
      count: result.count,
      stats: stats,
      mostViral: mostViral ? {
        id: mostViral.id,
        views: mostViral.playCount,
        likes: mostViral.diggCount,
        author: mostViral.authorMeta.name,
        text: mostViral.text,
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