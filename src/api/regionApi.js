
import { REGION_URL } from './config';
import { request } from './client';

const cache = new Map();

async function fetchRegions(endpoint) {
  const url = `${REGION_URL}/${endpoint}`;

  if (cache.has(url)) {
    return cache.get(url);
  }

  const response = await request(url);

  if (!Array.isArray(response?.data)) {
    throw new Error('Format data wilayah tidak valid.');
  }

  const regions = response.data
    .filter(item =>
      typeof item?.code === 'string' &&
      typeof item?.name === 'string'
    )
    .map(item => ({
      code: item.code,
      name: item.name,
    }))
    .sort((a, b) =>
      a.name.localeCompare(b.name, 'id')
    );

  if (!regions.length) {
    throw new Error('Data wilayah tidak tersedia.');
  }

  cache.set(url, regions);

  return regions;
}

export function getProvinces() {
  return fetchRegions('provinces.json');
}

export function getRegencies(provinceCode) {
  return fetchRegions(
    `regencies/${provinceCode}.json`
  );
}

export function getDistricts(regencyCode) {
  return fetchRegions(
    `districts/${regencyCode}.json`
  );
}

export function getVillages(districtCode) {
  return fetchRegions(
    `villages/${districtCode}.json`
  );
}

export function searchRegions(regions, keyword) {
  const query = keyword.trim().toLowerCase();

  return regions.filter(item =>
    item.name.toLowerCase().includes(query) ||
    item.code.includes(query)
  );
}

export function clearRegionCache() {
  cache.clear();
}
