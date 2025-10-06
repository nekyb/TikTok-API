const axios = require('axios');
const FormData = require('form-data');

class QuaxUploader {
  constructor() {
    this.uploadUrl = 'https://qu.ax/upload.php';
  }

  async uploadFromUrl(videoUrl, filename = 'tiktok_video.mp4') {
    try {
      const videoResponse = await axios.get(videoUrl, {
        responseType: 'arraybuffer',
        timeout: 50000,
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        },
      });

      const videoBuffer = Buffer.from(videoResponse.data);
      const formData = new FormData();
      formData.append('files[]', videoBuffer, {
        filename: filename,
        contentType: 'video/mp4',
      });
      const uploadResponse = await axios.post(this.uploadUrl, formData, {
        headers: {
          ...formData.getHeaders(),
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        },
        timeout: 60000,
      });
      if (uploadResponse.data && uploadResponse.data.files) {
        const uploadedFile = uploadResponse.data.files[0];
        return {
          success: true,
          url: uploadedFile.url,
          filename: uploadedFile.name,
          size: videoBuffer.length,
        };
      }
      return {
        success: false,
        error: 'No se pudo obtener la URL del archivo subido',
      };
    } catch (error) {
      return {
        success: false,
        error: error.message,
        details: error.response?.data || 'Error al subir el video',
      };
    }
  }
  async uploadFromBuffer(buffer, filename = 'tiktok_video.mp4') {
    try {
      const formData = new FormData();
      formData.append('files[]', buffer, {
        filename: filename,
        contentType: 'video/mp4',
      });
      const uploadResponse = await axios.post(this.uploadUrl, formData, {
        headers: {
          ...formData.getHeaders(),
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        },
        timeout: 60000,
      });
      if (uploadResponse.data && uploadResponse.data.files) {
        const uploadedFile = uploadResponse.data.files[0];
        return {
          success: true,
          url: uploadedFile.url,
          filename: uploadedFile.name,
          size: buffer.length,
        };
      }
      return {
        success: false,
        error: 'No se pudo obtener la URL del archivo subido',
      };
    } catch (error) {
      return {
        success: false,
        error: error.message,
        details: error.response?.data || 'Error al subir el video',
      };
    }
  }
}

module.exports = new QuaxUploader();