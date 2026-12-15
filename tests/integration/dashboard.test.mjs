import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { startDashboard } from '../../dashboard-2d/web/app.mjs';
import { createDashboardLoader } from '../../dashboard-2d/web/core/loader.mjs';

const fixture = JSON.parse(readFileSync(new URL('../fixtures/dashboard.json', import.meta.url), 'utf8'));
const geometry = JSON.parse(readFileSync(new URL('../fixtures/countries.geo.json', import.meta.url), 'utf8'));
const settle = () => new Promise(resolve => setImmediate(resolve));
function deferred() {
  let resolve;
  const promise = new Promise(done => { resolve = done; });
  return { promise, resolve };
}

// Only the DOM boundary is recorded; loader, store, query and feature models are real.
function setup(fetchImpl) {
  const models = {};
  const mounts = {};
  let writes = 0;
  class Slot extends EventTarget {
    nodeType = 1;
    hidden = false;
    classList = { add() {}, remove() {} };
    setAttribute() {}
    focus() { this.focused = true; }
    set textContent(value) { this.text = value; writes++; }
    get textContent() { return this.text; }
  }
  const roots = { status: new Slot(), retryData: new Slot() };
  for (const id of ['f1', 'f2', 'f3', 'f4', 'f5']) {
    roots[id] = ['f2', 'f3'].includes(id) ? { controls: new Slot(), content: new Slot() } : new Slot();
    mounts[id] = () => ({ render(model) { models[id] = model; }, destroy() {} });
  }
  const app = startDashboard(roots, { loader: createDashboardLoader({ fetchImpl }), mounts });
  return { app, roots, models, writes: () => writes };
}
const respond = url => Response.json(url.endsWith('dashboard.json') ? fixture : geometry);

function selectExample(app) {
  app.dispatch({ type: 'SET_REGION', regionId: 'R' });
  app.dispatch({ type: 'SET_COUNTRY', countryId: 'A' });
  app.dispatch({ type: 'SET_DETAIL_YEAR', detailYear: 1995 });
}

test('analytical panels render while geometry is pending, then survive map failure and retry', async t => {
  const map = deferred();
  let mapCalls = 0;
  let dataCalls = 0;
  const { app, models } = setup(url => {
    if (url.endsWith('dashboard.json')) { dataCalls++; return Response.json(fixture); }
    return ++mapCalls === 1 ? map.promise : Response.json(geometry);
  });
  t.after(() => app.destroy());
  await settle();
  selectExample(app);
  assert.equal(models.f4.rows.find(row => row.selected).incidents, 24);
  assert.equal(models.f2.geometryState, 'loading');
  const series = models.f5.series;
  map.resolve(new Response('', { status: 503 }));
  await app.ready;
  assert.equal(models.f2.geometryState, 'error');
  assert.equal(models.f4.rows.find(row => row.selected).incidents, 24);
  assert.strictEqual(models.f5.series, series);
  app.dispatch({ type: 'RETRY', target: 'geometry' });
  await settle();
  assert.equal(models.f2.geometryState, 'ready');
  assert.equal(models.f4.rows.find(row => row.selected).incidents, 24);
  assert.strictEqual(models.f5.series, series);
  assert.equal(dataCalls, 1);
  assert.equal(mapCalls, 2);
});

test('JSON failure clears old answers and the dashboard retry control restores real data', async t => {
  let fail = false;
  const { app, models, roots } = setup(url => fail && url.endsWith('dashboard.json')
    ? new Response('{ broken') : respond(url));
  t.after(() => app.destroy());
  await app.ready;
  selectExample(app);
  fail = true;
  app.dispatch({ type: 'RETRY', target: 'data' });
  assert.equal(models.f4.kind, 'loading');
  assert.deepEqual(models.f5.series, []);
  await settle();
  assert.equal(models.f4.kind, 'error');
  assert.deepEqual(models.f3.tableRows, []);
  assert.deepEqual(models.f5.points, []);
  assert.equal(roots.retryData.hidden, false);
  fail = false;
  roots.retryData.dispatchEvent(new Event('click'));
  assert.equal(roots.f1.focused, true);
  await settle();
  assert.equal(models.f4.kind, 'ready');
  assert.deepEqual(models.f5.series.map(row => row.incidents), [23, null, 24, 27]);
  assert.equal(app.getSnapshot().globalTotal.total, 74);
  assert.equal(roots.retryData.hidden, true);
});

test('an older data response cannot replace the results of a retry', async t => {
  const old = deferred();
  let calls = 0;
  const { app, models } = setup(url => url.endsWith('dashboard.json') && ++calls === 1
    ? old.promise : respond(url));
  t.after(() => app.destroy());
  app.dispatch({ type: 'RETRY', target: 'data' });
  await settle();
  selectExample(app);
  old.resolve(new Response('{ broken'));
  await app.ready;
  assert.equal(models.f4.rows.find(row => row.selected).incidents, 24);
  assert.equal(app.getSnapshot().loadState, 'ready');
});

test('detail changes share the current calendar and publish one coherent status update', async t => {
  const { app, models, roots, writes } = setup(respond);
  t.after(() => app.destroy());
  await app.ready;
  selectExample(app);
  const series = models.f5.series;
  const before = writes();
  app.dispatch({ type: 'SET_DETAIL_YEAR', detailYear: 1993 });
  assert.equal(writes() - before, 1);
  assert.strictEqual(models.f5.series, series);
  assert.equal(models.f4.rows.find(row => row.selected).incidents, null);
  assert.match(roots.status.textContent, /1993: No observation available/);
  const unchanged = writes();
  app.dispatch({ type: 'SET_DETAIL_YEAR', detailYear: 1993 });
  assert.equal(writes(), unchanged);
});

test('destroy ignores pending responses and removes retry listeners before a remount', async () => {
  const pending = deferred();
  let dataCalls = 0;
  const { app, roots, models, writes } = setup(url => {
    if (url.endsWith('dashboard.json')) { dataCalls++; return pending.promise; }
    return respond(url);
  });
  app.destroy();
  const before = writes();
  pending.resolve(Response.json(fixture));
  await app.ready;
  roots.retryData.dispatchEvent(new Event('click'));
  app.dispatch({ type: 'RESET' });
  assert.equal(dataCalls, 1);
  assert.equal(writes(), before);
  assert.equal(models.f4.kind, 'loading');
});

test('invalid range recovery restores the selected country without stale geometry answers', async t => {
  const { app, models, roots } = setup(respond);
  t.after(() => app.destroy());
  await app.ready;
  selectExample(app);
  app.dispatch({ type: 'SET_PERIOD', startYear: 1995, endYear: 1992 });
  assert.equal(roots.f2.content.hidden, true);
  assert.equal(models.f4.kind, 'invalid');
  assert.deepEqual(models.f5.series, []);
  app.dispatch({ type: 'SET_PERIOD', startYear: 1992, endYear: 1994 });
  assert.equal(roots.f2.content.hidden, false);
  assert.equal(models.f4.kind, 'ready');
  assert.equal(models.f5.detail, null);
  assert.equal(app.getSnapshot().state.countryId, 'A');
  assert.deepEqual(models.f5.series.map(row => row.incidents), [8, null, 12]);
});
