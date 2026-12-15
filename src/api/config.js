
export const BASE_URL = 'https://www.bmkg.go.id';

export const MARITIME_URL =
  'https://dataweb.bmkg.go.id/maritim/fisp';

export const REGION_URL =
  'https://wilayah.id/api';

export const API_TIMEOUT = 15000;

export const DEFAULT_LOCATION = {
  code: '33.74.10.1009',
  name: 'Kedungmundu',
  city: 'Kota Semarang',
  province: 'Jawa Tengah',
};

export function getWeatherURL(code) {
  if (!/^\d{2}\.\d{2}\.\d{2}\.\d{4}$/.test(code)) {
    throw new Error('Kode ADM4 tidak valid.');
  }

  return `${BASE_URL}/publik/cuaca/${code}`;
}

export const API = {
  // Prakiraan cuaca
  weather: getWeatherURL(DEFAULT_LOCATION.code),

  // Gempa bumi
  latest: `${BASE_URL}/publik/gempa`,
  major: `${BASE_URL}/publik/gempa/m5`,
  felt: `${BASE_URL}/publik/gempa/dirasakan`,

  // Peringatan dini cuaca
  alerts: `${BASE_URL}/alerts/nowcast/id`,

  // Cuaca maritim
  maritime: `${BASE_URL}/publik/maritim`,

  // Data wilayah Indonesia
  provinces: `${REGION_URL}/provinces.json`,
};

export const OFFICIAL_LINKS = {
  bmkg: 'https://www.bmkg.go.id/',
  maritime: 'https://maritim.bmkg.go.id/',
  tsunami: 'https://inatews.bmkg.go.id/',
  aviation: 'https://aviation.bmkg.go.id/',
  volcano: 'https://magma.esdm.go.id/',
};
