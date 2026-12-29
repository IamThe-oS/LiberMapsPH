const env = require('../config/env');

// Fallback center near Metro Manila if geocoding returns no match or is offline.
const DEFAULT_PH_COORDS = [120.9842, 14.5995]; // [lng, lat]

/**
 * Geocode a Philippine address using OpenStreetMap Nominatim (free, no API key).
 * Returns a GeoJSON Point: { type: 'Point', coordinates: [lng, lat] }.
 */
async function geocodeAddress(query) {
  if (!query || typeof query !== 'string') {
    return { type: 'Point', coordinates: DEFAULT_PH_COORDS };
  }

  try {
    const url = new URL('https://nominatim.openstreetmap.org/search');
    url.searchParams.set('q', query);
    url.searchParams.set('countrycodes', 'ph');
    url.searchParams.set('format', 'jsonv2');
    url.searchParams.set('limit', '1');

    const response = await fetch(url, {
      headers: {
        'User-Agent': env.NOMINATIM_USER_AGENT,
        Accept: 'application/json',
      },
      signal: AbortSignal.timeout(5000),
    });

    if (!response.ok) {
      return { type: 'Point', coordinates: DEFAULT_PH_COORDS };
    }

    const results = await response.json();
    if (!Array.isArray(results) || results.length === 0) {
      return { type: 'Point', coordinates: DEFAULT_PH_COORDS };
    }

    const lat = Number(results[0].lat);
    const lon = Number(results[0].lon);
    if (!Number.isFinite(lat) || !Number.isFinite(lon)) {
      return { type: 'Point', coordinates: DEFAULT_PH_COORDS };
    }

    return {
      type: 'Point',
      coordinates: [lon, lat],
    };
  } catch {
    return { type: 'Point', coordinates: DEFAULT_PH_COORDS };
  }
}

module.exports = {
  geocodeAddress,
  DEFAULT_PH_COORDS,
};
