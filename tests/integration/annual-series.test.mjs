import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { createStore } from '../../dashboard-2d/web/core/store.mjs';
import { deriveDashboardModels } from '../../dashboard-2d/web/app.mjs';

const fixture = JSON.parse(readFileSync(new URL('../fixtures/dashboard.json', import.meta.url), 'utf8'));
function example() {
  const store = createStore();
  store.setData(structuredClone(fixture));
  store.dispatch({ type: 'SET_REGION', regionId: 'R' });
  store.dispatch({ type: 'SET_COUNTRY', countryId: 'A' });
  store.dispatch({ type: 'SET_DETAIL_YEAR', detailYear: 1995 });
  return store;
}

test('country detail uses the annual observation, not the period total', () => {
  const store = example();
  const models = deriveDashboardModels(store.getSnapshot());
  assert.equal(models.f4.kind, 'ready');
  assert.equal(models.f4.rows.find(row => row.selected).incidents, 24);
  assert.equal(models.f5.detail.incidents, 24);
  assert.deepEqual(models.f5.series.map(row => row.incidents), [8, null, 12, 24]);
  assert.equal(models.f3.tableRows.find(row => row.countryId === 'A').total, 44);
  assert.match(models.announcement, /1995: 24 recorded incidents/);
});

test('all-country and global scopes use query totals without narrowing country rankings', () => {
  const store = example();
  store.dispatch({ type: 'SET_COUNTRY', countryId: null });
  let models = deriveDashboardModels(store.getSnapshot());
  assert.equal(models.f4.scope, 'region');
  assert.deepEqual(models.f5.series.map(row => row.incidents), [23, null, 17, 24]);
  assert.deepEqual(models.f3.tableRows.map(row => row.total), [44, 20]);
  store.dispatch({ type: 'RESET' });
  models = deriveDashboardModels(store.getSnapshot());
  assert.deepEqual(models.f5.series.map(row => row.incidents), [23, null, 24, 27]);
  assert.equal(models.f4.scope, 'global');
  assert.equal(models.f5.detail, null);
  assert.deepEqual(store.getSnapshot().regionTotals.map(row => row.total), [64, 10]);
});

test('selecting B preserves comparison context and distinguishes zero from a missing year', () => {
  const store = example();
  const before = deriveDashboardModels(store.getSnapshot());
  store.dispatch({ type: 'SET_COUNTRY', countryId: 'B' });
  const models = deriveDashboardModels(store.getSnapshot());
  assert.equal(models.f4.rows.find(row => row.selected).incidents, 0);
  assert.equal(models.f5.detail.incidents, 0);
  assert.equal(models.f5.change, -15);
  assert.deepEqual(models.f3.tableRows.map(row => [row.countryId, row.total, row.rank]),
    before.f3.tableRows.map(row => [row.countryId, row.total, row.rank]));
  assert.deepEqual(models.f2.legend, before.f2.legend);
  assert.equal(store.getSnapshot().state.regionId, 'R');
  assert.deepEqual([store.getSnapshot().state.startYear, store.getSnapshot().state.endYear], [1992, 1995]);
});

test('a missing detail year has no point or line bridging the gap', () => {
  const store = example();
  store.dispatch({ type: 'SET_DETAIL_YEAR', detailYear: 1993 });
  const models = deriveDashboardModels(store.getSnapshot());
  assert.equal(models.f4.rows.find(row => row.selected).incidents, null);
  assert.deepEqual(models.f5.detail, { year: 1993, incidents: null });
  assert.deepEqual(models.f5.points.map(row => row.year), [1992, 1994, 1995]);
  assert.deepEqual(models.f5.lineSegments.map(rows => rows.map(row => row.year)), [[1994, 1995]]);
});

test('region changes clear incompatible country selection but preserve the detail year', () => {
  const store = example();
  store.dispatch({ type: 'SET_REGION', regionId: 'S' });
  const models = deriveDashboardModels(store.getSnapshot());
  assert.equal(store.getSnapshot().state.countryId, null);
  assert.equal(store.getSnapshot().state.detailYear, 1995);
  assert.deepEqual(models.f5.series.map(row => row.incidents), [null, null, 7, 3]);
  assert.equal(models.f4.rows.find(row => row.selected).incidents, 3);
  assert.match(models.announcement, /country selection.*cleared/i);
  store.dispatch({ type: 'SET_COUNTRY', countryId: 'C' });
  store.dispatch({ type: 'SET_DETAIL_YEAR', detailYear: 1992 });
  const country = deriveDashboardModels(store.getSnapshot());
  assert.equal(country.f4.rows.find(row => row.selected).incidents, null);
  assert.equal(country.f3.tableRows.find(row => row.countryId === 'C').total, 10);
});

test('period restriction clears the old detail and retains ties from shared ranking', () => {
  const store = example();
  store.dispatch({ type: 'SET_PERIOD', startYear: 1992, endYear: 1994 });
  const models = deriveDashboardModels(store.getSnapshot());
  assert.equal(store.getSnapshot().state.countryId, 'A');
  assert.equal(models.f5.detail, null);
  assert.deepEqual(models.f5.series.map(row => row.incidents), [8, null, 12]);
  assert.deepEqual(models.f3.tableRows.map(row => [row.total, row.rank]), [[20, 1], [20, 1]]);
  assert.match(models.announcement, /detail year.*cleared/i);
});

test('invalid periods clear analytical answers rather than retaining the last valid trend', () => {
  const store = example();
  store.dispatch({ type: 'SET_PERIOD', startYear: 1995, endYear: 1992 });
  const models = deriveDashboardModels(store.getSnapshot());
  assert.equal(models.f1.status, 'invalid-period');
  assert.equal(models.f4.kind, 'invalid');
  assert.deepEqual(models.f5.series, []);
  assert.deepEqual(models.f3.tableRows, []);
  assert.deepEqual(models.f2.regionList, []);
  assert.equal(models.f2.globalText, null);
  assert.match(models.announcement, /range is invalid/);
});

test('empty observations differ from a failed load and from an invalid period', () => {
  const store = createStore();
  const data = structuredClone(fixture);
  data.rows = [];
  data.meta.totalIncidents = 0;
  store.setData(data);
  let models = deriveDashboardModels(store.getSnapshot());
  assert.equal(models.f5.status, 'no-observations');
  assert.deepEqual(models.f5.points, []);
  assert.equal(models.f4.kind, 'ready');
  assert.ok(models.f4.rows.every(row => row.incidents === null));
  assert.match(models.announcement, /No observations available/);
  store.setLoadError();
  models = deriveDashboardModels(store.getSnapshot());
  assert.equal(models.f4.kind, 'error');
  assert.deepEqual(models.f5.series, []);
  assert.deepEqual(models.f3.tableRows, []);
  assert.match(models.announcement, /could not be loaded/);
});
