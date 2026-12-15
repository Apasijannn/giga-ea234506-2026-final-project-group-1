import assert from 'node:assert/strict';
import test from 'node:test';
import { createDashboardLoader } from '../../dashboard-2d/web/core/loader.mjs';

// Synthetic responses exercise the loader without shipping data or making network calls.
function dataset(count = 8) {
  return {
    meta: { schemaVersion: 1, source: 'Synthetic', release: 'test', yearMin: 1992, yearMax: 1995,
      coveredYears: [1992, 1995], totalIncidents: count, classBreaks: [1, 21] },
    regions: [{ regionId: 'R', label: 'Region R' }],
    countries: [{ countryId: 'A', regionId: 'R', label: 'Country A', geometryId: 'geo-a' },
      { countryId: 'B', regionId: 'R', label: 'Country B', geometryId: null }],
    rows: [{ year: 1992, regionId: 'R', countryId: 'A', incidents: count },
      { year: 1995, regionId: 'R', countryId: 'B', incidents: 0 }],
  };
}

function geometry() {
  const polygon = [[[0, 0], [1, 0], [1, 1], [0, 0]]];
  return { type: 'FeatureCollection', features: [
    { type: 'Feature', id: 'geo-a', geometry: { type: 'Polygon', coordinates: polygon } },
    { type: 'Feature', id: 'geo-extra', geometry: { type: 'MultiPolygon', coordinates: [polygon] } },
  ] };
}

const json = (value, status = 200) => Response.json(value, { status });
function deferred() {
  let resolve;
  const promise = new Promise(done => { resolve = done; });
  return { promise, resolve };
}

test('resolves both production assets relative to the loader module', async () => {
  const calls = [];
  const loader = createDashboardLoader({ fetchImpl: async url => {
    calls.push(url);
    return json(url.endsWith('dashboard.json') ? dataset() : geometry());
  } });
  assert.equal((await loader.loadData()).status, 'ready');
  assert.equal((await loader.loadGeometry()).status, 'ready');
  assert.deepEqual(calls, ['dashboard.json', 'countries.geo.json'].map(file =>
    new URL(`../../dashboard-2d/web/data/${file}`, import.meta.url).href));
});

test('analytical data is available while geometry is pending and survives map failure and retry', async () => {
  const map = deferred();
  let dataCalls = 0;
  let mapCalls = 0;
  const loader = createDashboardLoader({ fetchImpl: url => {
    if (url.endsWith('dashboard.json')) { dataCalls += 1; return json(dataset()); }
    return ++mapCalls === 1 ? map.promise : json(geometry());
  } });
  const mapResult = loader.loadGeometry();
  const result = await loader.loadData();
  assert.equal(result.status, 'ready');
  assert.equal(result.value.countries[1].geometryId, null);
  assert.equal(result.value.rows[1].incidents, 0);
  assert.equal(result.value.rows.some(({ year }) => year === 1993), false);
  map.resolve(json({}, 503));
  assert.deepEqual(await mapResult, { status: 'error', reason: 'http', httpStatus: 503 });
  assert.deepEqual(await loader.loadGeometry(), { status: 'ready', value: geometry() });
  assert.equal(dataCalls, 1);
});

for (const [reason, respond] of [
  ['network', () => { throw new TypeError('Network unavailable'); }],
  ['http', () => json({}, 404)],
  ['json', () => new Response('{ broken')],
  ['schema-version', () => { const value = dataset(); value.meta.schemaVersion = 2; return json(value); }],
  ['invalid-data', () => json({})],
]) {
  test(`reports ${reason} without falling back to previous data or fixtures`, async () => {
    let call = 0;
    const loader = createDashboardLoader({ fetchImpl: () => ++call === 1 ? json(dataset()) : call === 2 ? respond() : json(dataset(9)) });
    assert.equal((await loader.loadData()).status, 'ready');
    const failed = await loader.loadData();
    assert.equal(failed.status, 'error');
    assert.equal(failed.reason, reason);
    assert.equal('value' in failed, false);
    assert.equal((await loader.loadData()).value.meta.totalIncidents, 9);
  });
}

test('rejects malformed metadata, broken references, duplicate rows and invalid counts', async () => {
  for (const mutate of [
    d => { d.meta.yearMin = 1996; },
    d => { d.meta.coveredYears = [1992, 1992]; },
    d => { d.meta.coveredYears = [1991, 1995]; },
    d => { d.meta.source = ' '; },
    d => { delete d.meta.release; },
    d => { d.meta.totalIncidents = 9; },
    d => { d.meta.classBreaks = [1, 21, 20]; },
    d => { d.regions.push(d.regions[0]); },
    d => { d.countries[0].regionId = 'missing'; },
    d => { delete d.countries[0].geometryId; },
    d => { d.rows.push(d.rows[0]); },
    d => { d.rows[0].incidents = null; },
    d => { d.rows[0].incidents = '8'; },
    d => { d.rows[0].incidents = -8; },
    d => { d.rows[0].year = 1993; },
    d => { d.rows[0].countryId = 'missing'; },
  ]) {
    const value = dataset();
    mutate(value);
    const loader = createDashboardLoader({ fetchImpl: () => json(value) });
    assert.deepEqual(await loader.loadData(), { status: 'error', reason: 'invalid-data' });
  }
});

test('rejects malformed GeoJSON independently of analytical data', async () => {
  for (const value of [{ type: 'FeatureCollection' },
    { type: 'FeatureCollection', features: [{ ...geometry().features[0], geometry: { type: 'Polygon', coordinates: [[[]]] } }] },
    { type: 'FeatureCollection', features: [geometry().features[0], geometry().features[0]] }]) {
    const loader = createDashboardLoader({ fetchImpl: () => json(value) });
    assert.deepEqual(await loader.loadGeometry(), { status: 'error', reason: 'invalid-geometry' });
  }
});

for (const asset of ['loadData', 'loadGeometry']) {
  test(`${asset} discards an older response that finishes after a retry`, async () => {
    for (const oldResponse of [json(asset === 'loadData' ? dataset(8) : geometry()), json({}, 503)]) {
      const old = deferred();
      let calls = 0;
      const next = asset === 'loadData' ? dataset(9) : { ...geometry(), features: [] };
      const loader = createDashboardLoader({ fetchImpl: () => ++calls === 1 ? old.promise : json(next) });
      const first = loader[asset]();
      assert.deepEqual(await loader[asset](), { status: 'ready', value: next });
      old.resolve(oldResponse);
      assert.deepEqual(await first, { status: 'stale' });
    }
  });
}
