/**
 * Integrasi F3 dengan core/store.mjs + core/query.mjs asli (Dayyan) dan data fixture sintetis.
 * Membuktikan model F3 cocok dengan kontrak nyata, bukan hanya dengan snapshot tulisan tangan.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';

import { createStore } from '../../dashboard-2d/web/core/store.mjs';
import { deriveModel } from '../../dashboard-2d/web/features/country-ranking/model.mjs';
import { countryActionFromValue } from '../../dashboard-2d/web/features/country-ranking/view.mjs';
import { fixtureData } from './fixture-data.mjs';

const ids = (rows) => rows.map((r) => r.countryId);

function readyStore() {
  const store = createStore();
  store.setData(fixtureData());
  return store;
}

const modelOf = (store) => deriveModel(store.getSnapshot());

test('sebelum data dimuat: status loading tanpa angka', () => {
  const m = modelOf(createStore());
  assert.equal(m.status, 'loading');
  assert.deepEqual(m.rows, []);
});

test('gagal muat: status error tanpa angka lama', () => {
  const store = readyStore();
  store.setLoadError();
  const m = modelOf(store);
  assert.equal(m.status, 'error');
  assert.deepEqual([m.rows, m.tableRows, m.options], [[], [], []]);
});

test('default (semua wilayah, 1992–1995): A 44 #1, B 20 #2, C 10 #3 parsial', () => {
  const m = modelOf(readyStore());
  assert.equal(m.heading, 'Peringkat global');
  assert.deepEqual(m.rows.map((r) => [r.countryId, r.total, r.rank]), [['A', 44, 1], ['B', 20, 2], ['C', 10, 3]]);
  assert.equal(m.rows[2].coverageText, 'Cakupan parsial');
});

test('wilayah R: A 44 #1, B 20 #2, judul memakai label wilayah', () => {
  const store = readyStore();
  store.dispatch({ type: 'SET_REGION', regionId: 'R' });
  const m = modelOf(store);
  assert.equal(m.heading, 'Peringkat di Wilayah R');
  assert.deepEqual(m.rows.map((r) => [r.countryId, r.total, r.rank]), [['A', 44, 1], ['B', 20, 2]]);
  assert.deepEqual(m.options.map((o) => o.value), [null, 'A', 'B']);
});

test('R, 1992–1994: A 20 dan B 20 seri #1', () => {
  const store = readyStore();
  store.dispatch({ type: 'SET_REGION', regionId: 'R' });
  store.dispatch({ type: 'SET_PERIOD', startYear: 1992, endYear: 1994 });
  const m = modelOf(store);
  assert.deepEqual(m.rows.map((r) => [r.countryId, r.total, r.rank]), [['A', 20, 1], ['B', 20, 1]]);
});

test('aksi dari dropdown F3 diterima store; urutan dan xMax tidak berubah', () => {
  const store = readyStore();
  store.dispatch({ type: 'SET_REGION', regionId: 'R' });
  const before = modelOf(store);
  store.dispatch(countryActionFromValue('B'));
  const after = modelOf(store);
  assert.deepEqual(ids(after.rows), ids(before.rows));
  assert.equal(after.xMax, before.xMax);
  assert.deepEqual(after.rows.map((r) => r.isSelected), [false, true]);
  store.dispatch(countryActionFromValue(''));
  assert.equal(modelOf(store).selectedCountryId, null);
});

test('1995 saja: B nol eksplisit tetap diberi peringkat #3', () => {
  const store = readyStore();
  store.dispatch({ type: 'SET_PERIOD', startYear: 1995, endYear: 1995 });
  const m = modelOf(store);
  assert.deepEqual(m.rows.map((r) => [r.countryId, r.total, r.rank]), [['A', 24, 1], ['C', 3, 2], ['B', 0, 3]]);
});

test('1992 saja: C tidak tersedia, bisa dipilih, mendapat penjelasan', () => {
  const store = readyStore();
  store.dispatch({ type: 'SET_PERIOD', startYear: 1992, endYear: 1992 });
  store.dispatch(countryActionFromValue('C'));
  const m = modelOf(store);
  assert.deepEqual(ids(m.rows), ['B', 'A']);
  assert.deepEqual(ids(m.unavailableRows), ['C']);
  assert.equal(m.countryNotice.kind, 'unavailable');
});

test('1993 saja: ranking kosong, bukan error', () => {
  const store = readyStore();
  store.dispatch({ type: 'SET_PERIOD', startYear: 1993, endYear: 1993 });
  const m = modelOf(store);
  assert.equal(m.status, 'empty');
  assert.equal(m.message, 'Tidak ada data teramati untuk Semua wilayah pada 1993.');
});

test('ganti wilayah ke S saat A dipilih: pilihan dihapus store, opsi mengikuti S', () => {
  const store = readyStore();
  store.dispatch({ type: 'SET_REGION', regionId: 'R' });
  store.dispatch(countryActionFromValue('A'));
  store.dispatch({ type: 'SET_REGION', regionId: 'S' });
  const m = modelOf(store);
  assert.equal(m.selectedCountryId, null);
  assert.equal(m.countryNotice, null);
  assert.deepEqual(m.options.map((o) => o.value), [null, 'C']);
  assert.deepEqual(m.rows.map((r) => [r.countryId, r.total, r.rank]), [['C', 10, 1]]);
});
