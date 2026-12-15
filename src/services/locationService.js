
import * as Location from 'expo-location';

import {
  getProvinces,
  getRegencies,
  getDistricts,
  getVillages,
} from '../api/regionApi';

// ==================================================
// TIMEOUT
// ==================================================

function withTimeout(promise, duration, message) {
  let timer;

  const timeout = new Promise((_, reject) => {
    timer = setTimeout(() => {
      reject(new Error(message));
    }, duration);
  });

  return Promise.race([promise, timeout])
    .finally(() => clearTimeout(timer));
}

// ==================================================
// NORMALIZATION
// ==================================================

function normalize(value) {
  return String(value || '')
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[.,]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function normalizeProvince(value) {
  return normalize(value)
    .replace(/^provinsi\s+/, '')
    .replace(
      /^(daerah istimewa|special region of)\s+yogyakarta$/,
      'di yogyakarta'
    )
    .replace(
      /^(daerah khusus ibukota jakarta|jakarta)$/,
      'dki jakarta'
    );
}

function normalizeRegency(value) {
  return normalize(value)
    .replace(/^kab\s+/, 'kabupaten ')
    .replace(/^kota administrasi\s+/, 'kota ')
    .replace(/^kabupaten administrasi\s+/, 'kabupaten ');
}

function normalizeDistrict(value) {
  return normalize(value)
    .replace(/^kec(?:amatan)?\s+/, '');
}

function normalizeVillage(value) {
  return normalize(value)
    .replace(/^(desa|kelurahan|kel)\s+/, '');
}

// ==================================================
// REGION MATCHING
// ==================================================

function findUnique(regions, hints, transform) {
  for (const hint of hints) {
    const name = transform(hint);

    if (!name) continue;

    const matches = regions.filter(
      item => transform(item.name) === name
    );

    if (matches.length === 1) {
      return matches[0];
    }
  }

  return null;
}

function findRegency(regions, hints) {
  for (const hint of hints) {
    const name = normalizeRegency(hint);

    if (!name) continue;

    const explicit =
      /^(kabupaten|kota)\s+/.test(name);

    const matches = regions.filter(item => {
      const regionName = normalizeRegency(item.name);

      if (explicit) {
        return regionName === name;
      }

      return regionName.replace(
        /^(kabupaten|kota)\s+/,
        ''
      ) === name;
    });

    if (matches.length === 1) {
      return matches[0];
    }
  }

  return null;
}

// ==================================================
// GPS & REVERSE GEOCODING
// ==================================================

export async function getCurrentLocation() {
  const permission =
    await Location.requestForegroundPermissionsAsync();

  if (!permission.granted) {
    throw new Error(
      'Izin lokasi belum diberikan.'
    );
  }

  const enabled =
    await Location.hasServicesEnabledAsync();

  if (!enabled) {
    throw new Error(
      'Aktifkan layanan lokasi pada perangkat.'
    );
  }

  const position = await withTimeout(
    Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.Balanced,
    }),
    20000,
    'GPS belum mendapatkan posisi. Coba di area terbuka.'
  );

  const coords = {
    latitude: position.coords.latitude,
    longitude: position.coords.longitude,
  };

  const addresses = await withTimeout(
    Location.reverseGeocodeAsync(coords),
    15000,
    'Pencarian alamat GPS terlalu lama.'
  );

  const address = addresses[0];

  if (!address) {
    throw new Error(
      'Koordinat ditemukan, tetapi nama wilayah belum tersedia.'
    );
  }

  if (
    address.isoCountryCode &&
    address.isoCountryCode.toUpperCase() !== 'ID'
  ) {
    throw new Error(
      'Prakiraan aplikasi hanya mencakup Indonesia.'
    );
  }

  return {
    coords,
    address,
  };
}

// ==================================================
// MATCH GPS WITH ADM4
// ==================================================

export async function resolveGPSRegion(address) {
  const path = [];

  try {
    // ADM1 - Province
    const provinces = await getProvinces();

    const province = findUnique(
      provinces,
      [address.region],
      normalizeProvince
    );

    if (!province) return { path };

    path.push(province);

    // ADM2 - Regency / City
    const regencies = await getRegencies(
      province.code
    );

    const regency = findRegency(
      regencies,
      [address.subregion, address.city]
    );

    if (!regency) return { path };

    path.push(regency);

    // ADM3 - District
    const districts = await getDistricts(
      regency.code
    );

    const district = findUnique(
      districts,
      [address.district, address.city],
      normalizeDistrict
    );

    if (!district) return { path };

    path.push(district);

    // ADM4 - Village
    const villages = await getVillages(
      district.code
    );

    const village = findUnique(
      villages,
      [address.district, address.name],
      normalizeVillage
    );

    // Village remains a suggestion.
    // User must confirm by selecting it.

    return {
      path,
      suggestedVillage: village,
    };

  } catch (error) {
    return {
      path,
      warning:
        error.message ||
        'Pencocokan wilayah belum berhasil.',
    };
  }
}
