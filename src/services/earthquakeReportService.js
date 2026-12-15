import AsyncStorage from
  '@react-native-async-storage/async-storage';

const STORAGE_KEY = '@cuacaku/earthquake-reports/v1';

const MAX_REPORTS = 50;

export const INTENSITIES = [
  'Lemah',
  'Ringan',
  'Sedang',
  'Kuat',
  'Sangat kuat',
];

let queue = Promise.resolve();

function enqueue(action) {
  const result = queue
    .catch(() => {})
    .then(action);

  queue = result.catch(() => {});

  return result;
}

async function readReports() {
  const raw = await AsyncStorage.getItem(STORAGE_KEY);

  if (!raw) return [];

  const reports = JSON.parse(raw);

  if (!Array.isArray(reports)) {
    throw new Error('Format riwayat laporan tidak valid.');
  }

  return reports;
}

// Mengambil riwayat laporan
export function getReports() {
  return enqueue(readReports);
}

// Menyimpan laporan
export function saveReport({
  earthquake,
  location,
  intensity,
  description,
}) {
  return enqueue(async () => {
    const region = String(location || '').trim();
    const notes = String(description || '').trim();

    if (!earthquake?.Wilayah || !earthquake?.Magnitude) {
      throw new Error('Data kejadian gempa tidak lengkap.');
    }

    if (region.length < 3 || region.length > 150) {
      throw new Error('Masukkan lokasi yang valid.');
    }

    if (!INTENSITIES.includes(intensity)) {
      throw new Error('Pilih tingkat guncangan.');
    }

    if (notes.length > 500) {
      throw new Error('Catatan maksimal 500 karakter.');
    }

    const reports = await readReports();

    if (reports.length >= MAX_REPORTS) {
      throw new Error(
        'Riwayat penuh. Hapus laporan lama terlebih dahulu.'
      );
    }

    const report = {
      id:
        Date.now().toString() +
        Math.random().toString(36).slice(2, 10),

      createdAt: new Date().toISOString(),

      earthquake: {
        dateTime: earthquake.DateTime || '',
        date: earthquake.Tanggal || '',
        time: earthquake.Jam || '',
        magnitude: earthquake.Magnitude,
        region: earthquake.Wilayah,
        depth: earthquake.Kedalaman || '',
      },

      location: region,
      intensity,
      description: notes,

      status: 'local',
    };

    const updated = [report, ...reports];

    await AsyncStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(updated)
    );

    return report;
  });
}

// Menghapus laporan berdasarkan ID
export function deleteReport(id) {
  return enqueue(async () => {
    const reports = await readReports();

    const updated = reports.filter(
      item => item.id !== id
    );

    await AsyncStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(updated)
    );

    return updated;
  });
}

// Membuat teks laporan untuk dibagikan
export function formatReport(report) {
  return [
    'LAPORAN GEMPA DIRASAKAN — CuacaKu',
    '',
    `Kejadian: ${report.earthquake.region}`,
    `Magnitudo: ${report.earthquake.magnitude}`,
    `Waktu gempa: ${report.earthquake.date} ${report.earthquake.time}`,
    `Kedalaman: ${report.earthquake.depth || '-'}`,
    '',
    `Lokasi pelapor: ${report.location}`,
    `Persepsi guncangan: ${report.intensity}`,
    `Catatan: ${report.description || '-'}`,
    '',
    `Dicatat: ${new Date(report.createdAt).toLocaleString('id-ID')}`,
    '',
    'Laporan pengalaman pribadi.',
    'Belum dikirim atau diverifikasi oleh BMKG.',
  ].join('\n');
}