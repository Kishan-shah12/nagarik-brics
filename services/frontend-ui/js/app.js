/*
 * Copyright (c) 2026 Kishan Sah (https://www.linkedin.com/in/kishan-sah-b97a73315/)
 * Licensed under the MIT License. See LICENSE in the project root for details.
 */

/**
 * Civic Connect - Frontend Application Logic
 * Implements interaction between UI, Java Ingestion, and Python AI Core.
 * @module app
 */

import { CONFIG, sanitizeHTML, safeSetText, safeSetHTML } from './security.js';

// ============================================================================
// DOM Elements
// ============================================================================
const form = document.getElementById('feedback-form');
const textInput = document.getElementById('feedback-text');
const latInput = document.getElementById('feedback-lat');
const lngInput = document.getElementById('feedback-lng');
const submitBtn = document.getElementById('submit-feedback-btn');
const statusPanel = document.getElementById('sim-status');
const refreshBtn = document.getElementById('refresh-analysis-btn');

const kpiTotal = document.getElementById('kpi-total');
const kpiCritical = document.getElementById('kpi-critical');
const kpiRecs = document.getElementById('kpi-recs');

const mapContainer = document.getElementById('leaflet-map');
const feedbackTableBody = document.getElementById('feedback-table-body');
const recommendationsTableBody = document.getElementById('recommendations-table-body');

/**
 * Appends a log message safely to the status panel.
 * @param {string} msg Log message string.
 * @param {boolean} isError Is error message.
 */
const logStatus = (msg, isError = false) => {
    const p = document.createElement('div');
    p.style.color = isError ? 'var(--color-critical)' : 'var(--color-low)';
    p.style.fontSize = '0.75rem';
    p.textContent = `[${new Date().toISOString().split('T')[1].slice(0,-1)}] ${msg}`;
    statusPanel.appendChild(p);
    statusPanel.scrollTop = statusPanel.scrollHeight;
};

// ============================================================================
// Java Ingestion - Submit Feedback
// ============================================================================

form.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const text = textInput.value.trim();
    const lat = parseFloat(latInput.value);
    const lng = parseFloat(lngInput.value);
    
    // Grab the active language from the toggles
    const activeLangBtn = document.querySelector('.lang-btn.active');
    const language = activeLangBtn ? activeLangBtn.textContent.toLowerCase() : 'en';
    
    const country = 'IN'; // Hardcoded to India for this demo

    if (text.length < CONFIG.MIN_TEXT_LENGTH || text.length > CONFIG.MAX_TEXT_LENGTH) {
        logStatus(`Text must be between ${CONFIG.MIN_TEXT_LENGTH} and ${CONFIG.MAX_TEXT_LENGTH} chars.`, true);
        return;
    }

    submitBtn.disabled = true;
    logStatus('Submitting feedback...');

    const payload = {
        raw_text: text,
        language: language,
        location_coords: { lat, lng },
        country_code: country,
        source_channel: 'api'
    };

    try {
        const response = await fetch(`${CONFIG.JAVA_API_URL}/submit`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });

        const data = await response.json();
        
        if (response.ok && data.status === 'success') {
            logStatus(`Success: [${sanitizeHTML(data.data.category)}] (Urgency: ${data.data.urgency_score})`);
            // Trigger background analysis refresh slightly after ingestion
            setTimeout(refreshAnalysis, 1000);
        } else {
            logStatus(`API Error: ${JSON.stringify(data)}`, true);
        }
    } catch (err) {
        logStatus(`Network Error: ${err.message}`, true);
    } finally {
        submitBtn.disabled = false;
        textInput.value = '';
    }
});

// ============================================================================
// Leaflet Map Rendering & Accurate Location Picker
// ============================================================================
const INTENSITY_COLORS = {
    critical: '#DC2626',
    high: '#EA580C',
    medium: '#F59E0B',
    low: '#10B981',
    info: '#3B82F6'
};

let leafletMap = null;
let hotspotLayerGroup = null;
let requestLayerGroup = null;
let selectedLocationMarker = null;

const isValidCoord = (lat, lng) =>
    Number.isFinite(lat) && Number.isFinite(lng) &&
    lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180;

/**
 * Separates markers that share identical (or nearly identical) coordinates
 * using a tiny circular offset so every marker stays visible and clickable.
 */
const spreadOverlappingCoords = (items, getCoords) => {
    const buckets = new Map();
    items.forEach((item, idx) => {
        const c = getCoords(item);
        if (!c || !isValidCoord(c.lat, c.lng)) return;
        const key = `${c.lat.toFixed(4)},${c.lng.toFixed(4)}`;
        if (!buckets.has(key)) buckets.set(key, []);
        buckets.get(key).push({ idx, lat: c.lat, lng: c.lng });
    });

    const adjusted = items.map(item => getCoords(item));
    buckets.forEach(group => {
        if (group.length <= 1) return;
        const radiusDeg = 0.008; // ~850m visual separation
        group.forEach((entry, i) => {
            const angle = (2 * Math.PI * i) / group.length;
            adjusted[entry.idx] = {
                lat: entry.lat + radiusDeg * Math.sin(angle),
                lng: entry.lng + radiusDeg * Math.cos(angle),
            };
        });
    });
    return adjusted;
};

const createPinIcon = () => L.divIcon({
    className: 'selected-location-pin',
    html: `<svg aria-hidden="true" viewBox="0 0 32 42" width="28" height="37" fill="none" xmlns="http://www.w3.org/2000/svg">
             <path d="M16 1.5C8 1.5 1.5 7.9 1.5 15.8 1.5 26.5 16 40.5 16 40.5S30.5 26.5 30.5 15.8C30.5 7.9 24 1.5 16 1.5Z" fill="#2563EB" stroke="#FFFFFF" stroke-width="2.5"/>
             <circle cx="16" cy="15.8" r="5.2" fill="#FFFFFF"/>
           </svg>`,
    iconSize: [28, 37],
    iconAnchor: [14, 37],
    popupAnchor: [0, -34]
});

const updateSelectedMarker = (lat, lng, shouldPan = false) => {
    if (!leafletMap || !isValidCoord(lat, lng)) return;
    if (!selectedLocationMarker) {
        selectedLocationMarker = L.marker([lat, lng], {
            icon: createPinIcon(),
            title: 'Selected Feedback Location'
        }).addTo(leafletMap);
    } else {
        selectedLocationMarker.setLatLng([lat, lng]);
    }
    selectedLocationMarker.bindPopup(
        `<div class="hotspot-popup-title">Selected Location</div>
         <div class="hotspot-popup-meta">Lat: ${lat.toFixed(6)}<br>Lng: ${lng.toFixed(6)}</div>`
    );
    if (shouldPan) {
        leafletMap.panTo([lat, lng]);
    }
};

const initLeafletMap = () => {
    if (!mapContainer || typeof L === 'undefined') {
        logStatus('Leaflet library failed to load; map unavailable.', true);
        return;
    }

    const initialLat = parseFloat(latInput.value);
    const initialLng = parseFloat(lngInput.value);
    const startLat = isValidCoord(initialLat, initialLng) ? initialLat : 22.5937;
    const startLng = isValidCoord(initialLat, initialLng) ? initialLng : 78.9629;

    leafletMap = L.map(mapContainer, {
        center: [startLat, startLng],
        zoom: 5,
        zoomControl: true,
        scrollWheelZoom: true
    });

    L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}@2x.png', {
        subdomains: 'abcd',
        maxZoom: 20,
        tileSize: 256,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions" target="_blank" rel="noopener noreferrer">CARTO</a>'
    }).addTo(leafletMap);

    hotspotLayerGroup = L.layerGroup().addTo(leafletMap);
    requestLayerGroup = L.layerGroup().addTo(leafletMap);

    if (isValidCoord(initialLat, initialLng)) {
        updateSelectedMarker(initialLat, initialLng, false);
    }

    // Allow clicking anywhere on the map to set accurate simulator coordinates
    leafletMap.on('click', (e) => {
        const lat = e.latlng.lat;
        const lng = e.latlng.lng;
        latInput.value = lat.toFixed(6);
        lngInput.value = lng.toFixed(6);
        updateSelectedMarker(lat, lng, false);
        if (selectedLocationMarker) {
            selectedLocationMarker.openPopup();
        }
    });

    // Keep marker synced when user edits lat/lng inputs directly
    const syncMarkerFromInputs = () => {
        const lat = parseFloat(latInput.value);
        const lng = parseFloat(lngInput.value);
        if (isValidCoord(lat, lng)) {
            updateSelectedMarker(lat, lng, true);
        }
    };
    latInput.addEventListener('change', syncMarkerFromInputs);
    lngInput.addEventListener('change', syncMarkerFromInputs);

    // Ensure proper rendering after layout settles or window resizes
    window.addEventListener('resize', () => {
        if (leafletMap) leafletMap.invalidateSize();
    });
    setTimeout(() => {
        if (leafletMap) leafletMap.invalidateSize();
    }, 150);
};

const renderHotspots = (hotspots) => {
    let criticalCount = 0;

    if (!leafletMap || !hotspotLayerGroup) {
        hotspots.forEach(hs => {
            if (hs.intensity === 'critical') criticalCount++;
        });
        safeSetText(kpiCritical, criticalCount.toString());
        return;
    }

    hotspotLayerGroup.clearLayers();
    const bounds = [];

    const adjustedCoords = spreadOverlappingCoords(
        hotspots,
        (hs) => hs.center_coords && isValidCoord(hs.center_coords.lat, hs.center_coords.lng)
            ? { lat: hs.center_coords.lat, lng: hs.center_coords.lng }
            : null
    );

    hotspots.forEach((hs, idx) => {
        if (hs.intensity === 'critical') criticalCount++;

        const origCoords = hs.center_coords;
        const displayCoords = adjustedCoords[idx];
        if (!origCoords || !displayCoords || !isValidCoord(origCoords.lat, origCoords.lng)) return;

        const color = INTENSITY_COLORS[hs.intensity] || INTENSITY_COLORS.info;
        const count = Number(hs.feedback_count) || 1;
        const radiusPx = Math.max(9, Math.min(28, 7 + count * 2));
        const radiusKm = Number(hs.radius_km) || 0;

        // Geographic coverage ring anchored at the true cluster center
        if (radiusKm > 0) {
            L.circle([origCoords.lat, origCoords.lng], {
                radius: radiusKm * 1000,
                color: color,
                weight: 1,
                opacity: 0.45,
                fillColor: color,
                fillOpacity: 0.12
            }).addTo(hotspotLayerGroup);
        }

        const marker = L.circleMarker([displayCoords.lat, displayCoords.lng], {
            radius: radiusPx,
            color: '#FFFFFF',
            weight: 2,
            fillColor: color,
            fillOpacity: 0.82
        }).addTo(hotspotLayerGroup);

        const regionName = sanitizeHTML(hs.region_name || 'Unknown Region');
        const category = sanitizeHTML((hs.dominant_category || 'other').replace(/_/g, ' '));
        const intensity = sanitizeHTML(hs.intensity || 'low');
        const urgency = Number.isFinite(hs.avg_urgency_score) ? hs.avg_urgency_score.toFixed(1) : 'N/A';

        marker.bindPopup(
            `<div class="hotspot-popup-title">${regionName}</div>
             <div class="hotspot-popup-meta">
               <strong>Category:</strong> ${category}<br>
               <strong>Citizen Requests:</strong> ${count}<br>
               <strong>Avg Urgency:</strong> ${urgency} / 10<br>
               <strong>Coords:</strong> ${origCoords.lat.toFixed(5)}, ${origCoords.lng.toFixed(5)}
             </div>
             <span class="hotspot-popup-badge" style="background:${color}">${intensity}</span>`
        );

        marker.bindTooltip(`${regionName} — ${category} (${count})`, { direction: 'top' });
        bounds.push([displayCoords.lat, displayCoords.lng]);
    });

    if (bounds.length === 1) {
        leafletMap.setView(bounds[0], 11);
    } else if (bounds.length > 1) {
        leafletMap.fitBounds(bounds, { padding: [36, 36], maxZoom: 12 });
    }

    safeSetText(kpiCritical, criticalCount.toString());
};

const renderIndividualRequests = (items) => {
    if (!leafletMap || !requestLayerGroup) return;
    requestLayerGroup.clearLayers();

    const withCoords = (items || []).filter(item =>
        isValidCoord(Number(item.lat), Number(item.lng))
    );
    if (withCoords.length === 0) return;

    const adjusted = spreadOverlappingCoords(
        withCoords,
        (item) => ({ lat: Number(item.lat), lng: Number(item.lng) })
    );

    const bounds = [];
    withCoords.forEach((item, idx) => {
        const display = adjusted[idx];
        const urgency = Number(item.urgency) || 1;
        const color = urgency >= 8 ? INTENSITY_COLORS.critical
            : urgency >= 6 ? INTENSITY_COLORS.high
            : urgency >= 4 ? INTENSITY_COLORS.medium
            : INTENSITY_COLORS.low;

        const pin = L.circleMarker([display.lat, display.lng], {
            radius: 6,
            color: '#1F2937',
            weight: 1.5,
            fillColor: color,
            fillOpacity: 0.95
        }).addTo(requestLayerGroup);

        const msg = sanitizeHTML(item.message || '');
        const tag = sanitizeHTML((item.tag || 'other').replace(/_/g, ' '));
        const region = sanitizeHTML(item.region_name || 'Unknown');

        pin.bindPopup(
            `<div class="hotspot-popup-title">Citizen Request — ${tag}</div>
             <div class="hotspot-popup-meta">
               ${msg}<br>
               <strong>Region:</strong> ${region}<br>
               <strong>Urgency:</strong> ${urgency} / 10<br>
               <strong>Coords:</strong> ${Number(item.lat).toFixed(5)}, ${Number(item.lng).toFixed(5)}
             </div>`
        );
        bounds.push([display.lat, display.lng]);
    });

    if (bounds.length === 1) {
        leafletMap.setView(bounds[0], 11);
    } else if (bounds.length > 1) {
        leafletMap.fitBounds(bounds, { padding: [36, 36], maxZoom: 12 });
    }
};

// ============================================================================
// Tables rendering
// ============================================================================
const renderRecommendations = (recs) => {
    recommendationsTableBody.innerHTML = '';
    if (!recs || recs.length === 0) {
        recommendationsTableBody.innerHTML = '<tr><td colspan="3" style="text-align:center; color:#999">No projects generated yet.</td></tr>';
        return;
    }

    // Ensure 1 citizen feedback has 1 project recommendation
    const seen = new Set();
    const uniqueRecs = [];
    recs.forEach(rec => {
        const key = (rec.supporting_feedback_ids && rec.supporting_feedback_ids.length > 0)
            ? rec.supporting_feedback_ids[0]
            : (rec.recommendation_id || rec.title);
        if (!seen.has(key)) {
            seen.add(key);
            uniqueRecs.push(rec);
        }
    });

    uniqueRecs.forEach(rec => {
        const title = sanitizeHTML(rec.title);
        const status = sanitizeHTML(rec.status);
        const score = rec.priority_score.toFixed(1);
        
        let statusClass = 'status-planned';
        if (status.toLowerCase().includes('progress')) statusClass = 'status-progress';
        if (status.toLowerCase().includes('complete')) statusClass = 'status-complete';

        const tr = document.createElement('tr');
        
        const tdTitle = document.createElement('td');
        tdTitle.textContent = title;
        
        const tdStatus = document.createElement('td');
        const badge = document.createElement('span');
        badge.className = `status-badge ${statusClass}`;
        badge.textContent = status;
        tdStatus.appendChild(badge);
        
        const tdScore = document.createElement('td');
        tdScore.innerHTML = `<strong>${score}</strong>
            <div class="progress-track"><div class="progress-fill" style="width:${Math.min(100, score)}%"></div></div>`;
            
        tr.appendChild(tdTitle);
        tr.appendChild(tdStatus);
        tr.appendChild(tdScore);
        
        recommendationsTableBody.appendChild(tr);
    });
};

const fetchAndRenderFeedback = async () => {
    try {
        const res = await fetch(`${CONFIG.PYTHON_API_URL}/feedback/recent`);
        const result = await res.json();
        
        if (res.ok && result.data && result.data.length > 0) {
            renderIndividualRequests(result.data);
            feedbackTableBody.innerHTML = result.data.map(item => `
                <tr>
                    <td>${item.source || 'App'}</td>
                    <td>${sanitizeHTML(item.message)}</td>
                    <td><span class="tag">${sanitizeHTML(item.tag)}</span></td>
                    <td><span class="urgency-indicator ${item.urgency >= 7 ? 'high' : (item.urgency >= 4 ? 'medium' : 'low')}">!</span></td>
                </tr>
            `).join('');
        } else {
            renderIndividualRequests([]);
            feedbackTableBody.innerHTML = `<tr><td colspan="4" style="text-align:center; color:#999">No recent feedback</td></tr>`;
        }
    } catch (err) {
        feedbackTableBody.innerHTML = `<tr><td colspan="4" style="text-align:center; color:var(--color-critical)">Failed to load feedback</td></tr>`;
    }
};

// ============================================================================
// Orchestration
// ============================================================================

const refreshAnalysis = async () => {
    const country = 'IN';
    logStatus('Triggering Python AI Hotspot Analysis...');
    refreshBtn.disabled = true;

    try {
        const hsRes = await fetch(`${CONFIG.PYTHON_API_URL}/analyze-hotspots`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ filters: { country_code: country } })
        });
        const hsData = await hsRes.json();

        if (hsRes.ok && hsData.data) {
            safeSetText(kpiTotal, hsData.data.total_feedback_analyzed.toString());
            renderHotspots(hsData.data.hotspots || []);
            logStatus(`Analysis complete: ${hsData.data.hotspots.length} hotspots identified.`);
        } else {
            logStatus(`Hotspot Analysis failed.`, true);
        }

        const recRes = await fetch(`${CONFIG.PYTHON_API_URL}/recommendations?country_code=${country}`);
        const recData = await recRes.json();

        if (recRes.ok && recData.data) {
            const rawRecs = recData.data.recommendations || [];
            // Deduplicate to guarantee 1 citizen feedback has 1 project recommendation
            const seen = new Set();
            const uniqueRecs = [];
            rawRecs.forEach(rec => {
                const key = (rec.supporting_feedback_ids && rec.supporting_feedback_ids.length > 0)
                    ? rec.supporting_feedback_ids[0]
                    : (rec.recommendation_id || rec.title);
                if (!seen.has(key)) {
                    seen.add(key);
                    uniqueRecs.push(rec);
                }
            });

            safeSetText(kpiRecs, uniqueRecs.length.toString());
            renderRecommendations(uniqueRecs);
        } else {
            logStatus(`Recommendations failed.`, true);
        }

        fetchAndRenderFeedback();

    } catch (err) {
        logStatus(`Analysis failed: ${err.message}`, true);
    } finally {
        refreshBtn.disabled = false;
    }
};

refreshBtn.addEventListener('click', refreshAnalysis);

// ============================================================================
// AI Chat Widget
// ============================================================================
const chatWidget = document.getElementById('ai-chat-widget');
const openChatBtn = document.getElementById('open-chat-btn');
const closeChatBtn = document.getElementById('close-chat-btn');
const chatForm = document.getElementById('chat-form');
const chatInput = document.getElementById('chat-input');
const chatMessages = document.getElementById('chat-messages');

openChatBtn.addEventListener('click', () => chatWidget.style.display = 'flex');
closeChatBtn.addEventListener('click', () => chatWidget.style.display = 'none');

const appendChatMessage = (text, sender) => {
    const div = document.createElement('div');
    div.className = `chat-msg ${sender}`;
    div.style.padding = '0.75rem';
    div.style.borderRadius = '8px';
    div.style.background = sender === 'user' ? 'var(--color-brand-light)' : '#f1f1f1';
    div.style.color = sender === 'user' ? 'var(--color-brand-blue)' : '#333';
    div.style.alignSelf = sender === 'user' ? 'flex-end' : 'flex-start';
    div.style.maxWidth = '85%';
    div.textContent = text;
    chatMessages.appendChild(div);
    chatMessages.scrollTop = chatMessages.scrollHeight;
};

chatForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const prompt = chatInput.value.trim();
    if (!prompt) return;

    appendChatMessage(prompt, 'user');
    chatInput.value = '';

    const activeLangBtn = document.querySelector('.lang-btn.active');
    const language = activeLangBtn ? activeLangBtn.textContent.toLowerCase() : 'en';

    try {
        const response = await fetch(`${CONFIG.PYTHON_API_URL}/chat`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ prompt, language })
        });
        
        const data = await response.json();
        
        if (response.ok && data.reply) {
            appendChatMessage(data.reply, 'ai');
        } else {
            appendChatMessage('Server error occurred.', 'error');
        }
    } catch (err) {
        appendChatMessage('Network error. Failed to reach AI endpoint.', 'error');
    }
});

// Initialization
document.addEventListener('DOMContentLoaded', () => {
    initLeafletMap();
    logStatus('Dashboard initialized. System ready.');
    refreshAnalysis();
    
    // Lang toggles logic
    document.querySelectorAll('.lang-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            document.querySelectorAll('.lang-btn').forEach(b => b.classList.remove('active'));
            e.target.classList.add('active');
        });
    });
});


// ============================================================================
// Responsive Navigation & Mobile Drawer
// ============================================================================
const sidebar = document.getElementById('app-sidebar');
const mobileMenuToggle = document.getElementById('mobile-menu-toggle');
const sidebarCloseBtn = document.getElementById('sidebar-close-btn');
const sidebarBackdrop = document.getElementById('sidebar-backdrop');
const dashboardContent = document.querySelector('.dashboard-content');

const openSidebar = () => {
    if (sidebar) sidebar.classList.add('open');
    if (sidebarBackdrop) sidebarBackdrop.classList.add('active');
    document.body.style.overflow = 'hidden';
};

const closeSidebar = () => {
    if (sidebar) sidebar.classList.remove('open');
    if (sidebarBackdrop) sidebarBackdrop.classList.remove('active');
    document.body.style.overflow = '';
};

if (mobileMenuToggle) {
    mobileMenuToggle.addEventListener('click', openSidebar);
}
if (sidebarCloseBtn) {
    sidebarCloseBtn.addEventListener('click', closeSidebar);
}
if (sidebarBackdrop) {
    sidebarBackdrop.addEventListener('click', closeSidebar);
}

const navigateToSection = (targetId) => {
    document.querySelectorAll('.sidebar .nav-item, .mobile-tab-btn').forEach(el => {
        if (el.getAttribute('data-target') === targetId) {
            el.classList.add('active');
        } else {
            el.classList.remove('active');
        }
    });

    if (targetId === 'panel-simulator') {
        const simInput = document.getElementById('feedback-text');
        if (window.innerWidth <= 900) {
            openSidebar();
            if (simInput) {
                setTimeout(() => simInput.focus(), 300);
            }
        } else if (simInput) {
            simInput.focus();
        }
        return;
    }

    closeSidebar();

    const targetElement = document.getElementById(targetId);
    if (targetElement) {
        if (targetId === 'panel-kpis') {
            if (window.innerWidth <= 900) {
                window.scrollTo({ top: 0, behavior: 'smooth' });
            } else if (dashboardContent) {
                dashboardContent.scrollTo({ top: 0, behavior: 'smooth' });
            }
        } else {
            if (window.innerWidth <= 900) {
                const headerOffset = 115;
                const elementPosition = targetElement.getBoundingClientRect().top;
                const offsetPosition = elementPosition + window.pageYOffset - headerOffset;
                window.scrollTo({ top: offsetPosition, behavior: 'smooth' });
            } else if (dashboardContent) {
                targetElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        }
        if (targetId === 'panel-map' && leafletMap) {
            setTimeout(() => leafletMap.invalidateSize(), 300);
        }
    }
};

document.querySelectorAll('.sidebar .nav-item').forEach(item => {
    item.addEventListener('click', (e) => {
        e.preventDefault();
        const target = item.getAttribute('data-target') || 'panel-kpis';
        navigateToSection(target);
    });
});

document.querySelectorAll('.mobile-tab-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
        e.preventDefault();
        const target = btn.getAttribute('data-target') || 'panel-kpis';
        navigateToSection(target);
    });
});

