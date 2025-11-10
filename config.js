// Configuration for static deployment with Railway backend
const CONFIG = {
    // Railway production backend URL
    apiBaseUrl: 'https://rsfm-production.up.railway.app',

    // Set to false to use real API
    useMockData: false,

    // Fallback to mock data if API is unavailable
    fallbackToMock: true,

    // Update interval for real-time data (30 seconds)
    updateInterval: 30000
};
