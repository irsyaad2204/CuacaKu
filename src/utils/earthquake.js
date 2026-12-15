
export function getEarthquakes(data) {
  const value = data?.Infogempa?.gempa;

  if (Array.isArray(value)) {
    return value;
  }

  return value ? [value] : [];
}

// Validasi koordinat geografis
function isValidCoordinate(point) {
  return (
    Number.isFinite(point?.latitude) &&
    Number.isFinite(point?.longitude) &&
    Math.abs(point.latitude) <= 90 &&
    Math.abs(point.longitude) <= 180
  );
}

// Mengambil koordinat episentrum BMKG
export function getEpicenter(earthquake) {
  const coordinates = earthquake?.Coordinates;

  if (typeof coordinates !== 'string') {
    return null;
  }

  const parts = coordinates.split(',');

  if (
    parts.length !== 2 ||
    parts.some(part => !part.trim())
  ) {
    return null;
  }

  const point = {
    latitude: Number(parts[0]),
    longitude: Number(parts[1]),
  };

  return isValidCoordinate(point)
    ? point
    : null;
}

// Konversi derajat menjadi radian
function toRadians(degrees) {
  return degrees * Math.PI / 180;
}

// Menghitung jarak menggunakan Haversine
export function calculateDistance(from, to) {
  if (
    !isValidCoordinate(from) ||
    !isValidCoordinate(to)
  ) {
    return null;
  }

  const earthRadius = 6371;

  const latitudeDistance = toRadians(
    to.latitude - from.latitude
  );

  const longitudeDistance = toRadians(
    to.longitude - from.longitude
  );

  const latitude1 = toRadians(from.latitude);
  const latitude2 = toRadians(to.latitude);

  const a =
    Math.sin(latitudeDistance / 2) ** 2 +
    Math.cos(latitude1) *
    Math.cos(latitude2) *
    Math.sin(longitudeDistance / 2) ** 2;

  const safeA = Math.min(1, Math.max(0, a));

  const c = 2 * Math.atan2(
    Math.sqrt(safeA),
    Math.sqrt(1 - safeA)
  );

  return earthRadius * c;
}

export function formatDistance(distance) {
  if (!Number.isFinite(distance)) {
    return '—';
  }

  if (distance < 1) {
    return `${Math.round(distance * 1000)} m`;
  }

  return `${Math.round(distance)
    .toLocaleString('id-ID')} km`;
}
export function formatEpicenter(earthquake) {
  const point = getEpicenter(earthquake);

  if (!point) {
    return 'Koordinat tidak tersedia';
  }

  const { latitude, longitude } = point;

  const lat = Math.abs(latitude)
    .toLocaleString('id-ID', {
      maximumFractionDigits: 6,
    });

  const lon = Math.abs(longitude)
    .toLocaleString('id-ID', {
      maximumFractionDigits: 6,
    });

  const latDirection = latitude < 0 ? 'LS' : 'LU';
  const lonDirection = longitude < 0 ? 'BB' : 'BT';

  return (
    `${lat}° ${latDirection}, ` +
    `${lon}° ${lonDirection}`
  );
}

export function getEpicenterMapURL(earthquake) {
  const point = getEpicenter(earthquake);

  if (!point) return null;

  const coordinates =
    `${point.latitude},${point.longitude}`;

  return (
    'https://www.google.com/maps/search/' +
    `?api=1&query=${encodeURIComponent(coordinates)}`
  );
}