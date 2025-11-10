// Static version of Russian Shadow Fleet Mapper

let map;
let vesselsLayer;
let sanctionedVessels = [];
let vesselMarkers = new Map();

// Mock data for demonstration when no backend available
const mockSanctionedVessels = [
    {
        mmsi: '273210440',
        name: 'Angara',
        imo: '9179842',
        isRussian: true,
        position: { lat: 59.33, lng: 18.07, speed: 12.5, course: 180 }
    },
    {
        mmsi: '629009662',
        name: 'Echo (formerly Elbrus)',
        imo: '9276030',
        isRussian: false,
        position: { lat: 55.75, lng: 12.56, speed: 8.2, course: 90 }
    },
    {
        mmsi: '273276930',
        name: 'Almond',
        imo: '9383950',
        isRussian: true,
        position: { lat: 71.64, lng: 23.32, speed: 15.1, course: 270 }
    }
];

// Initialize the application
document.addEventListener('DOMContentLoaded', function () {
    initMap();
    loadInitialData();
});

// Initialize Leaflet map
function initMap() {
    console.log('Initializing map...');
    map = L.map('map').setView([55.0, 15.0], 4);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors',
        maxZoom: 18
    }).addTo(map);

    vesselsLayer = L.layerGroup().addTo(map);
    console.log('Map initialized successfully');
}

// Load initial data
async function loadInitialData() {
    try {
        if (CONFIG.useMockData) {
            // Use mock data for demonstration
            sanctionedVessels = mockSanctionedVessels;
            displayMockVesselsOnMap();
            updateStats();
            updateConnectionStatus(true, 'Demo Mode');
        } else {
            // Try to connect to Railway API
            await loadFromRailwayAPI();
            startRealTimeTracking();
        }
    } catch (error) {
        console.error('Error loading initial data:', error);
        if (CONFIG.fallbackToMock) {
            // Fallback to mock data
            console.log('Falling back to mock data');
            sanctionedVessels = mockSanctionedVessels;
            displayMockVesselsOnMap();
            updateStats();
            updateConnectionStatus(false, 'API Offline - Demo Mode');
        }
    }
}

// Load from Railway API
async function loadFromRailwayAPI() {
    console.log('Connecting to Railway API...');
    const response = await fetch(`${CONFIG.apiBaseUrl}/api/sanctioned-vessels`);
    if (response.ok) {
        const data = await response.json();
        sanctionedVessels = data.vessels || [];
        console.log(`Loaded ${sanctionedVessels.length} sanctioned vessels from Railway API`);
        updateConnectionStatus(true, 'Connected to Railway API');
    } else {
        throw new Error(`Railway API not available: ${response.status}`);
    }
}

// Start real-time vessel tracking
function startRealTimeTracking() {
    // Initial load of live vessel positions
    loadLiveVesselData();

    // Update every 30 seconds
    setInterval(() => {
        loadLiveVesselData();
    }, CONFIG.updateInterval);

    console.log('Started real-time vessel tracking');
}

// Load live vessel data from Railway API
async function loadLiveVesselData() {
    try {
        const response = await fetch(`${CONFIG.apiBaseUrl}/api/sanctioned-vessels/live`);
        if (response.ok) {
            const data = await response.json();
            displayLiveVesselsOnMap(data.vessels);
            updateLiveStats(data);
            updateConnectionStatus(true, 'Live Tracking Active');
            document.getElementById('last-update').textContent = new Date().toLocaleTimeString();
        }
    } catch (error) {
        console.error('Error loading live vessel data:', error);
        updateConnectionStatus(false, 'Connection Error');
    }
}

// Display live vessels on map
function displayLiveVesselsOnMap(vessels) {
    vesselsLayer.clearLayers();
    vesselMarkers.clear();

    let markersAdded = 0;

    vessels.forEach(vessel => {
        if (vessel.position && vessel.position.latitude && vessel.position.longitude) {
            const marker = createLiveVesselMarker(vessel);
            marker.addTo(vesselsLayer);
            vesselMarkers.set(vessel.mmsi, marker);
            markersAdded++;
        }
    });

    console.log(`Displayed ${markersAdded} live sanctioned vessels on map`);
}

// Create live vessel marker
function createLiveVesselMarker(vessel) {
    const isRussian = vessel.isRussian || vessel.mmsi.startsWith('273');
    const markerColor = isRussian ? '#8b0000' : '#e74c3c';

    const marker = L.circleMarker([vessel.position.latitude, vessel.position.longitude], {
        radius: 8,
        fillColor: markerColor,
        color: '#ffffff',
        weight: 2,
        opacity: 1,
        fillOpacity: 0.8
    });

    const popup = createLiveVesselPopup(vessel);
    marker.bindPopup(popup);

    return marker;
}

// Create popup for live vessel
function createLiveVesselPopup(vessel) {
    const sanctionedInfo = sanctionedVessels.find(sv => sv.mmsi === vessel.mmsi);
    const vesselName = sanctionedInfo ? sanctionedInfo.name : 'Unknown Vessel';
    const imo = sanctionedInfo ? sanctionedInfo.imo : 'Not Available';
    const isRussian = vessel.isRussian || vessel.mmsi.startsWith('273');

    const russianBadge = isRussian ?
        '<div style="color: #e74c3c; font-weight: bold; margin-top: 10px;">🇷🇺 RUSSIAN VESSEL</div>' : '';

    const lastSeen = new Date(vessel.lastSeen).toLocaleString();

    return `
        <div class="vessel-popup">
            <h4>🚨 ${vesselName}</h4>
            <div class="info-row">
                <span class="label">MMSI:</span>
                <span>${vessel.mmsi}</span>
            </div>
            <div class="info-row">
                <span class="label">IMO:</span>
                <span>${imo}</span>
            </div>
            <div class="info-row">
                <span class="label">Position:</span>
                <span>${vessel.position.latitude.toFixed(4)}, ${vessel.position.longitude.toFixed(4)}</span>
            </div>
            <div class="info-row">
                <span class="label">Speed:</span>
                <span>${vessel.position.speed.toFixed(1)} knots</span>
            </div>
            <div class="info-row">
                <span class="label">Course:</span>
                <span>${vessel.position.course.toFixed(0)}°</span>
            </div>
            <div class="info-row">
                <span class="label">Last Seen:</span>
                <span>${lastSeen}</span>
            </div>
            <div style="background: #e74c3c; color: white; padding: 8px; border-radius: 4px; margin-top: 10px; text-align: center; font-weight: bold;">
                ⚠️ EU SANCTIONED VESSEL
            </div>
            ${russianBadge}
        </div>
    `;
}

// Update live statistics
function updateLiveStats(data) {
    const liveVessels = data.vessels || [];
    const russianDetected = liveVessels.filter(vessel =>
        vessel.isRussian || vessel.mmsi.startsWith('273')
    ).length;

    document.getElementById('sanctioned-total').textContent = sanctionedVessels.length;
    document.getElementById('russian-detected').textContent = russianDetected;
    document.getElementById('mmsi-available').textContent = liveVessels.length;
}

// Display mock vessels on map
function displayMockVesselsOnMap() {
    vesselsLayer.clearLayers();
    vesselMarkers.clear();

    sanctionedVessels.forEach(vessel => {
        if (vessel.position) {
            const marker = createVesselMarker(vessel);
            marker.addTo(vesselsLayer);
            vesselMarkers.set(vessel.mmsi, marker);
        }
    });

    console.log(`Displayed ${sanctionedVessels.length} mock sanctioned vessels`);
}

// Create vessel marker
function createVesselMarker(vessel) {
    const isRussian = vessel.isRussian || vessel.mmsi.startsWith('273');
    const markerColor = isRussian ? '#8b0000' : '#e74c3c';

    const marker = L.circleMarker([vessel.position.lat, vessel.position.lng], {
        radius: 8,
        fillColor: markerColor,
        color: '#ffffff',
        weight: 2,
        opacity: 1,
        fillOpacity: 0.8
    });

    const popup = createVesselPopup(vessel);
    marker.bindPopup(popup);

    return marker;
}

// Create popup content
function createVesselPopup(vessel) {
    const russianBadge = vessel.isRussian ?
        '<div style="color: #e74c3c; font-weight: bold; margin-top: 10px;">🇷🇺 RUSSIAN VESSEL</div>' : '';

    return `
        <div class="vessel-popup">
            <h4>🚨 ${vessel.name || 'Sanctioned Vessel'}</h4>
            <div class="info-row">
                <span class="label">MMSI:</span>
                <span>${vessel.mmsi}</span>
            </div>
            <div class="info-row">
                <span class="label">IMO:</span>
                <span>${vessel.imo || 'Not Available'}</span>
            </div>
            <div class="info-row">
                <span class="label">Position:</span>
                <span>${vessel.position.lat.toFixed(4)}, ${vessel.position.lng.toFixed(4)}</span>
            </div>
            ${vessel.position.speed ? `
            <div class="info-row">
                <span class="label">Speed:</span>
                <span>${vessel.position.speed.toFixed(1)} knots</span>
            </div>
            ` : ''}
            <div style="background: #e74c3c; color: white; padding: 8px; border-radius: 4px; margin-top: 10px; text-align: center; font-weight: bold;">
                ⚠️ EU SANCTIONED VESSEL
            </div>
            ${russianBadge}
        </div>
    `;
}

// Update statistics
function updateStats() {
    const total = sanctionedVessels.length;
    const russian = sanctionedVessels.filter(v => v.isRussian).length;
    const withMMSI = sanctionedVessels.filter(v => v.mmsi).length;

    document.getElementById('sanctioned-total').textContent = total;
    document.getElementById('russian-detected').textContent = russian;
    document.getElementById('mmsi-available').textContent = withMMSI;
    document.getElementById('last-update').textContent = new Date().toLocaleTimeString();
}

// Update connection status
function updateConnectionStatus(connected, message = '') {
    const statusDot = document.getElementById('status-dot');
    const statusText = document.getElementById('connection-status');

    if (connected) {
        statusDot.classList.add('connected');
        statusText.textContent = message || 'Connected';
    } else {
        statusDot.classList.remove('connected');
        statusText.textContent = message || 'Offline';
    }
}

// Show disclaimer modal
function showDisclaimer() {
    document.getElementById('disclaimer-modal').style.display = 'block';
}

// Download CSV functionality
function downloadCSV() {
    const headers = ['Name', 'MMSI', 'IMO', 'Russian', 'Position'];
    const csvContent = [
        headers.join(','),
        ...sanctionedVessels.map(vessel => [
            `"${vessel.name || ''}"`,
            vessel.mmsi || '',
            vessel.imo || '',
            vessel.isRussian ? 'Yes' : 'No',
            vessel.position ? `"${vessel.position.lat},${vessel.position.lng}"` : ''
        ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', 'sanctioned-vessels-demo.csv');
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}

// Modal close handlers
document.addEventListener('DOMContentLoaded', function () {
    const modal = document.getElementById('disclaimer-modal');
    const closeBtn = document.getElementsByClassName('close')[0];

    if (closeBtn) {
        closeBtn.onclick = function () {
            modal.style.display = 'none';
        }
    }

    window.onclick = function (event) {
        if (event.target === modal) {
            modal.style.display = 'none';
        }
    }
});
