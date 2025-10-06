const TikTokScraper = require('tiktok-scraper');
class TikTokScraperWrapper {
  constructor() {
    this.options = {
      number: 20,
      sessionList: [],
    };
  }

  async searchVideos(keyword, count = 20) {
    try {
      const posts = await TikTokScraper.hashtag(keyword, {
        number: count,
        sessionList: this.options.sessionList,
      });
      return {
        success: true,
        count: posts.collector.length,
        videos: posts.collector.map(this.formatVideo),
      };
    } catch (error) {
      return {
        success: false,
        error: error.message,
      };
    }
  }

  async getUserVideos(username, count = 20) {
    try {
      const posts = await TikTokScraper.user(username, {
        number: count,
        sessionList: this.options.sessionList,
      });
      return {
        success: true,
        count: posts.collector.length,
        videos: posts.collector.map(this.formatVideo),
      };
    } catch (error) {
      return {
        success: false,
        error: error.message,
      };
    }
  }

  async getHashtagVideos(hashtag, count = 20) {
    try {
      const posts = await TikTokScraper.hashtag(hashtag, {
        number: count,
        sessionList: this.options.sessionList,
      });
      return {
        success: true,
        count: posts.collector.length,
        videos: posts.collector.map(this.formatVideo),
      };
    } catch (error) {
      return {
        success: false,
        error: error.message,
      };
    }
  }

  async getMusicVideos(musicId, count = 20) {
    try {
      const posts = await TikTokScraper.music(musicId, {
        number: count,
        sessionList: this.options.sessionList,
      });
      return {
        success: true,
        count: posts.collector.length,
        videos: posts.collector.map(this.formatVideo),
      };
    } catch (error) {
      return {
        success: false,
        error: error.message,
      };
    }
  }

  async getTrendingVideos(count = 20) {
    try {
      const posts = await TikTokScraper.trend('', {
        number: count,
        sessionList: this.options.sessionList,
      });
      return {
        success: true,
        count: posts.collector.length,
        videos: posts.collector.map(this.formatVideo),
      };
    } catch (error) {
      return {
        success: false,
        error: error.message,
      };
    }
  }

  async getVideoMetadata(url) {
    try {
      const videoMeta = await TikTokScraper.getVideoMeta(url);
      return {
        success: true,
        video: this.formatVideo(videoMeta.collector[0]),
      };
    } catch (error) {
      return {
        success: false,
        error: error.message,
      };
    }
  }

  async downloadVideo(url, watermark = false) {
    try {
      const videoMeta = await TikTokScraper.getVideoMeta(url);
      const video = videoMeta.collector[0];
      const downloadUrl = watermark ? video.videoUrl : video.videoUrlNoWaterMark;
      return {
        success: true,
        downloadUrl: downloadUrl,
        metadata: this.formatVideo(video),
      };
    } catch (error) {
      return {
        success: false,
        error: error.message,
      };
    }
  }

  formatVideo(video) {
    return {
      id: video.id,
      text: video.text,
      createTime: video.createTime,
      authorMeta: {
        id: video.authorMeta.id,
        name: video.authorMeta.name,
        nickName: video.authorMeta.nickName,
        verified: video.authorMeta.verified,
        signature: video.authorMeta.signature,
        avatar: video.authorMeta.avatar,
      },
      musicMeta: {
        musicId: video.musicMeta?.musicId,
        musicName: video.musicMeta?.musicName,
        musicAuthor: video.musicMeta?.musicAuthor,
      },
      covers: {
        default: video.covers?.default,
        origin: video.covers?.origin,
        dynamic: video.covers?.dynamic,
      },
      videoUrl: video.videoUrl,
      videoUrlNoWaterMark: video.videoUrlNoWaterMark,
      videoMeta: {
        width: video.videoMeta?.width,
        height: video.videoMeta?.height,
        duration: video.videoMeta?.duration,
      },
      diggCount: video.diggCount,
      shareCount: video.shareCount,
      playCount: video.playCount,
      commentCount: video.commentCount,
      hashtags: video.hashtags,
    };
  }
}

module.exports = new TikTokScraperWrapper();