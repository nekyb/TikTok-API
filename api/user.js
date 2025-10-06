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
    const { username, count } = req.query;
    if (!username) {
      return res.status(400).json({
        success: false,
        error: 'Falta el parámetro "username"',
        usage: '/api/user?username=charlidamelio&count=10',
      });
    }

    const videoCount = parseInt(count) || 20;
    if (videoCount > 50) {
      return res.status(400).json({
        success: false,
        error: 'El máximo de videos es 50',
      });
    }
    const cleanUsername = username.replace('@', '');
    const result = await scraper.getUserVideos(cleanUsername, videoCount);
    if (!result.success) {
      return res.status(500).json({
        success: false,
        error: 'Error al obtener videos del usuario',
        details: result.error,
        hint: 'Verifica que el username sea correcto',
      });
    }

    let userInfo = null;
    if (result.videos.length > 0) {
      const firstVideo = result.videos[0];
      userInfo = {
        id: firstVideo.authorMeta.id,
        username: firstVideo.authorMeta.name,
        nickname: firstVideo.authorMeta.nickName,
        verified: firstVideo.authorMeta.verified,
        signature: firstVideo.authorMeta.signature,
        avatar: firstVideo.authorMeta.avatar,
      };
    }

    return res.status(200).json({
      success: true,
      username: cleanUsername,
      userInfo: userInfo,
      count: result.count,
      videos: result.videos,
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      error: 'Error interno del servidor',
      details: error.message,
    });
  }
};