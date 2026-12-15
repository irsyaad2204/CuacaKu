function normalize(value) {
  return String(value || '')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

const PROVINCE_ALIASES = {
  'dki jakarta': [
    'jakarta',
    'dki jakarta',
    'daerah khusus jakarta',
  ],
  'di yogyakarta': [
    'di yogyakarta',
    'diy',
    'daerah istimewa yogyakarta',
    'yogyakarta',
  ],
  'kepulauan bangka belitung': [
    'kepulauan bangka belitung',
    'bangka belitung',
  ],
};

export function matchesProvince(item, province) {
  const name = normalize(province)
    .replace(/^provinsi\s+/, '');

  if (!name) return false;

  const aliases = PROVINCE_ALIASES[name] || [name];

  const content = ` ${normalize(
    `${item.title || ''} ${item.description || ''}`
  )} `;

  return aliases.some(alias =>
    content.includes(` ${alias} `)
  );
}

export function filterWarnings(
  items,
  province,
  scope,
  query = ''
) {
  const keyword = normalize(query);

  return items.filter(item => {
    const content = normalize(
      `${item.title || ''} ${item.description || ''}`
    );

    const matchesQuery = content.includes(keyword);

    const matchesScope =
      scope === 'national' ||
      matchesProvince(item, province);

    return matchesQuery && matchesScope;
  });
}