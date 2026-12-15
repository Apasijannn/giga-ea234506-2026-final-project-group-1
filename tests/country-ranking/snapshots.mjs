/**
 * Snapshot SINTETIS untuk tes F3. Bukan data GTD.
 * Angka dari tabel fixture di brief (A/B/C, wilayah R/S, 1992–1995); label mengikuti fixture resmi
 * (tests/fixtures/dashboard.json di branch F1): "Wilayah R", "Negara A".
 * Peringkat ditulis tangan untuk tes unit; tes integrasi (store-integration.test.mjs) memakai store asli.
 *
 * Bentuk mengikuti core/store.mjs dan core/query.mjs (Dayyan):
 *   snapshot = { loadState, state, regions[], countries[], countrySummaries[], ... }
 *   countrySummaries[i] = { countryId, label, regionId, geometryId, startYear, endYear,
 *                           total: number|null, status: 'complete'|'partial'|'unavailable',
 *                           observedYears, coveredYears, rank: number|null, rankScope: regionId|null }
 */

export const REGIONS = [
  { regionId: 'R', label: 'Wilayah R' },
  { regionId: 'S', label: 'Wilayah S' },
];

export const COUNTRIES = [
  { countryId: 'B', label: 'Negara B', regionId: 'R', geometryId: 'shape-b' },
  { countryId: 'A', label: 'Negara A', regionId: 'R', geometryId: 'shape-a' },
  { countryId: 'C', label: 'Negara C', regionId: 'S', geometryId: null },
];

const byId = Object.fromEntries(COUNTRIES.map((c) => [c.countryId, c]));

/** Satu baris ringkasan berbentuk keluaran query.mjs. */
export function summaryRow(country, { total, rank, status, observedYears = 0, coveredYears = 3 }, scope = {}) {
  const base = typeof country === 'string' ? byId[country] : country;
  return {
    ...base,
    startYear: scope.startYear ?? 1992,
    endYear: scope.endYear ?? 1995,
    total,
    status: status ?? (total === null ? 'unavailable' : 'complete'),
    observedYears,
    coveredYears,
    rank,
    rankScope: scope.regionId ?? null,
  };
}

export function makeSnapshot({
  state = {}, countrySummaries, loadState = 'ready', countries = COUNTRIES, regions = REGIONS,
} = {}) {
  const ready = loadState === 'ready';
  return {
    loadState,
    geometryState: 'ready',
    geometry: null,
    meta: null,
    regions: ready ? regions : [],
    countries: ready ? countries : [],
    state: ready
      ? { regionId: null, countryId: null, startYear: 1992, endYear: 1995, detailYear: null, ...state }
      : null,
    rangeError: null,
    notice: null,
    countrySummaries: ready ? countrySummaries : [],
    regionTotals: [],
    globalTotal: null,
    activeRows: [],
    annualTotals: [],
  };
}

const R = { regionId: 'R' };

/** R, 1992–1995: A 44 #1, B 20 #2. */
export const SUMMARY_R_FULL = [
  summaryRow('A', { total: 44, rank: 1, observedYears: 3 }, R),
  summaryRow('B', { total: 20, rank: 2, observedYears: 3 }, R),
];

/** Semua wilayah, 1992–1995: A 44 #1, B 20 #2, C 10 #3 (C parsial: 2 dari 3 tahun tercakup). */
export const SUMMARY_ALL_FULL = [
  summaryRow('A', { total: 44, rank: 1, observedYears: 3 }),
  summaryRow('B', { total: 20, rank: 2, observedYears: 3 }),
  summaryRow('C', { total: 10, rank: 3, status: 'partial', observedYears: 2 }),
];

/** R, 1992–1994: A 20 dan B 20, seri #1. */
export const SUMMARY_R_TIE = [
  summaryRow('B', { total: 20, rank: 1, observedYears: 2, coveredYears: 2 }, { ...R, endYear: 1994 }),
  summaryRow('A', { total: 20, rank: 1, observedYears: 2, coveredYears: 2 }, { ...R, endYear: 1994 }),
];

const Y1995 = { startYear: 1995, endYear: 1995 };
/** Semua wilayah, hanya 1995: A 24 #1, C 3 #2, B 0 #3 (nol eksplisit). */
export const SUMMARY_ALL_1995 = [
  summaryRow('A', { total: 24, rank: 1, observedYears: 1, coveredYears: 1 }, Y1995),
  summaryRow('C', { total: 3, rank: 2, observedYears: 1, coveredYears: 1 }, Y1995),
  summaryRow('B', { total: 0, rank: 3, observedYears: 1, coveredYears: 1 }, Y1995),
];

const Y1992 = { startYear: 1992, endYear: 1992 };
/** Semua wilayah, hanya 1992: C tidak tersedia. */
export const SUMMARY_ALL_1992 = [
  summaryRow('B', { total: 15, rank: 1, observedYears: 1, coveredYears: 1 }, Y1992),
  summaryRow('A', { total: 8, rank: 2, observedYears: 1, coveredYears: 1 }, Y1992),
  summaryRow('C', { total: null, rank: null, coveredYears: 1 }, Y1992),
];

const Y1993 = { startYear: 1993, endYear: 1993 };
/** Semua wilayah, hanya 1993: tidak ada observasi sama sekali (1993 tidak tercakup). */
export const SUMMARY_ALL_1993 = [
  summaryRow('A', { total: null, rank: null, coveredYears: 0 }, Y1993),
  summaryRow('B', { total: null, rank: null, coveredYears: 0 }, Y1993),
  summaryRow('C', { total: null, rank: null, coveredYears: 0 }, Y1993),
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
  const countrySummaries = countries.map((c, i) =>
    summaryRow(c, { total: totals[i], rank: ranks[i], observedYears: 3 }, { regionId: 'L' }));
  return { countries, countrySummaries, regions: [{ regionId: 'L', label: 'Wilayah L' }] };
}
