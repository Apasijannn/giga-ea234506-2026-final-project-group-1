/**
 * Konsistensi lintas panel: F3 dibandingkan dengan model F2 (Dayyan) dan adapter F4 (Sitti)
 * pada SATU store asli dan SATU snapshot. Tidak ada panel yang menghitung ulang angka, jadi
 * total, status, dan peringkat harus sama di semua panel.
 * Data sintetis (fixture-data.mjs), bukan GTD. File panel lain hanya diimpor, tidak diubah.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';

import { createStore } from '../../dashboard-2d/web/core/store.mjs';
import { deriveModel as deriveF3 } from '../../dashboard-2d/web/features/country-ranking/model.mjs';
import { countryActionFromValue } from '../../dashboard-2d/web/features/country-ranking/view.mjs';
import { deriveModel as deriveF2 } from '../../dashboard-2d/web/features/regional-explorer/model.mjs';
import { fromSharedSnapshot } from '../../dashboard-2d/web/features/data-inspector/model.mjs';
import { fixtureData } from './fixture-data.mjs';

/** Geometri minimal: model F2 hanya membaca id dan properties.name. C sengaja tanpa geometri. */
const GEOMETRY = {
  type: 'FeatureCollection',
  features: ['shape-a', 'shape-b'].map((id) => ({ type: 'Feature', id, properties: { name: id }, geometry: null })),
};

function readyStore(actions = []) {
  const store = createStore();
  store.setData(fixtureData());
  store.setGeometryState('ready', GEOMETRY);
  for (const action of actions) store.dispatch(action);
  return store;
}

const SCENARIOS = [
  ['semua wilayah 1992–1995', []],
  ['R 1992–1995', [{ type: 'SET_REGION', regionId: 'R' }]],
  ['R 1992–1994 (seri)', [{ type: 'SET_REGION', regionId: 'R' }, { type: 'SET_PERIOD', startYear: 1992, endYear: 1994 }]],
  ['semua wilayah 1995 (nol eksplisit)', [{ type: 'SET_PERIOD', startYear: 1995, endYear: 1995 }]],
  ['semua wilayah 1992 (C tidak tersedia)', [{ type: 'SET_PERIOD', startYear: 1992, endYear: 1992 }]],
  ['hanya 1993 (semua tidak tersedia)', [{ type: 'SET_PERIOD', startYear: 1993, endYear: 1993 }]],
];

const f3RowsByLabel = (snapshot) => new Map(deriveF3(snapshot).tableRows.map((row) => [row.label, row]));
const f2ShapesWithCountry = (snapshot) => deriveF2(snapshot).shapes.filter((shape) => shape.preview.length > 3);

for (const [name, actions] of SCENARIOS) {
  test(`F2 dan F3 menampilkan angka dan peringkat yang sama: ${name}`, () => {
    const snapshot = readyStore(actions).getSnapshot();
    const f3 = f3RowsByLabel(snapshot);
    const shapes = f2ShapesWithCountry(snapshot);
    assert.ok(shapes.length > 0, 'skenario harus punya negara berpoligon dalam lingkup');
    for (const shape of shapes) {
      const [label, , , value, rank] = shape.preview;
      const row = f3.get(label);
      assert.ok(row, `${label} ada di peta tetapi tidak di tabel F3`);
      if (shape.fill === 'unavailable') {
        assert.equal(row.total, null, `${label}: arsiran di peta harus "tidak tersedia" di F3`);
        assert.equal(row.rank, null);
        continue;
      }
      assert.ok(value.startsWith(`${row.valueText} `), `${label}: peta "${value}" vs F3 "${row.valueText}"`);
      assert.ok(rank.startsWith(`Rank ${row.rankText} `), `${label}: peta "${rank}" vs F3 "${row.rankText}"`);
      assert.equal(shape.fill === 'zero', row.total === 0, `${label}: penanda nol harus sama`);
    }
  });
}

test('F4 dan F3 memakai total dan peringkat yang sama untuk negara terpilih', () => {
  for (const [name, actions] of SCENARIOS) {
    for (const countryId of ['A', 'B', 'C']) {
      const store = readyStore(actions);
      const before = deriveF3(store.getSnapshot());
      if (!before.options.some((option) => option.value === countryId)) continue;
      store.dispatch(countryActionFromValue(countryId));
      const snapshot = store.getSnapshot();
      const f3Row = deriveF3(snapshot).tableRows.find((row) => row.countryId === countryId);
      const f4 = fromSharedSnapshot(snapshot).summary;
      assert.deepEqual([f4.total, f4.rank], [f3Row.total, f3Row.rank], `${name}, negara ${countryId}`);
    }
  }
});

/**
 * TEMUAN INTEGRASI (15 Des 2026), belum diputuskan tim:
 * pada periode yang memuat tahun tidak tercakup sumber (1993), query/F2/F3 menyebut A "complete",
 * sedangkan F4 menurunkannya ke "partial" (cakupan kalender). Label "Cakupan parsial" punya dua arti.
 * Dibiarkan sebagai todo sampai Dayyan/Sitti/Sultan menyepakati satu definisi.
 */
test('F3 dan F4 menyebut status cakupan yang sama untuk negara terpilih', {
  todo: 'definisi "cakupan parsial" berbeda antara query (F2/F3) dan F4; menunggu keputusan tim',
}, () => {
  const store = readyStore();
  store.dispatch(countryActionFromValue('A'));
  const snapshot = store.getSnapshot();
  const f3Partial = deriveF3(snapshot).tableRows.find((r) => r.countryId === 'A').coverageText !== null;
  const f4Partial = fromSharedSnapshot(snapshot).summary.coverage === 'partial';
  assert.equal(f3Partial, f4Partial);
});

test('SET_COUNTRY dari F3 hanya memindahkan penanda di F2 dan F3', () => {
  const store = readyStore([{ type: 'SET_REGION', regionId: 'R' }]);
  const f3Before = deriveF3(store.getSnapshot());
  const f2Before = deriveF2(store.getSnapshot());

  store.dispatch(countryActionFromValue('B'));
  const f3After = deriveF3(store.getSnapshot());
  const f2After = deriveF2(store.getSnapshot());

  assert.deepEqual(f3After.rows.map((r) => r.countryId), f3Before.rows.map((r) => r.countryId), 'urutan F3 tetap');
  assert.equal(f3After.xMax, f3Before.xMax, 'skala F3 tetap');
  assert.deepEqual(f2After.shapes.map((s) => s.fill), f2Before.shapes.map((s) => s.fill), 'warna peta tetap');
  assert.deepEqual([f3After.selectedCountryId, f2After.selectedGeometryId], ['B', 'shape-b']);
  assert.equal(f3After.rows.find((r) => r.isSelected).countryId, 'B');
});

test('ganti wilayah menghapus pilihan yang tidak cocok di F2 dan F3 sekaligus', () => {
  const store = readyStore([{ type: 'SET_REGION', regionId: 'R' }, countryActionFromValue('A')]);
  store.dispatch({ type: 'SET_REGION', regionId: 'S' });
  const snapshot = store.getSnapshot();
  assert.equal(snapshot.notice?.code, 'COUNTRY_CLEARED');
  assert.equal(deriveF3(snapshot).selectedCountryId, null);
  assert.equal(deriveF2(snapshot).selectedGeometryId, null);
  assert.deepEqual(deriveF3(snapshot).options.map((o) => o.value), [null, 'C']);
});

test('negara tanpa geometri (C) tetap terbaca di F3 dan tercatat F2 sebagai tanpa poligon', () => {
  const snapshot = readyStore().getSnapshot();
  assert.deepEqual(deriveF2(snapshot).unmapped.map((u) => u.label), ['Negara C']);
  const c = f3RowsByLabel(snapshot).get('Negara C');
  assert.deepEqual([c.total, c.rank], [10, 3]);
});
