const dataUrl = new URL('../data/dashboard.json', import.meta.url).href;
const geometryUrl = new URL('../data/countries.geo.json', import.meta.url).href;

const isRecord = value => value !== null && typeof value === 'object' && !Array.isArray(value);
const isText = value => typeof value === 'string' && value.trim() !== '';
const isId = value => isText(value) || Number.isSafeInteger(value);
const isYear = value => Number.isInteger(value) && value >= 1 && value <= 9999;
const isCount = value => Number.isSafeInteger(value) && value >= 0;

function validateData(value) {
  if (!isRecord(value) || !isRecord(value.meta)) return 'invalid-data';
  const { meta, regions, countries, rows } = value;
  if (meta.schemaVersion !== 1) return 'schema-version';
  const { yearMin, yearMax, coveredYears, totalIncidents, classBreaks } = meta;
  if (!isText(meta.source) || !isText(meta.release) || !isYear(yearMin) || !isYear(yearMax) ||
      yearMin > yearMax || !Array.isArray(coveredYears) || !isCount(totalIncidents) ||
      !Array.isArray(regions) || !Array.isArray(countries) || !Array.isArray(rows) ||
      !Array.isArray(classBreaks) || classBreaks[0] !== 1 ||
      !classBreaks.every((value, i) => isCount(value) && (i === 0 || value > classBreaks[i - 1]))) {
    return 'invalid-data';
  }
  const coverage = new Set(coveredYears);
  if (coverage.size !== coveredYears.length ||
      !coveredYears.every(year => isYear(year) && year >= yearMin && year <= yearMax)) return 'invalid-data';

  const regionIds = new Set();
  for (const region of regions) {
    if (!isRecord(region) || !isId(region.regionId) || !isText(region.label) || regionIds.has(region.regionId)) {
      return 'invalid-data';
    }
    regionIds.add(region.regionId);
  }
  const countryRegions = new Map();
  for (const country of countries) {
    if (!isRecord(country) || !isId(country.countryId) || !isText(country.label) ||
        !regionIds.has(country.regionId) || countryRegions.has(country.countryId) ||
        (country.geometryId !== null && !isId(country.geometryId))) return 'invalid-data';
    countryRegions.set(country.countryId, country.regionId);
  }

  const rowKeys = new Set();
  let total = 0;
  for (const row of rows) {
    if (!isRecord(row) || !coverage.has(row.year) || !countryRegions.has(row.countryId) ||
        countryRegions.get(row.countryId) !== row.regionId || !isCount(row.incidents)) return 'invalid-data';
    const key = JSON.stringify([row.countryId, row.year]);
    if (rowKeys.has(key)) return 'invalid-data';
    rowKeys.add(key);
    total += row.incidents;
    if (total > totalIncidents) return 'invalid-data';
  }
  return total === totalIncidents ? null : 'invalid-data';
}

function isRing(ring) {
  if (!Array.isArray(ring) || ring.length < 4 || !ring.every(point =>
    Array.isArray(point) && point.length >= 2 && point.every(Number.isFinite))) return false;
  const first = ring[0];
  const last = ring.at(-1);
  return first.length === last.length && first.every((coordinate, index) => coordinate === last[index]);
}

const isPolygon = value => Array.isArray(value) && value.length > 0 && value.every(isRing);

function validateGeometry(value) {
  if (value?.type !== 'FeatureCollection' || !Array.isArray(value.features)) return 'invalid-geometry';
  const ids = new Set();
  for (const feature of value.features) {
    if (feature?.type !== 'Feature' || !isId(feature.id) || ids.has(feature.id)) return 'invalid-geometry';
    const { type, coordinates } = feature.geometry ?? {};
    const valid = type === 'Polygon' ? isPolygon(coordinates)
      : type === 'MultiPolygon' && Array.isArray(coordinates) && coordinates.length > 0 && coordinates.every(isPolygon);
    if (!valid) return 'invalid-geometry';
    ids.add(feature.id);
  }
  return null;
}

async function requestJson(fetchImpl, url, validate) {
  let response;
  try {
    response = await fetchImpl(url, { cache: 'no-cache' });
  } catch {
    return { status: 'error', reason: 'network' };
  }
  if (!response.ok) return { status: 'error', reason: 'http', httpStatus: response.status };

  let value;
  try {
    value = await response.json();
  } catch {
    return { status: 'error', reason: 'json' };
  }
  const reason = validate(value);
  return reason ? { status: 'error', reason } : { status: 'ready', value };
}

function latestRequest(fetchImpl, url, validate) {
  let generation = 0;
  return async () => {
    const current = ++generation;
    const result = await requestJson(fetchImpl, url, validate);
    return current === generation ? result : { status: 'stale' };
  };
}

/**
 * Load each asset independently. Call the same method again to retry it.
 * The caller owns loading status and must ignore superseded `stale` results.
 */
export function createDashboardLoader({ fetchImpl = globalThis.fetch } = {}) {
  return {
    loadData: latestRequest(fetchImpl, dataUrl, validateData),
    loadGeometry: latestRequest(fetchImpl, geometryUrl, validateGeometry),
  };
}
