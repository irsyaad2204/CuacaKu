
export function getWeatherSlots(data) {
  const groups = data?.data?.[0]?.cuaca;

  if (!Array.isArray(groups)) {
    return [];
  }

  return groups
    .flat()
    .filter(item =>
      item?.local_datetime &&
      Number.isFinite(getTimestamp(item))
    )
    .sort(
      (a, b) => getTimestamp(a) - getTimestamp(b)
    );
}

export function getTimestamp(item) {
  const raw =
    item?.utc_datetime ||
    item?.datetime;

  if (!raw) return NaN;

  const normalized =
    String(raw).replace(' ', 'T');

  const hasTimezone =
    /Z$|[+-]\d{2}:\d{2}$/.test(normalized);

  return Date.parse(
    hasTimezone
      ? normalized
      : `${normalized}Z`
  );
}

export function getCurrentWeather(slots) {
  const now = Date.now();

  const current = slots.findLast(item => {
    const timestamp = getTimestamp(item);

    return (
      timestamp <= now &&
      now - timestamp < 3 * 60 * 60 * 1000
    );
  });

  return current ||
    slots.find(item =>
      getTimestamp(item) > now
    ) ||
    null;
}

export function getDailyWeather(slots) {
  const result = {};

  slots.forEach(item => {
    const date =
      item.local_datetime?.slice(0, 10);

    if (!date) return;

    if (!result[date]) {
      result[date] = [];
    }

    result[date].push(item);
  });

  return Object.entries(result);
}

export function formatDate(date = new Date()) {
  return date.toLocaleDateString('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function valueWithUnit(value, unit = '') {
  if (
    value === undefined ||
    value === null ||
    value === '' ||
    (typeof value === 'number' &&
      !Number.isFinite(value))
  ) {
    return '—';
  }

  return `${value}${unit}`;
}
