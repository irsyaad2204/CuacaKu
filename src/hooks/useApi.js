
import {
  useEffect,
  useState,
} from 'react';
import { API } from '../api/config';
import {
  useNetInfo,
} from '@react-native-community/netinfo';

import { request } from '../api/client';

import {
  readCache,
  saveCache,
} from '../services/cacheService';

const INITIAL_STATE = {
  url: null,
  type: 'json',
  data: null,
  loading: false,
  error: '',
  updatedAt: null,
  stale: false,
  fromCache: false,
};

export default function useApi(
  url,
  refresh = 0,
  type = 'json'
) {
  const network = useNetInfo();

  const offline =
    network.isConnected === false ||
    network.isInternetReachable === false;

  const [state, setState] =
    useState(INITIAL_STATE);

  useEffect(() => {
    if (!url) return;

    let active = true;

    const controller =
      new AbortController();

    setState(previous => {
  const canKeepData =
    url === API.latest &&
    previous.url === url &&
    previous.type === type &&
    previous.data !== null;

  if (canKeepData) {
    return {
      ...previous,
      loading: true,
      stale: true,
    };
  }

  return {
    ...INITIAL_STATE,
    url,
    type,
    loading: true,
  };
});

    // ==========================================
    // RESTORE CACHED DATA
    // ==========================================

    async function restoreCache(message) {
      let cached = null;

      try {
        cached = await readCache(url, type);
      } catch {
        // Storage unavailable.
      }

      if (!active) return;

      if (cached) {
        setState({
          url,
          type,
          data: cached.data,
          loading: false,
          error: message,
          updatedAt: cached.updatedAt,
          stale: true,
          fromCache: true,
        });

        return;
      }

      setState({
        ...INITIAL_STATE,
        url,
        type,
        error:
          message +
          ' Tidak ada cache yang dapat digunakan.',
      });
    }

    // ==========================================
    // FETCH API
    // ==========================================

    async function loadData() {
      // No internet: use local cache.

      if (offline) {
        await restoreCache(
          'Tidak ada koneksi internet.'
        );

        return;
      }

      try {
        const data = await request(url, {
          type,
          controller,
        });

        if (!active) return;

        const updatedAt = Date.now();

        setState({
          url,
          type,
          data,
          loading: false,
          error: '',
          updatedAt,
          stale: false,
          fromCache: false,
        });

        // Save without blocking the UI.

        saveCache(
          url,
          data,
          type,
          updatedAt
        ).catch(error => {
          console.warn(
            '[CuacaKu] Cache gagal disimpan:',
            error.message
          );
        });

      } catch (error) {
        if (!active) return;

        await restoreCache(
          error.message ||
          'Gagal mengambil data API.'
        );
      }
    }

    loadData();

    return () => {
      active = false;
      controller.abort();
    };

  }, [
    url,
    refresh,
    type,
    offline,
  ]);

  // ============================================
  // DISABLED REQUEST
  // ============================================

  if (!url) {
    return {
      ...INITIAL_STATE,
      offline,
    };
  }

  // Do not display previous XML alerts offline.

  if (offline && type === 'xml') {
    return {
      ...INITIAL_STATE,
      url,
      type,
      offline,
      error:
        'Peringatan terbaru tidak dapat diperiksa tanpa internet.',
    };
  }

  // Prevent data from another URL being shown.

  if (
    state.url !== url ||
    state.type !== type
  ) {
    return {
      ...INITIAL_STATE,
      url,
      type,
      loading: true,
      offline,
    };
  }

  return {
    ...state,
    offline,
  };
}
