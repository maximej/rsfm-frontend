# Russian Shadow Fleet Mapper - Frontend

🌍 **Live tracking of sanctioned vessels worldwide** using real-time AIS data.

## 🚀 Live Demo

**GitHub Pages:** [https://maximej.github.io/rsfm-frontend](https://maximej.github.io/rsfm-frontend) *(will be live once deployed)*

## Features

- 🗺️ **Interactive world map** with vessel positions
- 🎯 **Real-time tracking** of 557+ sanctioned vessels
- 📊 **Live statistics** and vessel counts
- 🔄 **Auto-refresh** every 30 seconds
- 📱 **Responsive design** for mobile and desktop
- ⚡ **Static hosting** - works on any web server

## Architecture

- **Frontend:** Static HTML/CSS/JavaScript (GitHub Pages)
- **Backend:** Node.js API on Railway ([rsfm-backend](https://github.com/maximej/rsfm-backend))
- **Data Source:** AIS Stream WebSocket API
- **Map:** Leaflet.js with OpenStreetMap tiles

## API Integration

The frontend consumes data from the Railway-hosted backend:
- **Backend URL:** `https://rsfm-production.up.railway.app`
- **Health Check:** `/health`
- **Vessel Data:** `/api/sanctioned-vessels/live`
- **Statistics:** `/api/stats`

## Local Development

1. **Clone the repository:**
   ```bash
   git clone https://github.com/maximej/rsfm-frontend.git
   cd rsfm-frontend
   ```

2. **Serve locally:**
   ```bash
   # Using Python
   python3 -m http.server 8000
   
   # Using Node.js
   npx http-server
   
   # Or open index.html directly in browser
   ```

3. **Visit:** `http://localhost:8000`

## Configuration

Edit `config.js` to modify settings:

```javascript
const CONFIG = {
    apiBaseUrl: 'https://rsfm-production.up.railway.app',
    useMockData: false,
    fallbackToMock: true,
    updateInterval: 30000
};
```

## GitHub Pages Deployment

This repository is automatically deployed to GitHub Pages when you push to the main branch.

### Manual Setup:
1. Go to repository Settings
2. Navigate to Pages section
3. Select "Deploy from a branch"
4. Choose "main" branch and "/ (root)" folder
5. Save - your site will be live at `https://username.github.io/rsfm-frontend`

## Files

- `index.html` - Main application page
- `app-static.js` - Core application logic
- `config.js` - Configuration settings
- `styles.css` - UI styling
- `DEPLOYMENT.md` - Deployment instructions

## Browser Support

- ✅ Chrome/Edge (recommended)
- ✅ Firefox
- ✅ Safari
- ⚠️ IE11+ (limited support)

## Security & Privacy

- 🔒 **HTTPS-only** communication
- 🚫 **No user tracking** or analytics
- 🔄 **CORS-enabled** API calls
- 📝 **Open source** and transparent

## License

MIT License - Built for monitoring maritime sanctions compliance.

---

**Powered by:** [AIS Stream](https://aisstream.io) • [Railway](https://railway.app) • [GitHub Pages](https://pages.github.com)