
const BASE_URL =
  'https://aviationweather.gov/api/site';

export function parseTimestamp(value) {
  if (value == null || value === '') {
    return NaN;
  }

  if (
    typeof value === 'number' ||
    /^\d+$/.test(String(value))
  ) {
    const numeric = Number(value);

    return numeric < 1e12
      ? numeric * 1000
      : numeric;
  }

  return Date.parse(value);
}

export function formatUTC(value) {
  const timestamp = parseTimestamp(value);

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

export function displayValue(value, unit = '') {
  if (
    value == null ||
    value === '' ||
    !['number', 'string'].includes(typeof value)
  ) {
    return '—';
  }

  if (
    typeof value === 'number' &&
    !Number.isFinite(value)
  ) {
    return '—';
  }

  return `${value}${unit}`;
}

export function formatWindDirection(value, speed) {
  if (speed === 0) {
    return 'Tenang';
  }

  if (String(value).toUpperCase() === 'VRB') {
    return 'Bervariasi';
  }

  return displayValue(value, '°');
}

// ==============================================
// REQUEST AVIATION DATA
// ==============================================

export async function requestAviation(
  type,
  icao,
  signal
) {
  if (!['metar', 'taf'].includes(type)) {
    throw new Error('Jenis laporan tidak valid.');
  }

  const code = String(icao)
    .trim()
    .toUpperCase();

  if (!/^[A-Z]{4}$/.test(code)) {
    throw new Error('Kode ICAO tidak valid.');
  }

  const url =
    `${BASE_URL}/${type}?ids=${code}&format=json`;

  const response = await fetch(url, {
    signal,
    headers: {
      Accept: 'application/json',
      'User-Agent': 'CuacaKu/1.0',
    },
  });

  // Valid request but no available report.
  if (response.status === 204) {
    return null;
  }

  if (response.status === 429) {
    throw new Error(
      'Batas akses API tercapai. Coba lagi nanti.'
    );
  }

  if (!response.ok) {
    throw new Error(
      `API penerbangan gagal: HTTP ${response.status}`
    );
  }

  const data = await response.json();

  if (!Array.isArray(data)) {
    throw new Error(
      'Format respons penerbangan tidak dikenali.'
    );
  }

  const reports = data
    .filter(item => item?.icaoId === code)
    .sort((a, b) => {
      const first = parseTimestamp(
        type === 'metar'
          ? a.obsTime
          : a.issueTime
      );

      const second = parseTimestamp(
        type === 'metar'
          ? b.obsTime
          : b.issueTime
      );

      return (second || 0) - (first || 0);
    });

  return reports[0] || null;
}

// ==============================================
// METAR STATUS
// ==============================================

export function getMetarStatus(
  report,
  now = Date.now()
) {
  const observed = parseTimestamp(
    report?.obsTime
  );

  if (!Number.isFinite(observed) || observed > now) {
    return 'Waktu pengamatan belum terverifikasi';
  }

  const age = now - observed;

  if (age >= 2 * 60 * 60 * 1000) {
    return 'Pengamatan berusia 2 jam atau lebih';
  }

  return 'Pengamatan berusia kurang dari 2 jam';
}

// ==============================================
// TAF VALIDITY
// ==============================================

export function getTafStatus(
  report,
  now = Date.now()
) {
  const start = parseTimestamp(
    report?.validTimeFrom
  );

  const end = parseTimestamp(
    report?.validTimeTo
  );

  if (
    !Number.isFinite(start) ||
    !Number.isFinite(end) ||
    end <= start
  ) {
    return 'Masa berlaku belum terverifikasi';
  }

  if (now < start) {
    return 'Belum memasuki masa berlaku';
  }

  if (now >= end) {
    return 'Prakiraan kedaluwarsa';
  }

  return 'Dalam periode berlaku TAF';
}
