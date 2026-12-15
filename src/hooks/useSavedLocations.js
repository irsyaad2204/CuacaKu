
import {
  useEffect,
  useRef,
  useState,
} from 'react';

import AsyncStorage from
  '@react-native-async-storage/async-storage';

import {
  DEFAULT_LOCATION,
} from '../api/config';

const STORAGE_KEY = '@cuacaku/locations/v1';

const INITIAL_DATA = {
  selectedLocation: DEFAULT_LOCATION,
  favorites: [],
};

function isValidLocation(location) {
  return (
    !!location &&
    typeof location.code === 'string' &&
    /^\d{2}\.\d{2}\.\d{2}\.\d{4}$/
      .test(location.code) &&
    typeof location.name === 'string' &&
    location.name.trim().length > 0
  );
}

function cleanLocation(location) {
  return {
    code: location.code,
    name: location.name,
    district: location.district || '',
    city: location.city || '',
    province: location.province || '',
  };
}

export default function useSavedLocations() {
  const [data, setData] = useState(INITIAL_DATA);
  const [ready, setReady] = useState(false);
  const [storageError, setStorageError] = useState('');

  const current = useRef(INITIAL_DATA);
  const mounted = useRef(false);

  // Keep storage writes in order.
  const writeQueue = useRef(Promise.resolve());
  const revision = useRef(0);

  // ==============================================
  // LOAD SAVED LOCATIONS
  // ==============================================

  useEffect(() => {
    mounted.current = true;

    async function loadLocations() {
      try {
        const raw = await AsyncStorage.getItem(
          STORAGE_KEY
        );

        if (!mounted.current) return;

        if (raw) {
          const parsed = JSON.parse(raw);

          const selectedLocation =
            isValidLocation(parsed?.selectedLocation)
              ? cleanLocation(parsed.selectedLocation)
              : DEFAULT_LOCATION;

          const list = Array.isArray(parsed?.favorites)
            ? parsed.favorites
                .filter(isValidLocation)
                .map(cleanLocation)
            : [];

          // Remove duplicate locations.
          const favorites = Array.from(
            new Map(
              list.map(item => [item.code, item])
            ).values()
          );

          const restored = {
            selectedLocation,
            favorites,
          };

          current.current = restored;
          setData(restored);
        }

      } catch (error) {
        if (mounted.current) {
          setStorageError(
            'Lokasi tersimpan gagal dibaca.'
          );
        }

      } finally {
        if (mounted.current) {
          setReady(true);
        }
      }
    }

    loadLocations();

    return () => {
      mounted.current = false;
    };
  }, []);

  // ==============================================
  // SAVE DATA
  // ==============================================

  function commit(next) {
    current.current = next;

    setData(next);

    const id = ++revision.current;
    const snapshot = JSON.stringify(next);

    writeQueue.current = writeQueue.current
      .catch(() => {})
      .then(() =>
        AsyncStorage.setItem(
          STORAGE_KEY,
          snapshot
        )
      );

    writeQueue.current.then(
      () => {
        if (
          mounted.current &&
          revision.current === id
        ) {
          setStorageError('');
        }
      },
      () => {
        if (
          mounted.current &&
          revision.current === id
        ) {
          setStorageError(
            'Perubahan belum berhasil disimpan.'
          );
        }
      }
    );
  }

  // ==============================================
  // SELECT LOCATION
  // ==============================================

  function selectLocation(location) {
    if (!ready || !isValidLocation(location)) {
      return false;
    }

    commit({
      ...current.current,
      selectedLocation: cleanLocation(location),
    });

    return true;
  }

  // ==============================================
  // ADD / REMOVE FAVORITE
  // ==============================================

  function toggleFavorite(
    location = current.current.selectedLocation
  ) {
    if (!ready || !isValidLocation(location)) {
      return;
    }

    const favorites = current.current.favorites;

    const exists = favorites.some(
      item => item.code === location.code
    );

    const nextFavorites = exists
      ? favorites.filter(
          item => item.code !== location.code
        )
      : [
          ...favorites,
          cleanLocation(location),
        ];

    commit({
      ...current.current,
      favorites: nextFavorites,
    });
  }

  // ==============================================
  // REMOVE FAVORITE
  // ==============================================

  function removeFavorite(code) {
    if (!ready) return;

    commit({
      ...current.current,
      favorites: current.current.favorites.filter(
        item => item.code !== code
      ),
    });
  }

  const isFavorite = data.favorites.some(
    item =>
      item.code === data.selectedLocation.code
  );

  return {
    ready,
    storageError,

    selectedLocation: data.selectedLocation,
    favorites: data.favorites,
    isFavorite,

    selectLocation,
    toggleFavorite,
    removeFavorite,
  };
}
