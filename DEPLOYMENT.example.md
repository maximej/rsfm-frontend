# Russian Shadow Fleet Mapper - Deployment Guide

## Architecture
- **Frontend**: Static files on shared hosting (FTP upload)
- **Backend**: Railway (free tier) for real-time AIS tracking API

## Deployment Steps

### Part 1: Deploy Backend to Railway

1. **Create Railway Account**
   - Go to https://railway.app
   - Sign up with GitHub account (free)

2. **Deploy Backend**
   ```bash
   cd shadow-fleet-backend
   
   # Initialize git (if not already)
   git init
   git add .
   git commit -m "Initial commit"
   
   # Push to Railway
   railway login
   railway init
   railway up
   ```

3. **Set Environment Variables in Railway**
   - Go to your Railway project dashboard
   - Set environment variables:
     - `AIS_API_KEY`: your_ais_stream_api_key_here
     - `NODE_ENV`: production

4. **Get Railway URL**
   - After deployment, Railway will provide a URL like:
   - `https://shadow-fleet-backend-production.up.railway.app`

### Part 2: Update Frontend Configuration

5. **Update config.js**
   ```javascript
   const CONFIG = {
       apiBaseUrl: 'https://your-railway-url.up.railway.app', // Replace with actual Railway URL
       useMockData: false, // Set to false for live data
       fallbackToMock: true
   };
   ```

### Part 3: Deploy Frontend to Shared Hosting

6. **FTP Upload Files**
   Upload these files to your shared hosting root directory (public_html):
   - `index.html`
   - `styles.css`
   - `app-static.js`
   - `config.js`
   - `eu_sanctioned_vessels.csv` (optional)

7. **File Structure on Shared Hosting**
   ```
   public_html/
   ├── index.html
   ├── styles.css
   ├── app-static.js
   ├── config.js
   └── eu_sanctioned_vessels.csv
   ```

## Features

### Backend (Railway)
- ✅ Real-time AIS Stream connection
- ✅ Global vessel tracking (no regional limits)
- ✅ 557 sanctioned vessels monitoring
- ✅ REST API endpoints
- ✅ Automatic reconnection
- ✅ CORS enabled for static frontend

### Frontend (Shared Hosting)
- ✅ Interactive Leaflet.js map
- ✅ Real-time vessel positions
- ✅ Vessel details in popups
- ✅ Live statistics
- ✅ CSV download functionality
- ✅ Responsive design
- ✅ Fallback to demo mode if API unavailable

## API Endpoints (Railway Backend)

- `GET /api/sanctioned-vessels` - All sanctioned vessels from CSV
- `GET /api/sanctioned-vessels/live` - Currently tracked sanctioned vessels
- `GET /api/vessels` - All tracked vessels
- `GET /api/stats` - Tracking statistics
- `GET /health` - Health check

## Cost

- **Railway Backend**: Free tier (500 hours/month)
- **Shared Hosting**: Your existing hosting plan
- **Total Additional Cost**: $0/month

## Maintenance

The system is fully automated:
- Backend automatically reconnects to AIS Stream
- Frontend updates every 30 seconds
- No manual intervention required

## Testing

1. **Test Backend**: Visit your Railway URL
2. **Test API**: Check `/health` endpoint
3. **Test Frontend**: Upload files and visit your domain
4. **Verify Real-time Data**: Watch vessels appear on map

## Troubleshooting

- **No vessels showing**: Check Railway logs for AIS connection
- **API errors**: Verify Railway URL in config.js
- **CORS errors**: Ensure backend CORS is configured correctly

## Security Notes

- **AIS API Key**: Set as environment variable in Railway dashboard
- **Never commit API keys**: Use environment variables only
- **Repository**: Use sanitized configuration files for public repos
