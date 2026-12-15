/**
 * Skenario preview F3. Semua memakai store asli (core/store.mjs + core/query.mjs) dengan data SINTETIS.
 * Bukan GTD. Dipakai oleh preview.html dan diuji di preview-scenarios.test.mjs.
 */
import { createStore } from '../../dashboard-2d/web/core/store.mjs';
import { fixtureData } from './fixture-data.mjs';

/** Wilayah besar sintetis: 16 negara, seri di #10, negara #14 bernama panjang. Semua tahun tercakup teramati. */
export function largeRegionData() {
  const totals = [160, 150, 140, 130, 120, 110, 100, 90, 80, 70, 70, 50, 40, 30, 20, 10];
  const countries = totals.map((_, i) => {
    const id = `L${String(i + 1).padStart(2, '0')}`;
    const label = id === 'L14' ? 'Democratic Republic of the Congo (sintetis)' : `Negara ${id}`;
    return { countryId: id, label, regionId: 'L', geometryId: null };
  });
  const rows = countries.flatMap((c, i) => [
    { year: 1992, regionId: 'L', countryId: c.countryId, incidents: totals[i] - 2 },
    { year: 1994, regionId: 'L', countryId: c.countryId, incidents: 1 },
    { year: 1995, regionId: 'L', countryId: c.countryId, incidents: 1 },
  ]);
  return {
    meta: {
      schemaVersion: 1,
      source: 'Data sintetis preview F3 — bukan GTD',
      release: 'preview',
      yearMin: 1992,
      yearMax: 1995,
      coveredYears: [1992, 1994, 1995],
      classBreaks: [1, 21],
      totalIncidents: totals.reduce((a, b) => a + b, 0),
    },
    regions: [{ regionId: 'L', label: 'Wilayah L' }],
    countries,
    rows,
  };
}

function storeWith(data, actions = []) {
  const store = createStore();
  store.setData(data);
  actions.forEach((action) => store.dispatch(action));
  return store;
}

const period = (startYear, endYear) => ({ type: 'SET_PERIOD', startYear, endYear });
const region = (regionId) => ({ type: 'SET_REGION', regionId });
const country = (countryId) => ({ type: 'SET_COUNTRY', countryId });

export const SCENARIOS = [
  {
    id: 'r-full',
    title: 'Wilayah R, 1992–1995',
    description: 'Kasus normal brief: A 44 #1, B 20 #2.',
    setup: () => storeWith(fixtureData(), [region('R')]),
  },
  {
    id: 'global',
    title: 'Semua wilayah, 1992–1995',
    description: 'Peringkat global; C hanya teramati 2 dari 3 tahun tercakup, jadi bertanda cakupan parsial.',
    setup: () => storeWith(fixtureData()),
  },
  {
    id: 'r-tie',
    title: 'Seri: Wilayah R, 1992–1994',
    description: 'A 20 dan B 20 sama-sama #1, urut alfabetis.',
    setup: () => storeWith(fixtureData(), [region('R'), period(1992, 1994)]),
  },
  {
    id: 'zero-b-1995',
    title: 'Nol eksplisit: 1995',
    description: 'B bernilai 0 yang tercatat: tetap diberi peringkat #3 dengan batang nol.',
    setup: () => storeWith(fixtureData(), [period(1995, 1995)]),
  },
  {
    id: 'unavailable-c-1992',
    title: 'Tidak tersedia: C dipilih, 1992',
    description: 'C tanpa observasi 1992: tidak diberi peringkat, tetap bisa dipilih, mendapat penjelasan.',
    setup: () => storeWith(fixtureData(), [period(1992, 1992), country('C')]),
  },
  {
    id: 'empty-1993',
    title: 'Ranking kosong: 1993',
    description: 'Tahun tanpa observasi: pesan ranking kosong, berbeda dari gagal muat.',
    setup: () => storeWith(fixtureData(), [period(1993, 1993)]),
  },
  {
    id: 'large-outside-top',
    title: 'Wilayah besar: terpilih di luar Top 10',
    description: '16 negara, seri di #10 (11 baris tampil), negara terpilih #14 bernama panjang.',
    setup: () => storeWith(largeRegionData(), [region('L'), country('L14')]),
  },
  {
    id: 'loading',
    title: 'Memuat data',
    description: 'Sebelum data siap: tanpa angka, dropdown nonaktif.',
    setup: () => createStore(),
  },
  {
    id: 'error',
    title: 'Gagal muat',
    description: 'Setelah data tampil lalu gagal dimuat ulang: angka lama dihapus.',
    setup: () => {
      const store = storeWith(fixtureData(), [region('R'), country('A')]);
      store.setLoadError();
      return store;
    },
  },
];
