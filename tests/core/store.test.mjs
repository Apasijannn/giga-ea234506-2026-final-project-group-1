import { test } from 'node:test';
import assert from 'node:assert/strict';

import { createStore } from '../../dashboard-2d/web/core/store.mjs';
import { sampleData } from './sample-data.mjs';

const DEFAULTS = { regionId: null, countryId: null, startYear: 1992, endYear: 1995, detailYear: null };

/** Store siap pakai setelah menjalankan daftar aksi. */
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

test('sebelum data siap: loading, tanpa angka, aksi filter diabaikan', () => {
  const store = createStore();
  store.dispatch(region('R'));
  const snapshot = store.getSnapshot();
  assert.equal(snapshot.loadState, 'loading');
  assert.equal(snapshot.state, null);
  assert.equal(snapshot.globalTotal, null);
  assert.deepEqual(snapshot.countrySummaries, []);
});

test('setData membuka seluruh periode, semua wilayah, semua negara', () => {
  const snapshot = ready().getSnapshot();
  assert.equal(snapshot.loadState, 'ready');
  assert.deepEqual(snapshot.state, DEFAULTS);
  assert.equal(snapshot.globalTotal.total, 74);
  assert.equal(snapshot.countries.length, 3);
});

test('pilih B: hanya countryId berubah, peringkat dan wilayah tetap', () => {
  const store = ready(...EXAMPLE);
  const before = store.getSnapshot();
  store.dispatch(country('B'));
  const after = store.getSnapshot();
  assert.deepEqual(after.state, { ...before.state, countryId: 'B' });
  assert.deepEqual(after.countrySummaries, before.countrySummaries);
  assert.deepEqual(after.regionTotals, before.regionTotals);
});

test('pilih semua negara: wilayah dan tahun detail tetap', () => {
  const { state } = ready(...EXAMPLE, country(null)).getSnapshot();
  assert.deepEqual(state, { ...DEFAULTS, regionId: 'R', detailYear: 1995 });
});

test('ganti R ke S menghapus A dengan alasan, periode dan tahun detail tetap', () => {
  const { state, notice } = ready(...EXAMPLE, region('S')).getSnapshot();
  assert.deepEqual(state, { ...DEFAULTS, regionId: 'S', detailYear: 1995 });
  assert.deepEqual(notice, { code: 'COUNTRY_CLEARED', countryId: 'A', regionId: 'S' });
});

test('ganti ke wilayah yang memuat negara terpilih mempertahankannya', () => {
  for (const regionId of ['R', null]) {
    const { state, notice } = ready(country('A'), region(regionId)).getSnapshot();
    assert.equal(state.countryId, 'A');
    assert.equal(notice, null);
  }
});

test('periode 1992-1994 menghapus tahun detail 1995, A tetap dipilih', () => {
  const { state, notice } = ready(...EXAMPLE, period(1992, 1994)).getSnapshot();
  assert.deepEqual(state, { ...DEFAULTS, regionId: 'R', countryId: 'A', endYear: 1994 });
  assert.deepEqual(notice, { code: 'DETAIL_YEAR_CLEARED', detailYear: 1995 });
});

test('notice hilang setelah aksi berikutnya', () => {
  assert.equal(ready(...EXAMPLE, region('S'), country('C')).getSnapshot().notice, null);
});

test('tahun detail 1993 sah meski tanpa data, periode tidak berubah', () => {
  const { state } = ready(...EXAMPLE, detail(1993)).getSnapshot();
  assert.deepEqual(state, { ...DEFAULTS, regionId: 'R', countryId: 'A', detailYear: 1993 });
});

test('rentang terbalik atau di luar sumber: rangeError, filter lama tetap berlaku', () => {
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

test('periode sah menghapus rangeError', () => {
  assert.equal(ready(period(1995, 1992), period(1992, 1994)).getSnapshot().rangeError, null);
});

test('RESET kembali ke kondisi awal', () => {
  const snapshot = ready(...EXAMPLE, period(1995, 1992), { type: 'RESET' }).getSnapshot();
  assert.deepEqual(snapshot.state, DEFAULTS);
  assert.deepEqual(snapshot, ready().getSnapshot());
});

test('ID, tahun, atau aksi cacat ditolak tanpa mengubah state', () => {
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

test('gagal muat mengosongkan jawaban lama', () => {
  const store = ready(...EXAMPLE);
  store.setLoadError();
  const snapshot = store.getSnapshot();
  assert.equal(snapshot.loadState, 'error');
  assert.equal(snapshot.state, null);
  assert.equal(snapshot.globalTotal, null);
  assert.deepEqual(snapshot.activeRows, []);
});

test('RETRY data kembali ke loading dan meminta muat ulang', () => {
  const calls = [];
  const store = createStore({ onRetry: (target) => calls.push(target) });
  store.setLoadError();
  store.dispatch({ type: 'RETRY' });
  assert.equal(store.getSnapshot().loadState, 'loading');
  assert.deepEqual(calls, ['data']);
});

test('geometri gagal dan RETRY geometri tidak mengganggu data', () => {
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

test('subscribe menerima snapshot terbaru dan bisa dihentikan', () => {
  const store = ready();
  const seen = [];
  const stop = store.subscribe((snapshot) => seen.push(snapshot.state.countryId));
  store.dispatch(country('A'));
  stop();
  store.dispatch(country('B'));
  assert.deepEqual(seen, ['A']);
});

test('setGeometryState menyimpan geometri saat siap dan mengosongkannya saat gagal', () => {
  const store = ready();
  const geometry = { type: 'FeatureCollection', features: [] };
  store.setGeometryState('ready', geometry);
  assert.equal(store.getSnapshot().geometry, geometry);
  store.setGeometryState('error');
  assert.equal(store.getSnapshot().geometry, null);
});
