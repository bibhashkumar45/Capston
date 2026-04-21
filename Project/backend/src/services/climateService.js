const locationMap = {
  'South Delta': { lat: 22.8, lon: 90.4 },
  'Highland Rim': { lat: 27.5, lon: 85.3 },
  'Arid Plains': { lat: 24.6, lon: 71.2 },
  'Coastal Belt': { lat: 19.1, lon: 72.9 },
  'River Basin': { lat: 25.4, lon: 83.0 }
};

async function fetchRealtimeClimate(region) {
  const location = locationMap[region];
  if (!location) {
    throw new Error(`Unsupported region for climate fetch: ${region}`);
  }

  const url = `https://api.open-meteo.com/v1/forecast?latitude=${location.lat}&longitude=${location.lon}&current=temperature_2m,precipitation,soil_moisture_0_to_1cm`;
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error('Failed to fetch real-time climate data');
  }

  const data = await response.json();
  const current = data.current || {};

  return {
    region,
    observedAt: current.time,
    avgTemperature: Number(current.temperature_2m ?? 28),
    rainfallMm: Number(current.precipitation ?? 0) * 30,
    droughtIndex: 1 - Number(current.soil_moisture_0_to_1cm ?? 0.45),
    floodFrequency: Number(current.precipitation ?? 0) > 4 ? 3.2 : 1.5
  };
}

module.exports = { fetchRealtimeClimate };
