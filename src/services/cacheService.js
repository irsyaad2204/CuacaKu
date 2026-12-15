
import AsyncStorage from
  '@react-native-async-storage/async-storage';

import { API, BASE_URL } from '../api/config';

const STORAGE_KEY = '@cuacaku/api-cache/v1';

const HOUR = 60 * 60 * 1000;

const MAX_ENTRIES = 20;
const MAX_ENTRY_SIZE = 200000;
const MAX_TOTAL_SIZE = 400000;

let queue = Promise.resolve();

// ==============================================
// CACHE POLICY
// ==============================================

export function getCacheTTL(url, type = 'json') {
  if (type !== 'json' || !url) {
    return 0;
  }

  if (url.startsWith(
    `${BASE_URL}/publik/cuaca/`
  )) {
    return 6 * HOUR;
  }

  if (
    [API.latest, API.major, API.felt]
      .includes(url)
  ) {
    return 24 * HOUR;
  }

  if (url === API.maritime) {
    return 7 * 24 * HOUR;
  }

  if (url.startsWith(`${API.maritime}/`)) {
    return 12 * HOUR;
  }

  return 0;
}

// ==============================================
// STORAGE QUEUE
// ==============================================

function enqueue(task) {
  const result = queue
    .catch(() => {})
    .then(task);

  queue = result.catch(() => {});

  return result;
}

// ==============================================
// LOAD CACHE
// ==============================================

async function loadEntries() {
  const raw = await AsyncStorage.getItem(
    STORAGE_KEY
  );

  if (!raw) return [];

  try {
    const parsed = JSON.parse(raw);

    return Array.isArray(parsed)
      ? parsed
      : [];

  } catch {
    return [];
  }
}

function isValidEntry(entry) {
  const ttl = getCacheTTL(
    entry?.url,
    entry?.type
  );

  const age =
    Date.now() - entry?.savedAt;

  return (
    ttl > 0 &&
    Number.isFinite(age) &&
    age >= 0 &&
    age < ttl &&
    entry.data !== null &&
    typeof entry.data === 'object'
  );
}

// ==============================================
// READ CACHE
// ==============================================

export async function readCache(
  url,
  type = 'json'
) {
  if (!getCacheTTL(url, type)) {
    return null;
  }

  return enqueue(async () => {
    const entries = await loadEntries();

    const entry = entries.find(item =>
      item?.url === url &&
      item?.type === type &&
      isValidEntry(item)
    );

    if (!entry) return null;

    return {
      data: entry.data,
      updatedAt: entry.savedAt,
    };
  });
}

// ==============================================
// SAVE CACHE
// ==============================================

export async function saveCache(
  url,
  data,
  type = 'json',
  savedAt = Date.now()
) {
  if (
    !getCacheTTL(url, type) ||
    !data ||
    typeof data !== 'object'
  ) {
    return;
  }

  const entry = {
    url,
    type,
    data,
    savedAt,
  };

  if (
    JSON.stringify(entry).length >
    MAX_ENTRY_SIZE
  ) {
    return;
  }

  return enqueue(async () => {
    const previous = await loadEntries();

    let entries = previous.filter(item =>
      isValidEntry(item) &&
      !(
        item.url === url &&
        item.type === type
      )
    );

    entries.push(entry);

    entries.sort(
      (a, b) => b.savedAt - a.savedAt
    );

    entries = entries.slice(0, MAX_ENTRIES);

    while (
      entries.length > 0 &&
      JSON.stringify(entries).length >
        MAX_TOTAL_SIZE
    ) {
      entries.pop();
    }

    await AsyncStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(entries)
    );
  });
}

// ==============================================
// CLEAR CACHE
// ==============================================

export function clearCache() {
  return enqueue(() =>
    AsyncStorage.removeItem(STORAGE_KEY)
  );
}
