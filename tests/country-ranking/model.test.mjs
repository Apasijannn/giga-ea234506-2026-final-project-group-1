import { test } from 'node:test';
import assert from 'node:assert/strict';

import { deriveModel } from '../../dashboard-2d/web/features/country-ranking/model.mjs';
import {
  makeSnapshot,
  SUMMARY_R_FULL,
  SUMMARY_ALL_FULL,
  SUMMARY_R_TIE,
  SUMMARY_ALL_1995,
  SUMMARY_ALL_1992,
  SUMMARY_ALL_1993,
  makeLargeRegion,
} from './snapshots.mjs';

const ids = (rows) => rows.map((r) => r.countryId);

// --- Siklus 1: peringkat dasar ---

test('R 1992–1995: A 44 #1 lalu B 20 #2', () => {
  const m = deriveModel(makeSnapshot({ state: { regionId: 'R' }, countrySummaries: SUMMARY_R_FULL }));
  assert.equal(m.status, 'ready');
  assert.deepEqual(ids(m.rows), ['A', 'B']);
  assert.deepEqual(m.rows.map((r) => [r.total, r.rank]), [[44, 1], [20, 2]]);
  assert.deepEqual(m.rows.map((r) => [r.valueText, r.rankText]), [['44', '#1'], ['20', '#2']]);
});

test('judul dan lingkup memakai label wilayah apa adanya (tanpa "Wilayah Wilayah")', () => {
  const m = deriveModel(makeSnapshot({ state: { regionId: 'R' }, countrySummaries: SUMMARY_R_FULL }));
  assert.equal(m.heading, 'Peringkat di Wilayah R');
  assert.equal(m.scopeLabel, 'Wilayah R');
  assert.equal(m.periodLabel, '1992–1995');
});

test('tanpa wilayah: lingkup global dengan tiga negara', () => {
  const m = deriveModel(makeSnapshot({ countrySummaries: SUMMARY_ALL_FULL }));
  assert.equal(m.heading, 'Peringkat global');
  assert.equal(m.scopeLabel, 'Semua wilayah');
  assert.deepEqual(ids(m.rows), ['A', 'B', 'C']);
  assert.deepEqual(m.rows.map((r) => r.regionLabel), ['Wilayah R', 'Wilayah R', 'Wilayah S']);
});

test('skala batang dari nol: xMax = nilai tertinggi, rasio panjang proporsional', () => {
  const m = deriveModel(makeSnapshot({ state: { regionId: 'R' }, countrySummaries: SUMMARY_R_FULL }));
  assert.equal(m.xMax, 44);
  assert.deepEqual(m.rows.map((r) => r.barRatio), [1, 20 / 44]);
});

test('seri: A dan B sama-sama #1, urutan seri alfabetis', () => {
  const m = deriveModel(makeSnapshot({
    state: { regionId: 'R', endYear: 1994 },
    countrySummaries: SUMMARY_R_TIE,
  }));
  assert.deepEqual(ids(m.rows), ['A', 'B']);
  assert.deepEqual(m.rows.map((r) => r.rank), [1, 1]);
});

test('memilih negara hanya menandai baris; urutan, xMax dan pembanding tetap', () => {
  const before = deriveModel(makeSnapshot({ state: { regionId: 'R' }, countrySummaries: SUMMARY_R_FULL }));
  const after = deriveModel(makeSnapshot({ state: { regionId: 'R', countryId: 'B' }, countrySummaries: SUMMARY_R_FULL }));
  assert.deepEqual(ids(after.rows), ids(before.rows));
  assert.equal(after.xMax, before.xMax);
  assert.deepEqual(after.rows.map((r) => r.isSelected), [false, true]);
  assert.equal(after.selectedCountryId, 'B');
});

// --- Siklus 2: nol, tidak tersedia, kosong, Top 10, tabel ---

test('nol eksplisit tetap diberi peringkat dan ditulis 0 dengan batang nol', () => {
  const m = deriveModel(makeSnapshot({ state: { startYear: 1995 }, countrySummaries: SUMMARY_ALL_1995 }));
  assert.deepEqual(ids(m.rows), ['A', 'C', 'B']);
  const b = m.rows[2];
  assert.deepEqual([b.total, b.rank, b.valueText, b.barRatio], [0, 3, '0', 0]);
});

test('nilai tidak tersedia tidak masuk batang dan tidak diberi peringkat', () => {
  const m = deriveModel(makeSnapshot({ state: { startYear: 1992, endYear: 1992 }, countrySummaries: SUMMARY_ALL_1992 }));
  assert.deepEqual(ids(m.rows), ['B', 'A']);
  assert.deepEqual(ids(m.unavailableRows), ['C']);
});

test('negara terpilih tanpa observasi mendapat penjelasan, bukan peringkat', () => {
  const m = deriveModel(makeSnapshot({
    state: { startYear: 1992, endYear: 1992, countryId: 'C' },
    countrySummaries: SUMMARY_ALL_1992,
  }));
  assert.equal(m.status, 'ready');
  assert.equal(m.countryNotice.kind, 'unavailable');
  assert.equal(m.countryNotice.text, 'Negara C: tidak ada data teramati pada 1992, jadi tidak diberi peringkat.');
});

test('tanpa observasi sama sekali: status empty dengan pesan, bukan error', () => {
  const m = deriveModel(makeSnapshot({ state: { startYear: 1993, endYear: 1993 }, countrySummaries: SUMMARY_ALL_1993 }));
  assert.equal(m.status, 'empty');
  assert.deepEqual(m.rows, []);
  assert.equal(m.message, 'Tidak ada data teramati untuk semua wilayah pada 1993.');
});

test('wilayah kecil: tidak ada catatan pemotongan', () => {
  const m = deriveModel(makeSnapshot({ state: { regionId: 'R' }, countrySummaries: SUMMARY_R_FULL }));
  assert.equal(m.cutoffNote, null);
  assert.equal(m.selectedOutsideTop, null);
});

function largeSnapshot(state = {}) {
  const { countries, countrySummaries, regions } = makeLargeRegion();
  return makeSnapshot({ state: { regionId: 'L', ...state }, countries, countrySummaries, regions });
}

test('Top 10 memuat seluruh seri di batas peringkat #10', () => {
  const m = deriveModel(largeSnapshot());
  assert.equal(m.rows.length, 11);
  assert.deepEqual(ids(m.rows).slice(-2), ['L10', 'L11']);
  assert.equal(m.cutoffNote, 'Menampilkan 11 dari 16 negara berperingkat, termasuk seri di peringkat #10. Daftar lengkap ada di tabel.');
});

test('negara terpilih di luar Top 10 tetap tampil dengan peringkat aslinya', () => {
  const m = deriveModel(largeSnapshot({ countryId: 'L14' }));
  assert.equal(m.rows.length, 11);
  assert.equal(m.selectedOutsideTop.countryId, 'L14');
  assert.equal(m.selectedOutsideTop.rankText, '#14');
  assert.equal(m.selectedOutsideTop.isSelected, true);
});

test('negara terpilih di dalam Top 10 tidak diduplikasi', () => {
  const m = deriveModel(largeSnapshot({ countryId: 'L03' }));
  assert.equal(m.selectedOutsideTop, null);
  assert.equal(m.rows.find((r) => r.countryId === 'L03').isSelected, true);
});

test('tabel lengkap: semua negara berperingkat lalu yang tidak tersedia (alfabetis)', () => {
  const m = deriveModel(makeSnapshot({ state: { startYear: 1992, endYear: 1992 }, countrySummaries: SUMMARY_ALL_1992 }));
  assert.deepEqual(ids(m.tableRows), ['B', 'A', 'C']);
  const c = m.tableRows[2];
  assert.deepEqual([c.valueText, c.rankText], ['Tidak tersedia', 'Tanpa peringkat']);
});

test('tabel wilayah besar memuat 16 baris, termasuk di luar Top 10', () => {
  const m = deriveModel(largeSnapshot());
  assert.equal(m.tableRows.length, 16);
});

test('caption dan label pembuka tabel menyebut lingkup dan periode', () => {
  const r = deriveModel(makeSnapshot({ state: { regionId: 'R' }, countrySummaries: SUMMARY_R_FULL }));
  assert.equal(r.tableToggleLabel, 'Semua negara di Wilayah R');
  assert.equal(r.caption, 'Insiden tercatat dan peringkat per negara, Wilayah R, 1992–1995');
  const g = deriveModel(makeSnapshot({ countrySummaries: SUMMARY_ALL_FULL }));
  assert.equal(g.tableToggleLabel, 'Semua negara, semua wilayah');
  assert.equal(g.caption, 'Insiden tercatat dan peringkat per negara, semua wilayah, 1992–1995');
});

// --- Siklus 3: dropdown, loading/error, ID cacat ---

const optionIds = (m) => m.options.map((o) => o.value);

test('opsi dropdown: "Semua negara" lalu negara wilayah aktif secara alfabetis', () => {
  const m = deriveModel(makeSnapshot({ state: { regionId: 'R' }, countrySummaries: SUMMARY_R_FULL }));
  assert.deepEqual(optionIds(m), [null, 'A', 'B']);
  assert.deepEqual(m.options.map((o) => o.label), ['Semua negara', 'Negara A', 'Negara B']);
});

test('opsi dropdown tidak bergantung periode: C tetap ada meski tidak tersedia', () => {
  const m = deriveModel(makeSnapshot({ state: { startYear: 1992, endYear: 1992 }, countrySummaries: SUMMARY_ALL_1992 }));
  assert.deepEqual(optionIds(m), [null, 'A', 'B', 'C']);
});

test('opsi terpilih mengikuti state, termasuk "Semua negara"', () => {
  const none = deriveModel(makeSnapshot({ state: { regionId: 'R' }, countrySummaries: SUMMARY_R_FULL }));
  assert.deepEqual(none.options.map((o) => o.selected), [true, false, false]);
  const b = deriveModel(makeSnapshot({ state: { regionId: 'R', countryId: 'B' }, countrySummaries: SUMMARY_R_FULL }));
  assert.deepEqual(b.options.map((o) => o.selected), [false, false, true]);
});

test('loading: tidak ada angka lama, dropdown nonaktif', () => {
  const m = deriveModel(makeSnapshot({ loadState: 'loading', countrySummaries: [] }));
  assert.equal(m.status, 'loading');
  assert.deepEqual([m.rows, m.tableRows, m.options], [[], [], []]);
  assert.equal(m.controlDisabled, true);
  assert.equal(m.message, 'Memuat data…');
});

test('error: jawaban lama dikosongkan, pesan berbeda dari ranking kosong', () => {
  const m = deriveModel(makeSnapshot({ loadState: 'error', countrySummaries: SUMMARY_R_FULL }));
  assert.equal(m.status, 'error');
  assert.deepEqual([m.rows, m.tableRows, m.options], [[], [], []]);
  assert.equal(m.controlDisabled, true);
  assert.equal(m.message, 'Data gagal dimuat, jadi peringkat tidak ditampilkan.');
});

test('kondisi siap: dropdown aktif', () => {
  const m = deriveModel(makeSnapshot({ state: { regionId: 'R' }, countrySummaries: SUMMARY_R_FULL }));
  assert.equal(m.controlDisabled, false);
});

test('ID negara cacat dibedakan dari ranking kosong', () => {
  const m = deriveModel(makeSnapshot({ state: { regionId: 'R', countryId: 'Z' }, countrySummaries: SUMMARY_R_FULL }));
  assert.equal(m.status, 'ready');
  assert.deepEqual(ids(m.rows), ['A', 'B']);
  assert.equal(m.countryNotice.kind, 'invalid');
  assert.equal(m.countryNotice.text, 'ID negara "Z" tidak dikenal dalam dataset.');
});

test('negara valid di luar wilayah aktif mendapat pemberitahuan', () => {
  const m = deriveModel(makeSnapshot({ state: { regionId: 'S', countryId: 'A' }, countrySummaries: [
    { countryId: 'C', label: 'Negara C', regionId: 'S', total: 10, rank: 1 },
  ] }));
  assert.equal(m.countryNotice.kind, 'outside-scope');
  assert.equal(m.countryNotice.text, 'Negara A tidak termasuk Wilayah S.');
});

test('tanpa negara terpilih: tidak ada pemberitahuan', () => {
  const m = deriveModel(makeSnapshot({ state: { regionId: 'R' }, countrySummaries: SUMMARY_R_FULL }));
  assert.equal(m.countryNotice, null);
});

// --- Penjaga: snapshot bersama tidak boleh diubah ---

function deepFreeze(value) {
  if (value && typeof value === 'object') {
    Object.values(value).forEach(deepFreeze);
    Object.freeze(value);
  }
  return value;
}

test('deriveModel tidak mengubah snapshot bersama', () => {
  const { countries, countrySummaries, regions } = makeLargeRegion();
  const snapshot = deepFreeze(makeSnapshot({
    state: { regionId: 'L', countryId: 'L14' }, countries, countrySummaries: countrySummaries.reverse(), regions,
  }));
  assert.doesNotThrow(() => deriveModel(snapshot));
});

// --- Siklus B: status cakupan dari query.mjs ---

test('cakupan parsial ditandai teks; cakupan lengkap tanpa tanda', () => {
  const m = deriveModel(makeSnapshot({ countrySummaries: SUMMARY_ALL_FULL }));
  assert.deepEqual(m.rows.map((r) => r.coverageText), [null, null, 'Cakupan parsial']);
});

test('negara tidak tersedia tidak mendapat tanda cakupan ganda', () => {
  const m = deriveModel(makeSnapshot({ state: { startYear: 1992, endYear: 1992 }, countrySummaries: SUMMARY_ALL_1992 }));
  assert.equal(m.unavailableRows[0].coverageText, null);
});
