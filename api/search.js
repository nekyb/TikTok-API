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
    const { keyword, count } = req.query;
    if (!keyword) {
      return res.status(400).json({
        success: false,
        error: 'Falta el parámetro "keyword"',
        usage: '/api/search?keyword=dance&count=10',
      });
    }

    const videoCount = parseInt(count) || 20;
    if (videoCount > 50) {
      return res.status(400).json({
        success: false,
        error: 'El máximo de videos es 50',
      });
    }

    const result = await scraper.searchVideos(keyword, videoCount);

    if (!result.success) {
      return res.status(500).json({
        success: false,
        error: 'Error al buscar videos',
        details: result.error,
      });
    }

    return res.status(200).json({
      success: true,
      keyword: keyword,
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