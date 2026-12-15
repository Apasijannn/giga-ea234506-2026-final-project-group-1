import { test } from 'node:test';
import assert from 'node:assert/strict';

import { createStore } from '../../dashboard-2d/web/core/store.mjs';
import { deriveModel } from '../../dashboard-2d/web/features/regional-explorer/model.mjs';
import { sampleData } from '../core/sample-data.mjs';
import { sampleGeometry } from './sample-geometry.mjs';

function modelAfter(actions = [], data = sampleData()) {
  const store = createStore();
  store.setData(data);
  store.setGeometryState('ready', sampleGeometry());
  actions.forEach(store.dispatch);
  return deriveModel(store.getSnapshot());
}
const region = (regionId) => ({ type: 'SET_REGION', regionId });
const country = (countryId) => ({ type: 'SET_COUNTRY', countryId });
const period = (startYear, endYear) => ({ type: 'SET_PERIOD', startYear, endYear });
const shape = (model, id) => model.shapes.find((s) => s.geometryId === id);
const fills = (model) => Object.fromEntries(model.shapes.map((s) => [s.geometryId, s.fill]));

test('colour classes follow the metadata breaks: A 44 in class 2, B 20 in class 1', () => {
  const model = modelAfter();
  assert.equal(shape(model, 'geo-a').fill, 'class-2');
  assert.equal(shape(model, 'geo-b').fill, 'class-1');
});

test('explicit zero and unavailable data use different fills', () => {
  assert.equal(shape(modelAfter([period(1995, 1995)]), 'geo-b').fill, 'zero');
  assert.equal(shape(modelAfter([period(1993, 1993)]), 'geo-b').fill, 'unavailable');
});

test('countries outside the active region are dimmed, without values or ranks', () => {
  const model = modelAfter([region('S')]);
  const a = shape(model, 'geo-a');
  assert.equal(a.fill, 'outside');
  assert.deepEqual(a.preview, ['Country A', 'Region R', 'Outside the active region']);
});

test('selecting B moves only the outline; every fill stays the same', () => {
  const before = modelAfter([region('R'), country('A')]);
  const after = modelAfter([region('R'), country('B')]);
  assert.deepEqual(fills(after), fills(before));
  assert.equal(before.selectedGeometryId, 'geo-a');
  assert.equal(after.selectedGeometryId, 'geo-b');
});

test('the preview holds name, region, period, total and rank for the active scope', () => {
  assert.deepEqual(shape(modelAfter([region('R')]), 'geo-b').preview, [
    'Country B', 'Region R', '1992–1995', '20 recorded incidents', 'Rank #2 in Region R',
  ]);
  assert.equal(shape(modelAfter(), 'geo-b').preview.at(-1), 'Rank #2 across all regions');
});

test('the preview for unavailable data mentions no value or rank', () => {
  assert.deepEqual(shape(modelAfter([period(1993, 1993)]), 'geo-a').preview, [
    'Country A', 'Region R', '1993', 'Data unavailable',
  ]);
});

test('a partial total states how many years were observed', () => {
  const data = sampleData();
  data.rows = data.rows.filter((r) => !(r.countryId === 'A' && r.year === 1992));
  assert.ok(shape(modelAfter([], data), 'geo-a').preview.includes('36 recorded incidents (2 of 3 covered years)'));
});

test('a shape missing from the data is unavailable, or outside when a region is active', () => {
  const x = shape(modelAfter(), 'geo-x');
  assert.equal(x.fill, 'unavailable');
  assert.deepEqual(x.preview, ['Shape X', 'No match in the source data']);
  assert.equal(shape(modelAfter([region('R')]), 'geo-x').fill, 'outside');
});

test('a country without geometry is still reported with its value', () => {
  assert.deepEqual(modelAfter().unmapped, [{ label: 'Country C', valueText: '10 incidents' }]);
  assert.deepEqual(modelAfter([region('R')]).unmapped, []);
});

test('a second country using the same shape is reported as unmapped, not overwritten', () => {
  const data = sampleData();
  data.countries[1].geometryId = 'geo-a';
  const model = modelAfter([], data);
  assert.equal(shape(model, 'geo-a').preview[0], 'Country A');
  assert.ok(model.unmapped.some((c) => c.label === 'Country B'));
});

test('legend: zero, each class, unavailable, outside; unchanged when filters change', () => {
  const { legend } = modelAfter();
  assert.deepEqual(legend, [
    { fill: 'zero', label: '0 (recorded zero)' },
    { fill: 'class-1', label: '1–20' },
    { fill: 'class-2', label: '21+' },
    { fill: 'unavailable', label: 'Data unavailable' },
    { fill: 'outside', label: 'Outside the active region' },
  ]);
  assert.deepEqual(modelAfter([region('S'), period(1995, 1995)]).legend, legend);
});

test('the region list is always complete, descending and states coverage', () => {
  const { regionList, globalText } = modelAfter([region('S')]);
  assert.deepEqual(regionList, [
    { label: 'Region R', valueText: '64 incidents', rankText: '#1', statusText: 'Complete data', active: false },
    { label: 'Region S', valueText: '10 incidents', rankText: '#2', statusText: 'Partial data', active: true },
  ]);
  assert.equal(globalText, '74 incidents');
});

test('tied regions share the same rank', () => {
  const data = sampleData();
  data.rows.push({ year: 1992, regionId: 'S', countryId: 'C', incidents: 54 });
  assert.deepEqual(modelAfter([], data).regionList.map((r) => r.rankText), ['#1', '#1']);
});

test('the text summary states period, scope and selection', () => {
  assert.equal(modelAfter([region('R')]).scopeText, '1992–1995 · Region R: 64 incidents');
  assert.equal(modelAfter().scopeText, '1992–1995 · All regions: 74 incidents');
  assert.equal(modelAfter([country('A')]).selectionText, 'Selected: Country A, 44 incidents.');
  assert.equal(modelAfter([country('C')]).selectionText, 'Selected: Country C, 10 incidents. No boundary available on the map.');
  assert.equal(modelAfter().selectionText, null);
});

test('geometry failure keeps the region list and the selection', () => {
  const store = createStore();
  store.setData(sampleData());
  store.setGeometryState('error');
  const model = deriveModel(store.getSnapshot());
  assert.equal(model.geometryState, 'error');
  assert.deepEqual(model.shapes, []);
  assert.deepEqual(model.unmapped, []);
  assert.equal(model.regionList.length, 2);
});

test('before data is ready the model holds no values', () => {
  const model = deriveModel(createStore().getSnapshot());
  assert.equal(model.loadState, 'loading');
  assert.deepEqual([model.shapes, model.regionList, model.legend], [[], [], []]);
});

test('a single incident uses the singular form', () => {
  const data = sampleData();
  data.rows = [{ year: 1992, regionId: 'R', countryId: 'A', incidents: 1 }];
  const model = modelAfter([country('A')], data);
  assert.equal(model.globalText, '1 incident');
  assert.equal(model.selectionText, 'Selected: Country A, 1 incident.');
  assert.ok(shape(model, 'geo-a').preview.includes('1 recorded incident (1 of 3 covered years)'));
});
