function isCalendarYear(value) {
  return Number.isInteger(value) && value >= 1 && value <= 9999;
}

/**
 * Complete the active query's annual totals once for both F4 and F5.
 * Each total is { year, incidents }; an absent row or null count is unobserved.
 */
export function buildAnnualSeries({ startYear, endYear, annualTotals } = {}) {
  const invalid = { status: 'invalid-input', series: [] };
  if (!isCalendarYear(startYear) || !isCalendarYear(endYear) || startYear > endYear ||
      !Array.isArray(annualTotals)) {
    return invalid;
  }

  const totalsByYear = new Map();
  for (const row of annualTotals) {
    const { year, incidents } = row ?? {};
    if (!isCalendarYear(year) || totalsByYear.has(year) ||
        (incidents !== null && (!Number.isSafeInteger(incidents) || incidents < 0))) {
      return invalid;
    }
    totalsByYear.set(year, incidents);
  }

  const series = [];
  let hasObservations = false;
  for (let year = startYear; year <= endYear; year += 1) {
    const incidents = totalsByYear.get(year) ?? null;
    series.push({ year, incidents });
    if (incidents !== null) hasObservations = true;
  }

  return { status: hasObservations ? 'ready' : 'no-observations', series };
}

/** Derive F5 chart data from the same completed annualSeries used by F4. */
export function deriveModel({ annualSeries, detailYear = null }) {
  const { status, series } = annualSeries;
  const points = [];
  const lineSegments = [];
  const gapYears = [];
  let run = [];
  let maximum = null;
  let detail = null;

  for (const point of series) {
    const { year, incidents } = point;
    if (year === detailYear) detail = point;
    if (incidents === null) {
      gapYears.push(year);
      if (run.length > 1) lineSegments.push(run);
      run = [];
      continue;
    }

    points.push(point);
    run.push(point);
    if (maximum === null || incidents > maximum.incidents) {
      maximum = { incidents, years: [year] };
    } else if (incidents === maximum.incidents) {
      maximum.years.push(year);
    }
  }
  if (run.length > 1) lineSegments.push(run);

  const start = series[0] ?? null;
  const end = series.at(-1) ?? null;
  const change = series.length > 1 && start.incidents !== null && end.incidents !== null
    ? end.incidents - start.incidents
    : null;

  return { status, series, points, lineSegments, gapYears, start, end, change, maximum, detail };
}
