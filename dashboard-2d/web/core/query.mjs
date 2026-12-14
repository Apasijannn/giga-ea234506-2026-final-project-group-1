/**
 * query.mjs: agregasi bersama untuk semua fitur. Fungsi murni, tanpa DOM.
 * Pemilik: Dayyan. Hasilnya dibaca F1-F5; ubah bentuknya hanya setelah dibahas dengan pemakainya.
 *
 * Total null berarti tidak ada observasi, bukan nol. Baris yang tidak ada tidak pernah dihitung sebagai nol.
 */

/**
 * @param data    { meta, regions, countries, rows } yang sudah divalidasi loader
 * @param filters { regionId, countryId, startYear, endYear }; ID null berarti semua
 */
export function runQuery(data, filters) {
  const { regionId, countryId, startYear, endYear } = filters;
  const inPeriod = (year) => year >= startYear && year <= endYear;
  const coveredYears = data.meta.coveredYears.filter(inPeriod).length;
  const periodRows = data.rows.filter((row) => inPeriod(row.year));

  const observed = new Map();
  for (const row of periodRows) {
    const entry = observed.get(row.countryId) ?? { total: 0, years: 0 };
    entry.total += row.incidents;
    entry.years += 1;
    observed.set(row.countryId, entry);
  }

  const countries = data.countries.map((country) => {
    const entry = observed.get(country.countryId);
    return {
      countryId: country.countryId,
      label: country.label,
      regionId: country.regionId,
      geometryId: country.geometryId,
      startYear,
      endYear,
      total: entry ? entry.total : null,
      status: statusOf(entry?.years ?? 0, coveredYears),
      observedYears: entry?.years ?? 0,
      coveredYears,
    };
  });

  const regions = data.regions.map((region) => ({
    regionId: region.regionId,
    label: region.label,
    ...combine(countries.filter((country) => country.regionId === region.regionId)),
  }));

  const inScope = (item) => regionId === null || item.regionId === regionId;

  return {
    countrySummaries: rank(countries.filter(inScope)).map((row) => ({ ...row, rankScope: regionId })),
    regionTotals: rank(regions),
    globalTotal: combine(countries),
    activeRows: periodRows.filter((row) => (countryId === null ? inScope(row) : row.countryId === countryId)),
  };
}

function statusOf(observedYears, coveredYears) {
  if (observedYears === 0) return 'unavailable';
  return observedYears < coveredYears ? 'partial' : 'complete';
}

/** Gabungkan total negara. Negara tanpa observasi membuat status partial, bukan menambah nol. */
function combine(countries) {
  const known = countries.filter((country) => country.total !== null);
  if (known.length === 0) return { total: null, status: 'unavailable' };
  return {
    total: known.reduce((sum, country) => sum + country.total, 0),
    status: countries.every((country) => country.status === 'complete') ? 'complete' : 'partial',
  };
}

/** Urut menurun; nilai sama berbagi peringkat (1, 1, 3). Total null di akhir tanpa peringkat. */
function rank(items) {
  const sorted = [...items].sort(
    (a, b) => (b.total ?? -1) - (a.total ?? -1) || a.label.localeCompare(b.label, 'id'),
  );
  return sorted.map((item) => ({
    ...item,
    rank: item.total === null ? null : sorted.findIndex((other) => other.total === item.total) + 1,
  }));
}
