import assert from 'node:assert/strict';
import test from 'node:test';
import { buildAnnualSeries, deriveModel } from '../../dashboard-2d/web/features/temporal-analysis/model.mjs';

const period = { startYear: 1992, endYear: 1995 };
const countryA = [
  { year: 1992, incidents: 8 },
  { year: 1994, incidents: 12 },
  { year: 1995, incidents: 24 },
];
const countryB = [
  { year: 1992, incidents: 15 },
  { year: 1994, incidents: 5 },
  { year: 1995, incidents: 0 },
];
const countryC = [{ year: 1994, incidents: 7 }, { year: 1995, incidents: 3 }];

function model(annualTotals, range = period, detailYear = null) {
  return deriveModel({ annualSeries: buildAnnualSeries({ ...range, annualTotals }), detailYear });
}

function counts(series) {
  return series.map(({ incidents }) => incidents);
}

test('completes the inclusive calendar without bridging a missing observation', () => {
  const trend = model(countryA);
  assert.equal(trend.status, 'ready');
  assert.deepEqual(trend.series.map(({ year }) => year), [1992, 1993, 1994, 1995]);
  assert.deepEqual(counts(trend.series), [8, null, 12, 24]);
  assert.deepEqual(trend.gapYears, [1993]);
  assert.deepEqual(trend.lineSegments.map(segment => segment.map(({ year }) => year)), [[1994, 1995]]);
  assert.deepEqual(trend.points.map(({ year }) => year), [1992, 1994, 1995]);
  assert.deepEqual(trend.start, { year: 1992, incidents: 8 });
  assert.deepEqual(trend.end, { year: 1995, incidents: 24 });
  assert.equal(trend.change, 16);
  assert.deepEqual(trend.maximum, { incidents: 24, years: [1995] });
});

test('preserves an explicit zero as a point, endpoint, and selected detail', () => {
  const trend = model(countryB, period, 1995);
  assert.deepEqual(counts(trend.series), [15, null, 5, 0]);
  assert.deepEqual(counts(trend.points), [15, 5, 0]);
  assert.equal(trend.change, -15);
  assert.deepEqual(trend.maximum, { incidents: 15, years: [1992] });
  assert.deepEqual(trend.detail, { year: 1995, incidents: 0 });
});

test('does not move either endpoint when its observation is missing', () => {
  const missingStart = model(countryC, period, 1992);
  assert.deepEqual(counts(missingStart.series), [null, null, 7, 3]);
  assert.deepEqual(missingStart.detail, { year: 1992, incidents: null });
  assert.equal(missingStart.change, null);
  const missingEnd = model(countryA, { startYear: 1992, endYear: 1993 });
  assert.deepEqual(counts(missingEnd.series), [8, null]);
  assert.equal(missingEnd.change, null);
});

test('a single observed year produces a point but no line or change', () => {
  const trend = model(countryA, { startYear: 1994, endYear: 1994 });
  assert.deepEqual(counts(trend.points), [12]);
  assert.deepEqual(trend.lineSegments, []);
  assert.equal(trend.change, null);
  assert.deepEqual(trend.maximum, { incidents: 12, years: [1994] });
});

test('reports all tied maxima, including a series whose observed values are all zero', () => {
  const range = { startYear: 1992, endYear: 1993 };
  for (const incidents of [0, 4]) {
    const trend = model([{ year: 1993, incidents }, { year: 1992, incidents }], range);
    assert.equal(trend.status, 'ready');
    assert.equal(trend.change, 0);
    assert.deepEqual(trend.maximum, { incidents, years: [1992, 1993] });
  }
});

test('distinguishes a valid calendar with no observations from an invalid range', () => {
  const empty = model([{ year: 1994, incidents: null }]);
  assert.equal(empty.status, 'no-observations');
  assert.deepEqual(counts(empty.series), [null, null, null, null]);
  assert.deepEqual(empty.points, []);
  assert.deepEqual(empty.lineSegments, []);
  assert.equal(empty.maximum, null);
  assert.equal(empty.change, null);
  const invalid = model(countryA, { startYear: 1995, endYear: 1992 });
  assert.equal(invalid.status, 'invalid-input');
  assert.deepEqual(invalid.series, []);
  assert.equal(invalid.maximum, null);
  assert.equal(invalid.change, null);
});

test('rejects malformed ranges and annual totals instead of silently treating them as missing', () => {
  for (const startYear of [1992.5, '1992', NaN, -1, Number.MAX_SAFE_INTEGER]) {
    assert.equal(model(countryA, { ...period, startYear }).status, 'invalid-input');
  }
  for (const totals of [null, [null], [{ year: 1994 }], [{ year: '1994', incidents: 1 }],
    [{ year: 1994, incidents: -1 }], [{ year: 1994, incidents: 0.5 }], [{ year: 1994, incidents: '12' }],
    [{ year: 1994, incidents: 1 }, { year: 1994, incidents: 2 }]]) {
    assert.equal(model(totals).status, 'invalid-input');
  }
});

test('an unselected or out-of-range detail year does not suppress the trend', () => {
  for (const detailYear of [null, 1991, 1996, '1995']) {
    const trend = model(countryA, period, detailYear);
    assert.equal(trend.status, 'ready');
    assert.equal(trend.detail, null);
    assert.equal(trend.change, 16);
  }
});

test('reuses the shared F4 calendar without mutating input or changing repeated results', () => {
  const totals = Object.freeze(countryA.map(row => Object.freeze({ ...row })).reverse());
  const input = Object.freeze({ ...period, annualTotals: totals });
  const annualSeries = buildAnnualSeries(input);
  assert.deepEqual(buildAnnualSeries(input), annualSeries);
  annualSeries.series.forEach(Object.freeze);
  Object.freeze(annualSeries.series);
  const snapshot = Object.freeze({ annualSeries: Object.freeze(annualSeries), detailYear: 1994 });
  const trend = deriveModel(snapshot);
  assert.strictEqual(trend.series, annualSeries.series);
  assert.deepEqual(deriveModel(snapshot), trend);
  assert.deepEqual(totals, [...countryA].reverse());
});
