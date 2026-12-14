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

test('kelas warna mengikuti ambang metadata: A 44 di kelas 2, B 20 di kelas 1', () => {
  const model = modelAfter();
  assert.equal(shape(model, 'geo-a').fill, 'class-2');
  assert.equal(shape(model, 'geo-b').fill, 'class-1');
});

test('nol eksplisit dan data tidak tersedia memakai isian berbeda', () => {
  assert.equal(shape(modelAfter([period(1995, 1995)]), 'geo-b').fill, 'zero');
  assert.equal(shape(modelAfter([period(1993, 1993)]), 'geo-b').fill, 'unavailable');
});

test('di luar wilayah aktif diredupkan tanpa angka atau peringkat', () => {
  const model = modelAfter([region('S')]);
  const a = shape(model, 'geo-a');
  assert.equal(a.fill, 'outside');
  assert.deepEqual(a.preview, ['Negara A', 'Wilayah R', 'Di luar wilayah aktif']);
});

test('memilih B memindahkan outline saja, semua isian tetap', () => {
  const before = modelAfter([region('R'), country('A')]);
  const after = modelAfter([region('R'), country('B')]);
  assert.deepEqual(fills(after), fills(before));
  assert.equal(before.selectedGeometryId, 'geo-a');
  assert.equal(after.selectedGeometryId, 'geo-b');
});

test('pratinjau memuat nama, wilayah, periode, total, dan peringkat sesuai lingkup', () => {
  assert.deepEqual(shape(modelAfter([region('R')]), 'geo-b').preview, [
    'Negara B', 'Wilayah R', '1992–1995', '20 insiden tercatat', 'Peringkat #2 di Wilayah R',
  ]);
  assert.equal(shape(modelAfter(), 'geo-b').preview.at(-1), 'Peringkat #2 dari semua wilayah');
});

test('pratinjau data tidak tersedia tidak menyebut angka atau peringkat', () => {
  assert.deepEqual(shape(modelAfter([period(1993, 1993)]), 'geo-a').preview, [
    'Negara A', 'Wilayah R', '1993', 'Data tidak tersedia',
  ]);
});

test('total sebagian menyebut jumlah tahun teramati', () => {
  const data = sampleData();
  data.rows = data.rows.filter((r) => !(r.countryId === 'A' && r.year === 1992));
  assert.ok(shape(modelAfter([], data), 'geo-a').preview.includes('36 insiden tercatat (2 dari 3 tahun tercakup)'));
});

test('bentuk yang tidak ada di data: tidak tersedia, atau luar wilayah saat ada filter', () => {
  const x = shape(modelAfter(), 'geo-x');
  assert.equal(x.fill, 'unavailable');
  assert.deepEqual(x.preview, ['Bentuk X', 'Tidak ada padanan di sumber data']);
  assert.equal(shape(modelAfter([region('R')]), 'geo-x').fill, 'outside');
});

test('negara tanpa geometri tetap dilaporkan dengan angkanya', () => {
  assert.deepEqual(modelAfter().unmapped, [{ label: 'Negara C', valueText: '10 insiden' }]);
  assert.deepEqual(modelAfter([region('R')]).unmapped, []);
});

test('negara kedua yang memakai bentuk sama dilaporkan sebagai tanpa batas, bukan ditimpa', () => {
  const data = sampleData();
  data.countries[1].geometryId = 'geo-a';
  const model = modelAfter([], data);
  assert.equal(shape(model, 'geo-a').preview[0], 'Negara A');
  assert.ok(model.unmapped.some((c) => c.label === 'Negara B'));
});

test('legenda: nol, tiap kelas, tidak tersedia, luar wilayah; tetap saat filter berubah', () => {
  const { legend } = modelAfter();
  assert.deepEqual(legend, [
    { fill: 'zero', label: '0 (tercatat nol)' },
    { fill: 'class-1', label: '1–20' },
    { fill: 'class-2', label: '21+' },
    { fill: 'unavailable', label: 'Data tidak tersedia' },
    { fill: 'outside', label: 'Di luar wilayah aktif' },
  ]);
  assert.deepEqual(modelAfter([region('S'), period(1995, 1995)]).legend, legend);
});

test('daftar wilayah selalu lengkap, menurun, dan menyebut status cakupan', () => {
  const { regionList, globalText } = modelAfter([region('S')]);
  assert.deepEqual(regionList, [
    { label: 'Wilayah R', valueText: '64 insiden', rankText: '#1', statusText: 'Data lengkap', active: false },
    { label: 'Wilayah S', valueText: '10 insiden', rankText: '#2', statusText: 'Data sebagian', active: true },
  ]);
  assert.equal(globalText, '74 insiden');
});

test('wilayah seri ditampilkan dengan peringkat yang sama', () => {
  const data = sampleData();
  data.rows.push({ year: 1992, regionId: 'S', countryId: 'C', incidents: 54 });
  assert.deepEqual(modelAfter([], data).regionList.map((r) => r.rankText), ['#1', '#1']);
});

test('ringkasan teks menyebut periode, lingkup, dan pilihan', () => {
  assert.equal(modelAfter([region('R')]).scopeText, '1992–1995 · Wilayah R: 64 insiden');
  assert.equal(modelAfter().scopeText, '1992–1995 · Semua wilayah: 74 insiden');
  assert.equal(modelAfter([country('A')]).selectionText, 'Dipilih: Negara A, 44 insiden.');
  assert.equal(modelAfter([country('C')]).selectionText, 'Dipilih: Negara C, 10 insiden. Batas negara tidak tersedia di peta.');
  assert.equal(modelAfter().selectionText, null);
});

test('geometri gagal: daftar wilayah dan pilihan tetap ada', () => {
  const store = createStore();
  store.setData(sampleData());
  store.setGeometryState('error');
  const model = deriveModel(store.getSnapshot());
  assert.equal(model.geometryState, 'error');
  assert.deepEqual(model.shapes, []);
  assert.deepEqual(model.unmapped, []);
  assert.equal(model.regionList.length, 2);
});

test('sebelum data siap model tidak memuat angka', () => {
  const model = deriveModel(createStore().getSnapshot());
  assert.equal(model.loadState, 'loading');
  assert.deepEqual([model.shapes, model.regionList, model.legend], [[], [], []]);
});
