import { test } from 'node:test';
import assert from 'node:assert/strict';

import { runQuery } from '../../dashboard-2d/web/core/query.mjs';
import { sampleData } from './sample-data.mjs';

const ALL = { regionId: null, countryId: null, startYear: 1992, endYear: 1995, detailYear: null };
const query = (filters = {}, data = sampleData()) => runQuery(data, { ...ALL, ...filters });
const brief = (rows, id) => rows.map((r) => [r[id], r.total, r.rank]);

test('full-period totals: global 74, R 64, S 10', () => {
  const result = query();
  assert.equal(result.globalTotal.total, 74);
  assert.deepEqual(brief(result.regionTotals, 'regionId'), [['R', 64, 1], ['S', 10, 2]]);
});

test('country summaries sort descending with global ranks when all regions are active', () => {
  const { countrySummaries } = query();
  assert.deepEqual(brief(countrySummaries, 'countryId'), [['A', 44, 1], ['B', 20, 2], ['C', 10, 3]]);
  assert.ok(countrySummaries.every((r) => r.rankScope === null));
});

test('the region filter limits countries and rank scope, not region totals', () => {
  const { countrySummaries, regionTotals, globalTotal } = query({ regionId: 'S' });
  assert.deepEqual(brief(countrySummaries, 'countryId'), [['C', 10, 1]]);
  assert.equal(countrySummaries[0].rankScope, 'S');
  assert.deepEqual(brief(regionTotals, 'regionId'), [['R', 64, 1], ['S', 10, 2]]);
  assert.equal(globalTotal.total, 74);
});

test('selecting a country does not change summaries, region totals or the global total', () => {
  const { activeRows: a, annualTotals: before, ...without } = query({ regionId: 'R' });
  const { activeRows: b, annualTotals: after, ...withCountry } = query({ regionId: 'R', countryId: 'B' });
  assert.deepEqual(withCountry, without);
  assert.notDeepEqual(after, before);
});

test('inclusive range 1992-1994: A and B tie on 20 at rank 1', () => {
  const { countrySummaries, globalTotal } = query({ regionId: 'R', endYear: 1994 });
  assert.deepEqual(brief(countrySummaries, 'countryId'), [['A', 20, 1], ['B', 20, 1]]);
  assert.equal(globalTotal.total, 47);
});

test('the rank after a tie skips: 1, 1, 3', () => {
  const { countrySummaries } = query({ endYear: 1994 });
  assert.deepEqual(countrySummaries.map((r) => r.rank), [1, 1, 3]);
});

test('an explicit zero stays 0 and is ranked', () => {
  const b = query({ startYear: 1995 }).countrySummaries.find((r) => r.countryId === 'B');
  assert.deepEqual([b.total, b.status, b.rank], [0, 'complete', 3]);
});

test('a country without observations is null, unranked and last', () => {
  const { countrySummaries } = query({ endYear: 1992 });
  const last = countrySummaries.at(-1);
  assert.deepEqual([last.countryId, last.total, last.status, last.rank], ['C', null, 'unavailable', null]);
});

test('partial status reports how many covered years were observed', () => {
  const c = query().countrySummaries.find((r) => r.countryId === 'C');
  assert.deepEqual([c.status, c.observedYears, c.coveredYears], ['partial', 2, 3]);
});

test('region and global status follow the completeness of their countries', () => {
  const { regionTotals, globalTotal } = query();
  assert.deepEqual(regionTotals.map((r) => r.status), ['complete', 'partial']);
  assert.equal(globalTotal.status, 'partial');
});

test('a period with no covered years gives null, not zero', () => {
  const { countrySummaries, regionTotals, globalTotal } = query({ startYear: 1993, endYear: 1993 });
  for (const r of [...countrySummaries, ...regionTotals, globalTotal]) {
    assert.deepEqual([r.total, r.status], [null, 'unavailable']);
  }
});

test('a region without countries is unavailable', () => {
  const data = sampleData();
  data.regions.push({ regionId: 'T', label: 'Region T' });
  const t = query({}, data).regionTotals.find((r) => r.regionId === 'T');
  assert.deepEqual([t.total, t.status, t.rank], [null, 'unavailable', null]);
});

test('a summary row holds identity, period and null geometry', () => {
  const c = query().countrySummaries.find((r) => r.countryId === 'C');
  assert.deepEqual(c, {
    countryId: 'C', label: 'Country C', regionId: 'S', geometryId: null,
    startYear: 1992, endYear: 1995, total: 10, status: 'partial',
    observedYears: 2, coveredYears: 3, rank: 3, rankScope: null,
  });
});

test('activeRows follow the country, then the region, then global', () => {
  const sum = (rows) => rows.reduce((n, r) => n + r.incidents, 0);
  assert.equal(sum(query({ regionId: 'R', countryId: 'B' }).activeRows), 20);
  assert.equal(sum(query({ regionId: 'R' }).activeRows), 64);
  assert.equal(sum(query().activeRows), 74);
});

const totals = (filters) => query(filters).annualTotals.map((row) => [row.year, row.incidents]);

test('annualTotals has one row per observed year for the country, region or whole world', () => {
  assert.deepEqual(totals({ regionId: 'R', countryId: 'A' }), [[1992, 8], [1994, 12], [1995, 24]]);
  assert.deepEqual(totals({ regionId: 'R' }), [[1992, 23], [1994, 17], [1995, 24]]);
  assert.deepEqual(totals({}), [[1992, 23], [1994, 24], [1995, 27]]);
});

test('annualTotals works for a country when all regions are active', () => {
  assert.deepEqual(totals({ countryId: 'A', startYear: 1994, endYear: 1994 }), [[1994, 12]]);
});

test('annualTotals keeps an explicit zero and omits years without observations', () => {
  assert.deepEqual(totals({ countryId: 'B' }), [[1992, 15], [1994, 5], [1995, 0]]);
  assert.deepEqual(totals({ countryId: 'C' }), [[1994, 7], [1995, 3]]);
  assert.deepEqual(totals({ startYear: 1993, endYear: 1993 }), []);
});

test('annualTotals adds up to the period total of the same scope', () => {
  const sum = (rows) => rows.reduce((n, [, incidents]) => n + incidents, 0);
  assert.equal(sum(totals({})), query().globalTotal.total);
  assert.equal(sum(totals({ regionId: 'S' })), 10);
});

test('the query does not mutate its input', () => {
  const data = sampleData();
  query({ regionId: 'R' }, data);
  assert.deepEqual(data, sampleData());
});
