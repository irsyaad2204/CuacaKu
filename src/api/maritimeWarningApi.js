
import { MARITIME_URL } from './config';

export const MARITIME_WARNINGS = {
  wave: `${MARITIME_URL}/multi-api/wave-warning.json`,

  rob: `${MARITIME_URL}/api/warning/banjirrob/banjirrob_combine.json`,
};

export const WARNING_LINKS = {
  wave: 'https://www.bmkg.go.id/peringatan-dini/gelombang-tinggi',

  rob: 'https://www.bmkg.go.id/peringatan-dini/banjir-pesisir',
};

export const WAVE_CATEGORIES = [
  {
    key: 'sedang',
    label: 'Sedang',
    range: '1,25–2,5 m',
    color: '#B7791F',
    background: '#FFF4DF',
  },
  {
    key: 'tinggi',
    label: 'Tinggi',
    range: '2,5–4 m',
    color: '#EA580C',
    background: '#FFF0E5',
  },
  {
    key: 'sangat_tinggi',
    label: 'Sangat Tinggi',
    range: '4–6 m',
    color: '#DC2626',
    background: '#FEE2E2',
  },
  {
    key: 'ekstrem',
    label: 'Ekstrem',
    range: '> 6 m',
    color: '#991B1B',
    background: '#FADADA',
  },
];

function isObject(value) {
  return (
    value !== null &&
    typeof value === 'object' &&
    !Array.isArray(value)
  );
}

export function getIndonesianText(value) {
  if (typeof value === 'string') {
    return value.trim();
  }

  return typeof value?.id === 'string'
    ? value.id.trim()
    : '';
}

// ==============================================
// WAVE WARNING
// ==============================================

export function parseWaveWarnings(data) {
  if (!isObject(data?.regions)) {
    throw new Error(
      'Format peringatan gelombang tidak dikenali.'
    );
  }

  const regions = Object.entries(data.regions)
    .map(([key, item]) => {
      if (!isObject(item?.warning)) {
        throw new Error(
          `Data peringatan ${key} tidak lengkap.`
        );
      }

      const categories = WAVE_CATEGORIES.map(
        category => {
          const list = item.warning[category.key];

          if (!Array.isArray(list)) {
            throw new Error(
              `Kategori gelombang ${key} tidak valid.`
            );
          }

          return {
            ...category,
            areas: list.map(area => ({
              code: area.code || '',
              name:
                getIndonesianText(area) ||
                area.code ||
                'Nama perairan tidak tersedia',
            })),
          };
        }
      );

      return {
        id: key,
        name: item.region || key,
        synoptic: getIndonesianText(item.synoptic),
        validFrom: item.valid_from || '',
        validUntil: item.valid_until || '',
        timezone: item.time_zone || '',
        categories,
      };
    });

  return {
    title: getIndonesianText(data.title),
    description: getIndonesianText(data.subjudul),
    regions,
  };
}

// ==============================================
// WAVE VALIDITY
// ==============================================

function parseLocalTime(value, timezone) {
  const offsets = {
    WIB: '+07:00',
    WITA: '+08:00',
    WIT: '+09:00',
  };

  if (!value || !offsets[timezone]) {
    return NaN;
  }

  const normalized = String(value)
    .trim()
    .replace(' ', 'T');

  if (
    !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2})?$/
      .test(normalized)
  ) {
    return NaN;
  }

  return Date.parse(
    normalized + offsets[timezone]
  );
}

export function getWaveValidity(
  region,
  now = Date.now()
) {
  const start = parseLocalTime(
    region.validFrom,
    region.timezone
  );

  const end = parseLocalTime(
    region.validUntil,
    region.timezone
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
    return 'Kedaluwarsa';
  }

  return 'Dalam masa berlaku';
}

// ==============================================
// COASTAL FLOOD WARNING
// ==============================================

export function parseRobWarnings(data) {
  if (!Array.isArray(data?.daily_forecasts)) {
    throw new Error(
      'Format peringatan banjir rob tidak dikenali.'
    );
  }

  const forecasts = data.daily_forecasts.map(day => {
    if (
      !/^\d{4}-\d{2}-\d{2}$/.test(day?.date || '') ||
      !isObject(day?.areas)
    ) {
      throw new Error(
        'Data wilayah banjir rob tidak lengkap.'
      );
    }

    const areas = Object.entries(day.areas)
      .map(([key, item]) => ({
        code: String(item.idkecamatan || key),
        district: item.kecamatan || '',
        city: item.kabkota || '',
        province: item.provinsi || '',
      }));

    return {
      date: day.date,
      areas,
    };
  });

  return {
    title: getIndonesianText(data.title),
    condition: getIndonesianText(data.condition),
    recommendation:
      getIndonesianText(data.recommendation),

    validFrom: data.validity?.start || '',
    validUntil: data.validity?.end || '',

    forecasts: forecasts.sort((a, b) =>
      a.date.localeCompare(b.date)
    ),
  };
}

// ==============================================
// GROUP COASTAL AREAS
// ==============================================

export function groupRobAreas(areas) {
  const groups = new Map();

  areas.forEach(area => {
    const province =
      area.province || 'Provinsi tidak tersedia';

    if (!groups.has(province)) {
      groups.set(province, []);
    }

    groups.get(province).push(area);
  });

  return [...groups.entries()]
    .sort((a, b) =>
      a[0].localeCompare(b[0], 'id')
    )
    .map(([province, items]) => ({
      province,
      areas: items,
    }));
}

export function matchesSearch(value, query) {
  return String(value || '')
    .toLowerCase()
    .includes(query.trim().toLowerCase());
}

export function formatLocalDate(value) {
  if (!value) return 'Tidak tersedia';

  return String(value).replace('T', ' ');
}
