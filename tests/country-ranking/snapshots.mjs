/**
 * Snapshot SINTETIS untuk tes F3. Bukan data GTD.
 * Angka berasal dari tabel fixture di brief (A/B/C, wilayah R/S, 1992–1995).
 * Peringkat ditulis tangan: F3 membaca rank dari ringkasan bersama (query.mjs), tidak menghitungnya.
 *
 * ASUMSI KONTRAK (menunggu konfirmasi Dayyan/Aditya):
 *   snapshot = { loadState, state, regions[], countries[], countrySummary[] }
 *   countrySummary = satu baris per negara dalam lingkup aktif (wilayah + periode, sebelum filter negara):
 *     { countryId, label, regionId, total: number|null, rank: number|null }
 */

export const REGIONS = [
  { regionId: 'R', label: 'R' },
  { regionId: 'S', label: 'S' },
];

export const COUNTRIES = [
  { countryId: 'B', label: 'Negara B', regionId: 'R', geometryId: 'GB' },
  { countryId: 'A', label: 'Negara A', regionId: 'R', geometryId: 'GA' },
  { countryId: 'C', label: 'Negara C', regionId: 'S', geometryId: null },
];

const A = { countryId: 'A', label: 'Negara A', regionId: 'R' };
const B = { countryId: 'B', label: 'Negara B', regionId: 'R' };
const C = { countryId: 'C', label: 'Negara C', regionId: 'S' };

export function makeSnapshot({
  state = {}, countrySummary, loadState = 'ready', countries = COUNTRIES, regions = REGIONS,
} = {}) {
  return {
    loadState,
    state: {
      regionId: null,
      countryId: null,
      startYear: 1992,
      endYear: 1995,
      detailYear: null,
      ...state,
    },
    regions,
    countries,
    countrySummary,
  };
}

/** R, 1992–1995: A 44 #1, B 20 #2. */
export const SUMMARY_R_FULL = [
  { ...A, total: 44, rank: 1 },
  { ...B, total: 20, rank: 2 },
];

/** Semua wilayah, 1992–1995: A 44 #1, B 20 #2, C 10 #3. */
export const SUMMARY_ALL_FULL = [
  { ...A, total: 44, rank: 1 },
  { ...B, total: 20, rank: 2 },
  { ...C, total: 10, rank: 3 },
];

/** R, 1992–1994: A 20 dan B 20, seri #1. */
export const SUMMARY_R_TIE = [
  { ...B, total: 20, rank: 1 },
  { ...A, total: 20, rank: 1 },
];

/** Semua wilayah, hanya 1995: A 24 #1, C 3 #2, B 0 #3 (nol eksplisit). */
export const SUMMARY_ALL_1995 = [
  { ...A, total: 24, rank: 1 },
  { ...C, total: 3, rank: 2 },
  { ...B, total: 0, rank: 3 },
];

/** Semua wilayah, hanya 1992: C tidak tersedia. */
export const SUMMARY_ALL_1992 = [
  { ...B, total: 15, rank: 1 },
  { ...A, total: 8, rank: 2 },
  { ...C, total: null, rank: null },
];

/** Semua wilayah, hanya 1993: tidak ada observasi sama sekali. */
export const SUMMARY_ALL_1993 = [
  { ...A, total: null, rank: null },
  { ...B, total: null, rank: null },
  { ...C, total: null, rank: null },
];

/**
 * Wilayah besar sintetis "L": 16 negara L01..L16.
 * total menurun dari 160 per 10; L10 dan L11 seri (70) di peringkat #10.
 */
export function makeLargeRegion() {
  const totals = [160, 150, 140, 130, 120, 110, 100, 90, 80, 70, 70, 50, 40, 30, 20, 10];
  const ranks = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 10, 12, 13, 14, 15, 16];
  const countries = totals.map((_, i) => {
    const id = `L${String(i + 1).padStart(2, '0')}`;
    return { countryId: id, label: `Negara ${id}`, regionId: 'L', geometryId: null };
  });
  const countrySummary = countries.map((c, i) => ({
    countryId: c.countryId, label: c.label, regionId: 'L', total: totals[i], rank: ranks[i],
  }));
  return { countries, countrySummary, regions: [{ regionId: 'L', label: 'L' }] };
}
