
import { API_TIMEOUT } from './config';

export async function request(
  url,
  {
    type = 'json',
    controller = new AbortController(),
  } = {}
) {
  if (typeof url !== 'string' || !url) {
    throw new Error('URL API tidak valid.');
  }

  let timedOut = false;

  const timeout = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, API_TIMEOUT);

  try {
    const response = await fetch(url, {
      method: 'GET',
      signal: controller.signal,
      headers: {
        Accept:
          type === 'xml'
            ? 'application/xml, text/xml, application/rss+xml'
            : 'application/json',
      },
    });

    if (!response.ok) {
      switch (response.status) {
        case 403:
          throw new Error(
            'Akses ditolak oleh server.'
          );

        case 404:
          throw new Error(
            'Data tidak ditemukan.'
          );

        case 429:
          throw new Error(
            'Batas permintaan API tercapai.'
          );

        case 500:
        case 502:
        case 503:
        case 504:
          throw new Error(
            'Server sedang mengalami gangguan.'
          );

        default:
          throw new Error(
            `HTTP ${response.status}`
          );
      }
    }

    if (type === 'xml') {
      const data = await response.text();

      if (
        !data.trim().startsWith('<') ||
        /<(?:!doctype\s+html|html)\b/i.test(data)
      ) {
        throw new Error(
          'Format respons XML tidak valid.'
        );
      }

      return data;
    }

    const data = await response.json();

    if (!data || typeof data !== 'object') {
      throw new Error(
        'Format respons JSON tidak valid.'
      );
    }

    return data;

  } catch (error) {
    if (timedOut) {
      throw new Error(
        'Waktu koneksi API habis.'
      );
    }

    if (controller.signal.aborted) {
      throw error;
    }

    if (error instanceof SyntaxError) {
      throw new Error(
        'Format respons server tidak valid.'
      );
    }

    if (error instanceof TypeError) {
      throw new Error(
        'Gagal terhubung. Periksa koneksi internet.'
      );
    }

    throw error;

  } finally {
    clearTimeout(timeout);
  }
}
