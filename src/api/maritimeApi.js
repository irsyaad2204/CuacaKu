
import { API } from './config';

export const DEFAULT_MARITIME = {
  code: 'P.J.03',
  name: 'Teluk Jakarta',
  province: 'DKI Jakarta',
};

export function getMaritimeURL(code) {
  if (
    typeof code !== 'string' ||
    !/^[A-Z0-9]+(?:\.[A-Z0-9]+)+$/i.test(code)
  ) {
    throw new Error('Kode perairan tidak valid.');
  }

  return `${API.maritime}/${encodeURIComponent(code)}`;
}

// ==============================================
// REGION LIST
// ==============================================

export function getMaritimeRegions(data) {
  if (!data) return [];

  const regions = new Map();

  function collect(value, depth = 0) {
    if (!value || depth > 5) return;

    if (Array.isArray(value)) {
      value.forEach(item => collect(item, depth + 1));
      return;
    }

    if (typeof value !== 'object') return;

    if (
      typeof value.code === 'string' &&
      typeof value.name === 'string' &&
      /^[A-Z0-9]+(?:\.[A-Z0-9]+)+$/i.test(value.code)
    ) {
      regions.set(value.code, {
        code: value.code,
        name: value.name,
        province:
          typeof value.province === 'string'
            ? value.province
            : '',
      });

      return;
    }

    Object.values(value).forEach(item => {
      if (item && typeof item === 'object') {
        collect(item, depth + 1);
      }
    });
  }

  collect(data);

  return [...regions.values()].sort((a, b) =>
    a.name.localeCompare(b.name, 'id')
  );
}

export function searchMaritimeRegions(regions, query) {
  const keyword = query.trim().toLowerCase();

  return regions.filter(item =>
    `${item.name} ${item.province} ${item.code}`
      .toLowerCase()
      .includes(keyword)
  );
}

// ==============================================
// TIMESTAMP
// ==============================================

export function parseMaritimeUTC(value) {
  if (typeof value !== 'string') return NaN;

  const normalized = value
    .trim()
    .replace(/\s+UTC$/i, 'Z')
    .replace(' ', 'T');

  const hasTimezone =
    /Z$|[+-]\d{2}:\d{2}$/i.test(normalized);

  return Date.parse(
    hasTimezone
      ? normalized
      : `${normalized}Z`
  );
}

// ==============================================
// FORECAST DATA
// ==============================================

export function getMaritimeForecast(data) {
  if (!Array.isArray(data?.forecast)) {
    return [];
  }

  return data.forecast
    .filter(item =>
      typeof item?.local_datetime === 'string' &&
      Number.isFinite(
        parseMaritimeUTC(item.utc_datetime)
      )
    )
    .sort((a, b) =>
      parseMaritimeUTC(a.utc_datetime) -
      parseMaritimeUTC(b.utc_datetime)
    );
}

export function getForecastDays(forecast) {
  const groups = {};

  forecast.forEach(item => {
    const date =
      item.local_datetime.slice(0, 10);

    if (!groups[date]) {
      groups[date] = [];
    }

    groups[date].push(item);
  });

  return Object.entries(groups);
}

export function getMaritimeValidity(
  data,
  now = Date.now()
) {
  const start = parseMaritimeUTC(data?.valid_from);
  const end = parseMaritimeUTC(data?.valid_to);

  if (
    !Number.isFinite(start) ||
    !Number.isFinite(end) ||
    end <= start
  ) {
    return 'unknown';
  }

  if (now < start) return 'future';
  if (now >= end) return 'expired';

  return 'valid';
}

export function getCurrentMaritime(
  forecast,
  now = Date.now()
) {
  const interval = 3 * 60 * 60 * 1000;

  return [...forecast].reverse().find(item => {
    const timestamp =
      parseMaritimeUTC(item.utc_datetime);

    return (
      timestamp <= now &&
      now - timestamp < interval
    );
  }) || null;
}

// ==============================================
// DISPLAY HELPERS
// ==============================================

export function formatMaritimeDate(value) {
  const timestamp = parseMaritimeUTC(value);

  if (!Number.isFinite(timestamp)) {
    return 'Tidak tersedia';
  }

  return new Date(timestamp).toLocaleString(
    'id-ID',
    {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      timeZone: 'UTC',
    }
  ) + ' UTC';
}

export function getWaveColor(category) {
  switch (String(category || '').toLowerCase()) {
    case 'tenang':
    case 'rendah':
      return '#2563EB';

    case 'sedang':
      return '#D97706';

    case 'tinggi':
      return '#EA580C';

    case 'sangat tinggi':
    case 'ekstrem':
    case 'sangat ekstrem':
      return '#B91C1C';

    default:
      return '#64748B';
  }
}
