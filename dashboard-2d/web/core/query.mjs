/**
 * query.mjs: shared aggregation for every feature. Pure functions, no DOM.
 * Owner: Dayyan. F1-F5 read the result; change its shape only after discussing it with those features.
 *
 * A null total means no observation, not zero. Missing rows are never counted as zero.
 */

/**
 * @param data    { meta, regions, countries, rows } already validated by the loader
 * @param filters { regionId, countryId, startYear, endYear }; a null ID means all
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
  const activeRows = periodRows.filter((row) => (countryId === null ? inScope(row) : row.countryId === countryId));

  return {
    countrySummaries: rank(countries.filter(inScope)).map((row) => ({ ...row, rankScope: regionId })),
    regionTotals: rank(regions),
    globalTotal: combine(countries),
    activeRows,
    annualTotals: totalsByYear(activeRows),
  };
}

/**
 * One { year, incidents } per observed year, ascending: the input of buildAnnualSeries (F5), which completes
 * the calendar for F4 and F5. Years without observations are omitted, not reported as zero.
 */
function totalsByYear(rows) {
  const totals = new Map();
  for (const { year, incidents } of rows) totals.set(year, (totals.get(year) ?? 0) + incidents);
  return [...totals].map(([year, incidents]) => ({ year, incidents })).sort((a, b) => a.year - b.year);
}

function statusOf(observedYears, coveredYears) {
  if (observedYears === 0) return 'unavailable';
  return observedYears < coveredYears ? 'partial' : 'complete';
}

/** Combine country totals. A country without observations makes the status partial; it does not add zero. */
function combine(countries) {
  const known = countries.filter((country) => country.total !== null);
  if (known.length === 0) return { total: null, status: 'unavailable' };
  return {
    total: known.reduce((sum, country) => sum + country.total, 0),
    status: countries.every((country) => country.status === 'complete') ? 'complete' : 'partial',
  };
}

/** Sort descending; equal values share a rank (1, 1, 3). Null totals go last without a rank. */
function rank(items) {
  const sorted = [...items].sort(
    (a, b) => (b.total ?? -1) - (a.total ?? -1) || a.label.localeCompare(b.label, 'id'),
  );
  return sorted.map((item) => ({
    ...item,
    rank: item.total === null ? null : sorted.findIndex((other) => other.total === item.total) + 1,
  }));
}
