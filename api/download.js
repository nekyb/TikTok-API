const scraper = require('../lib/scraper');
const uploader = require('../lib/upload');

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
    const { url, watermark, upload } = req.query;
    if (!url) {
      return res.status(400).json({
        success: false,
        error: 'Falta el parámetro "url"',
        usage: '/api/download?url=https://tiktok.com/@user/video/123&watermark=false&upload=true',
      });
    }

    if (!url.includes('tiktok.com')) {
      return res.status(400).json({
        success: false,
        error: 'La URL debe ser de TikTok',
      });
    }

    const withWatermark = watermark === 'true';
    const shouldUpload = upload !== 'false'; 
    const videoData = await scraper.downloadVideo(url, withWatermark);
    if (!videoData.success) {
      return res.status(500).json({
        success: false,
        error: 'Error al obtener el video',
        details: videoData.error,
      });
    }

    if (!shouldUpload) {
      return res.status(200).json({
        success: true,
        video: {
          directUrl: videoData.downloadUrl,
          metadata: videoData.metadata,
        },
        uploaded: false,
      });
    }

    const uploadResult = await uploader.uploadFromUrl(
      videoData.downloadUrl,
      `tiktok_${videoData.metadata.id}.mp4`
    );

    if (!uploadResult.success) {
      return res.status(500).json({
        success: false,
        error: 'Error al subir el video a qu.ax',
        details: uploadResult.error,
        fallback: {
          directUrl: videoData.downloadUrl,
          message: 'Puedes usar la URL directa de TikTok',
        },
      });
    }

    return res.status(200).json({
      success: true,
      video: {
        quaxUrl: uploadResult.url,
        directUrl: videoData.downloadUrl,
        filename: uploadResult.filename,
        size: uploadResult.size,
        metadata: videoData.metadata,
      },
      uploaded: true,
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      error: 'Error interno del servidor',
      details: error.message,
    });
  }
};