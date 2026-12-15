
import {
  XMLParser,
  XMLValidator,
} from 'fast-xml-parser';

const parser = new XMLParser({
  ignoreAttributes: false,
  removeNSPrefix: true,
  parseTagValue: false,
  trimValues: true,
});

function toArray(value) {
  if (value == null) return [];

  return Array.isArray(value)
    ? value
    : [value];
}

function toText(value) {
  if (typeof value === 'string') {
    return value.trim();
  }

  return String(value?.['#text'] || '').trim();
}

function cleanText(value) {
  return toText(value)
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/p>/gi, '\n')
    .replace(/<[^>]*>/g, '')
    .trim();
}

function parseXML(xml) {
  if (typeof xml !== 'string' || !xml.trim()) {
    throw new Error('Respons XML kosong.');
  }

  if (/<!DOCTYPE|<!ENTITY/i.test(xml)) {
    throw new Error('Deklarasi XML tidak didukung.');
  }

  if (XMLValidator.validate(xml) !== true) {
    throw new Error('Format XML BMKG tidak valid.');
  }

  return parser.parse(xml);
}

// ================================================
// VALIDATE CAP URL
// ================================================

function getSafeCapURL(value) {
  const url = toText(value);

  const valid =
    /^https:\/\/www\.bmkg\.go\.id\/alerts\/nowcast\/(?:id|en)\/[\w-]+_alert\.xml$/i
      .test(url);

  return valid ? url : null;
}

// ================================================
// RSS FEED
// ================================================

export function parseWarningFeed(xml) {
  const document = parseXML(xml);

  const channel = document?.rss?.channel;

  if (!channel || typeof channel !== 'object') {
    throw new Error('Format RSS BMKG tidak dikenali.');
  }

  const items = toArray(channel.item)
    .map((item, index) => ({
      id: `${toText(item.link)}-${index}`,

      title:
        toText(item.title) ||
        'Peringatan dini cuaca',

      description: cleanText(item.description),

      author: toText(item.author),

      publishedAt: toText(item.pubDate),

      url: getSafeCapURL(item.link),
    }));

  return {
    updatedAt: toText(channel.lastBuildDate),
    items,
  };
}

// ================================================
// CAP DETAIL
// ================================================

export function parseWarningDetail(xml) {
  const document = parseXML(xml);

  const alert = document?.alert;

  if (!alert || typeof alert !== 'object') {
    throw new Error('Dokumen CAP tidak valid.');
  }

  const infos = toArray(alert.info);

  return {
    identifier: toText(alert.identifier),

    status: toText(alert.status),

    messageType: toText(alert.msgType),

    scope: toText(alert.scope),

    sent: toText(alert.sent),

    infos: infos.map(info => ({
      language: toText(info.language),

      headline: toText(info.headline),

      event: toText(info.event),

      urgency: toText(info.urgency),

      severity: toText(info.severity),

      certainty: toText(info.certainty),

      effective: toText(info.effective),

      onset: toText(info.onset),

      expires: toText(info.expires),

      sender: toText(info.senderName),

      description: cleanText(info.description),

      instruction: cleanText(info.instruction),

      areas: toArray(info.area)
        .map(area => toText(area.areaDesc))
        .filter(Boolean),
    })),
  };
}

// ================================================
// WARNING VALIDITY
// ================================================

export function getWarningStatus(
  alert,
  info,
  now = Date.now()
) {
  if (
    alert.status === 'Exercise' ||
    alert.status === 'Test' ||
    alert.status === 'Draft'
  ) {
    return 'Bukan peringatan aktual';
  }

  if (alert.status !== 'Actual') {
    return 'Status aktual belum terverifikasi';
  }

  if (alert.messageType === 'Cancel') {
    return 'Dibatalkan';
  }

  if (
    !['Alert', 'Update'].includes(alert.messageType) ||
    alert.scope !== 'Public'
  ) {
    return 'Status peringatan belum terverifikasi';
  }

  const start = Date.parse(
    info.effective || alert.sent
  );

  const end = Date.parse(info.expires);

  if (
    !Number.isFinite(start) ||
    !Number.isFinite(end) ||
    end <= start
  ) {
    return 'Masa berlaku belum terverifikasi';
  }

  if (now >= end) {
    return 'Kedaluwarsa';
  }

  if (now < start) {
    return 'Belum berlaku';
  }

  return 'Dalam masa berlaku CAP';
}

// ================================================
// SEVERITY
// ================================================

export function getSeverity(severity) {
  switch (severity) {
    case 'Extreme':
      return {
        label: 'Ekstrem',
        color: '#991B1B',
        background: '#FEE2E2',
      };

    case 'Severe':
      return {
        label: 'Berat',
        color: '#DC2626',
        background: '#FEE2E2',
      };

    case 'Moderate':
      return {
        label: 'Sedang',
        color: '#D97706',
        background: '#FFF4DF',
      };

    case 'Minor':
      return {
        label: 'Ringan',
        color: '#2563EB',
        background: '#EAF4FF',
      };

    default:
      return {
        label: 'Tidak diketahui',
        color: '#64748B',
        background: '#EDF0F4',
      };
  }
}

export function formatAlertDate(value) {
  if (!value) return 'Tidak tersedia';

  const date = new Date(value);

  if (!Number.isFinite(date.getTime())) {
    return 'Waktu tidak valid';
  }

  return date.toLocaleString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    timeZoneName: 'short',
  });
}
