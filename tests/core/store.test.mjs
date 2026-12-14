import { test } from 'node:test';
import assert from 'node:assert/strict';

import { createStore } from '../../dashboard-2d/web/core/store.mjs';
import { sampleData } from './sample-data.mjs';

const DEFAULTS = { regionId: null, countryId: null, startYear: 1992, endYear: 1995, detailYear: null };

/** A ready store after running a list of actions. */
function ready(...actions) {
  const store = createStore();
  store.setData(sampleData());
  actions.forEach(store.dispatch);
  return store;
}
const region = (regionId) => ({ type: 'SET_REGION', regionId });
const country = (countryId) => ({ type: 'SET_COUNTRY', countryId });
const period = (startYear, endYear) => ({ type: 'SET_PERIOD', startYear, endYear });
const detail = (detailYear) => ({ type: 'SET_DETAIL_YEAR', detailYear });
const EXAMPLE = [region('R'), country('A'), detail(1995)];

test('before data is ready: loading, no values, filter actions ignored', () => {
  const store = createStore();
  store.dispatch(region('R'));
  const snapshot = store.getSnapshot();
  assert.equal(snapshot.loadState, 'loading');
  assert.equal(snapshot.state, null);
  assert.equal(snapshot.globalTotal, null);
  assert.deepEqual(snapshot.countrySummaries, []);
});

test('setData opens the full period, all regions and all countries', () => {
  const snapshot = ready().getSnapshot();
  assert.equal(snapshot.loadState, 'ready');
  assert.deepEqual(snapshot.state, DEFAULTS);
  assert.equal(snapshot.globalTotal.total, 74);
  assert.equal(snapshot.countries.length, 3);
});

test('selecting B changes only countryId; ranks and region stay', () => {
  const store = ready(...EXAMPLE);
  const before = store.getSnapshot();
  store.dispatch(country('B'));
  const after = store.getSnapshot();
  assert.deepEqual(after.state, { ...before.state, countryId: 'B' });
  assert.deepEqual(after.countrySummaries, before.countrySummaries);
  assert.deepEqual(after.regionTotals, before.regionTotals);
});

test('selecting all countries keeps the region and detail year', () => {
  const { state } = ready(...EXAMPLE, country(null)).getSnapshot();
  assert.deepEqual(state, { ...DEFAULTS, regionId: 'R', detailYear: 1995 });
});

test('switching R to S clears A with a reason; period and detail year stay', () => {
  const { state, notice } = ready(...EXAMPLE, region('S')).getSnapshot();
  assert.deepEqual(state, { ...DEFAULTS, regionId: 'S', detailYear: 1995 });
  assert.deepEqual(notice, { code: 'COUNTRY_CLEARED', countryId: 'A', regionId: 'S' });
});

test('switching to a region that contains the selected country keeps it', () => {
  for (const regionId of ['R', null]) {
    const { state, notice } = ready(country('A'), region(regionId)).getSnapshot();
    assert.equal(state.countryId, 'A');
    assert.equal(notice, null);
  }
});

test('period 1992-1994 clears detail year 1995 and keeps A selected', () => {
  const { state, notice } = ready(...EXAMPLE, period(1992, 1994)).getSnapshot();
  assert.deepEqual(state, { ...DEFAULTS, regionId: 'R', countryId: 'A', endYear: 1994 });
  assert.deepEqual(notice, { code: 'DETAIL_YEAR_CLEARED', detailYear: 1995 });
});

test('the notice disappears after the next action', () => {
  assert.equal(ready(...EXAMPLE, region('S'), country('C')).getSnapshot().notice, null);
});

test('detail year 1993 is valid without data and does not change the period', () => {
  const { state } = ready(...EXAMPLE, detail(1993)).getSnapshot();
  assert.deepEqual(state, { ...DEFAULTS, regionId: 'R', countryId: 'A', detailYear: 1993 });
});

test('a reversed or out-of-source range sets rangeError and keeps the previous filters', () => {
  for (const [start, end, code] of [[1995, 1992, 'REVERSED'], [1980, 1995, 'OUT_OF_RANGE'], [1992, 2020, 'OUT_OF_RANGE']]) {
    const store = ready(...EXAMPLE);
    const before = store.getSnapshot();
    store.dispatch(period(start, end));
    const after = store.getSnapshot();
    assert.deepEqual(after.rangeError, { code, startYear: start, endYear: end });
    assert.deepEqual(after.state, before.state);
    assert.equal(after.loadState, 'ready');
  }
});

test('a valid period clears rangeError', () => {
  assert.equal(ready(period(1995, 1992), period(1992, 1994)).getSnapshot().rangeError, null);
});

test('RESET returns to the initial state', () => {
  const snapshot = ready(...EXAMPLE, period(1995, 1992), { type: 'RESET' }).getSnapshot();
  assert.deepEqual(snapshot.state, DEFAULTS);
  assert.deepEqual(snapshot, ready().getSnapshot());
});

test('malformed IDs, years or actions are rejected without changing state', () => {
  const bad = [
    region('X'), region(undefined), country('X'), country('C'),
    detail(2001), detail('1995'), period('1992', '1995'), { type: 'SET_HOVER' },
  ];
  for (const action of bad) {
    const store = ready(region('R'));
    const before = store.getSnapshot();
    assert.throws(() => store.dispatch(action), RangeError, JSON.stringify(action));
    assert.equal(store.getSnapshot(), before);
  }
});

test('a load failure clears previous answers', () => {
  const store = ready(...EXAMPLE);
  store.setLoadError();
  const snapshot = store.getSnapshot();
  assert.equal(snapshot.loadState, 'error');
  assert.equal(snapshot.state, null);
  assert.equal(snapshot.globalTotal, null);
  assert.deepEqual(snapshot.activeRows, []);
  assert.deepEqual(snapshot.annualTotals, []);
});

test('RETRY for data returns to loading and requests a reload', () => {
  const calls = [];
  const store = createStore({ onRetry: (target) => calls.push(target) });
  store.setLoadError();
  store.dispatch({ type: 'RETRY' });
  assert.equal(store.getSnapshot().loadState, 'loading');
  assert.deepEqual(calls, ['data']);
});

test('geometry failure and geometry RETRY do not affect the data', () => {
  const calls = [];
  const store = createStore({ onRetry: (target) => calls.push(target) });
  store.setData(sampleData());
  store.dispatch(country('A'));
  store.setGeometryState('error');
  assert.equal(store.getSnapshot().geometryState, 'error');
  assert.equal(store.getSnapshot().globalTotal.total, 74);
  store.dispatch({ type: 'RETRY', target: 'geometry' });
  assert.equal(store.getSnapshot().geometryState, 'loading');
  assert.equal(store.getSnapshot().state.countryId, 'A');
  assert.deepEqual(calls, ['geometry']);
});

test('subscribe receives the latest snapshot and can be stopped', () => {
  const store = ready();
  const seen = [];
  const stop = store.subscribe((snapshot) => seen.push(snapshot.state.countryId));
  store.dispatch(country('A'));
  stop();
  store.dispatch(country('B'));
  assert.deepEqual(seen, ['A']);
});

test('setGeometryState stores geometry when ready and clears it on failure', () => {
  const store = ready();
  const geometry = { type: 'FeatureCollection', features: [] };
  store.setGeometryState('ready', geometry);
  assert.equal(store.getSnapshot().geometry, geometry);
  store.setGeometryState('error');
  assert.equal(store.getSnapshot().geometry, null);
});
