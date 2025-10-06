# 🎵 TikTok Scraper API

API serverless para scrapear TikTok desplegada en Vercel. Busca videos, descarga contenido, obtén estadísticas y más, todo sin autenticación.

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/nekyb/tiktok-api)

## 🚀 Características

- ✅ **Sin autenticación** - API totalmente pública
- ✅ **CORS configurado** - Úsala desde cualquier frontend
- ✅ **Descarga y hosting** - Videos subidos automáticamente a qu.ax
- ✅ **Estadísticas avanzadas** - Métricas de engagement, top creators, y más
- ✅ **Serverless** - Desplegada en Vercel, escalable infinitamente
- ✅ **Sin rate limits** (por ahora 😎)

## 📚 Endpoints Disponibles

### 🔍 **1. Buscar Videos**
```http
GET /api/search?keyword={palabra}&count={numero}
```

Busca videos por palabra clave o hashtag.

**Parámetros:**
- `keyword` *(requerido)*: Palabra clave o hashtag a buscar
- `count` *(opcional)*: Número de videos (default: 20, máx: 50)

**Ejemplo:**
```bash
curl "https://tiktokscraper.vercel.app/api/search?keyword=dance&count=10"
```

**Respuesta:**
```json
{
  "success": true,
  "keyword": "dance",
  "count": 10,
  "videos": [
    {
      "id": "7123456789",
      "text": "Amazing dance moves! #dance #fyp",
      "authorMeta": {
        "name": "dancer123",
        "nickName": "Pro Dancer",
        "verified": true
      },
      "videoUrl": "https://...",
      "diggCount": 125000,
      "playCount": 2500000
    }
  ]
}
```

---

### 👤 **2. Videos de Usuario**
```http
GET /api/user?username={usuario}&count={numero}
```

Obtén los videos más recientes de cualquier usuario.

**Parámetros:**
- `username` *(requerido)*: Username (con o sin @)
- `count` *(opcional)*: Número de videos (default: 20, máx: 50)

**Ejemplo:**
```bash
curl "https://tiktokscraper.vercel.app/api/user?username=charlidamelio&count=15"
```

**Respuesta:**
```json
{
  "success": true,
  "username": "charlidamelio",
  "userInfo": {
    "id": "12345",
    "username": "charlidamelio",
    "nickname": "charli d'amelio",
    "verified": true,
    "signature": "hi :)",
    "avatar": "https://..."
  },
  "count": 15,
  "videos": [...]
}
```

---

### #️⃣ **3. Videos por Hashtag**
```http
GET /api/hashtag?hashtag={tag}&count={numero}
```

Busca videos que usen un hashtag específico con estadísticas avanzadas.

**Parámetros:**
- `hashtag` *(requerido)*: Hashtag (con o sin #)
- `count` *(opcional)*: Número de videos (default: 20, máx: 50)

**Ejemplo:**
```bash
curl "https://tiktokscraper.vercel.app/api/hashtag?hashtag=fyp&count=20"
```

**Respuesta:**
```json
{
  "success": true,
  "hashtag": "fyp",
  "count": 20,
  "stats": {
    "totalVideos": 20,
    "totalViews": 45000000,
    "totalLikes": 3500000,
    "avgEngagement": 195000
  },
  "mostPopular": {
    "id": "7234567890",
    "views": 8500000,
    "likes": 680000,
    "author": "viralcreator"
  },
  "topCreators": [
    {
      "username": "creator1",
      "nickname": "Creator One",
      "verified": true,
      "videoCount": 3
    }
  ],
  "videos": [...]
}
```

---

### 🎵 **4. Videos por Música**
```http
GET /api/music?musicId={id}&count={numero}
```

Encuentra todos los videos que usan un sonido o música específica.

**Parámetros:**
- `musicId` *(requerido)*: ID de la música (obtén desde metadata de otros videos)
- `count` *(opcional)*: Número de videos (default: 20, máx: 50)

**Ejemplo:**
```bash
curl "https://tiktokscraper.vercel.app/api/music?musicId=7234567890123456&count=10"
```

**Respuesta:**
```json
{
  "success": true,
  "musicId": "7234567890123456",
  "musicInfo": {
    "id": "7234567890123456",
    "name": "Original Sound",
    "author": "Artist Name"
  },
  "mostViral": {
    "id": "98765",
    "views": 2800000,
    "likes": 195000,
    "author": "topuser"
  },
  "topCreators": [...],
  "videos": [...]
}
```

---

### 🔥 **5. Videos en Tendencia**
```http
GET /api/trending?count={numero}
```

Obtén los videos más populares del momento con análisis completo.

**Parámetros:**
- `count` *(opcional)*: Número de videos (default: 20, máx: 50)

**Ejemplo:**
```bash
curl "https://tiktokscraper.vercel.app/api/trending?count=25"
```

**Respuesta:**
```json
{
  "success": true,
  "count": 25,
  "stats": {
    "totalViews": 125000000,
    "totalLikes": 9500000,
    "avgViews": 5000000,
    "avgLikes": 380000
  },
  "topHashtags": [
    { "name": "fyp", "count": 22 },
    { "name": "viral", "count": 18 },
    { "name": "foryou", "count": 15 }
  ],
  "videos": [...],
  "timestamp": "2025-10-06T12:34:56.789Z"
}
```

---

### 📥 **6. Descargar Video**
```http
GET /api/download?url={url}&watermark={bool}&upload={bool}
```

Descarga cualquier video de TikTok y súbelo automáticamente a qu.ax.

**Parámetros:**
- `url` *(requerido)*: URL completa del video de TikTok
- `watermark` *(opcional)*: `true` para incluir marca de agua (default: `false`)
- `upload` *(opcional)*: `true` para subir a qu.ax (default: `true`)

**Ejemplos:**
```bash
# Descargar sin marca de agua y subir a qu.ax
curl "https://tiktokscraper.vercel.app/api/download?url=https://tiktok.com/@user/video/123456"

# Solo obtener URL directa sin subir
curl "https://tiktokscraper.vercel.app/api/download?url=https://tiktok.com/@user/video/123456&upload=false"

# Con marca de agua
curl "https://tiktokscraper.vercel.app/api/download?url=https://tiktok.com/@user/video/123456&watermark=true"
```

**Respuesta (con upload=true):**
```json
{
  "success": true,
  "video": {
    "quaxUrl": "https://qu.ax/AbCdE.mp4",
    "directUrl": "https://v16-webapp.tiktok.com/...",
    "filename": "tiktok_7123456789.mp4",
    "size": 5242880,
    "metadata": {
      "id": "7123456789",
      "text": "Check this out!",
      "authorMeta": {...},
      "diggCount": 50000,
      "playCount": 1200000
    }
  },
  "uploaded": true
}
```

---

## 🛠️ Instalación y Despliegue

### Deploy en Vercel (Recomendado)

1. **Clona el repositorio:**
```bash
git clone https://github.com/nekyb/tiktok-api.git
cd tiktok-api
```

2. **Instala dependencias:**
```bash
npm install
```

3. **Prueba localmente:**
```bash
npm run dev
```

4. **Despliega a Vercel:**
```bash
npm run deploy
```

O simplemente haz clic aquí: [![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone)

---

## 📦 Estructura del Proyecto

```
tiktok-api/
├── api/
│   ├── search.js       # Búsqueda de videos
│   ├── user.js         # Videos de usuario
│   ├── hashtag.js      # Videos por hashtag
│   ├── music.js        # Videos por música
│   ├── trending.js     # Videos trending
│   └── download.js     # Descargar videos
├── lib/
│   ├── scraper.js      # Wrapper de tiktok-scraper
│   └── upload.js       # Subida a qu.ax
├── package.json
├── vercel.json         # Configuración CORS
└── README.md
```

---

## 🎯 Ejemplos de Uso

### JavaScript/Fetch
```javascript
// Buscar videos
const response = await fetch('https://tiktokscraper.vercel.app/api/search?keyword=dance&count=10');
const data = await response.json();
console.log(data.videos);

// Descargar video
const download = await fetch('https://tiktokscraper.vercel.app/api/download?url=https://tiktok.com/@user/video/123');
const videoData = await download.json();
console.log(videoData.video.quaxUrl); // Link directo al video
```

### Python/Requests
```python
import requests

# Obtener trending
response = requests.get('https://tiktokscraper.vercel.app/api/trending?count=20')
data = response.json()

for video in data['videos']:
    print(f"{video['authorMeta']['name']}: {video['playCount']} views")
```

### cURL
```bash
# Buscar por usuario
curl -X GET "https://tiktokscraper.vercel.app/api/user?username=khaby.lame&count=5" | jq

# Descargar video
curl -X GET "https://tu-api.vercel.app/api/download?url=https://tiktok.com/@user/video/123" | jq '.video.quaxUrl'
```

---

## ⚠️ Limitaciones

- Máximo 50 videos por request
- Videos subidos a qu.ax son temporales (se eliminan después de cierto tiempo)
- Algunos videos privados o con restricciones regionales pueden no estar disponibles
- La API depende de `tiktok-scraper` que puede dejar de funcionar si TikTok cambia su estructura

---

## 🤝 Contribuir

¡Contribuciones son bienvenidas! Si encuentras un bug o quieres agregar una feature:

1. Fork el proyecto
2. Crea tu branch (`git checkout -b feature/amazing`)
3. Commit tus cambios (`git commit -m 'Add amazing feature'`)
4. Push al branch (`git push origin feature/amazing`)
5. Abre un Pull Request

---

## 📄 Licencia

MIT License - siéntete libre de usar este proyecto como quieras.

---

## 🌟 Créditos

- **tiktok-scraper** - Librería principal para scraping
- **qu.ax** - Hosting temporal de videos
- **Vercel** - Hosting serverless

---

## 💡 Tips

- Usa `count=10` para requests más rápidos
- El parámetro `upload=false` en `/api/download` es útil si solo necesitas la URL directa
- Los `musicId` los puedes obtener de la metadata de cualquier video
- Combina endpoints para análisis avanzados (ejemplo: trending + download)

---

<div align="center">

**⭐ Si te sirvió, deja una estrella en el repo! ⭐**

Hecho con ❤️ y ☕

</div>
