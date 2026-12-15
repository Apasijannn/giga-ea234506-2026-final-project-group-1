/**
 * F3: model peringkat negara. Fungsi murni, tanpa DOM.
 * Pemilik: Sultan.
 *
 * Peringkat TIDAK dihitung di sini; dibaca dari ringkasan negara bersama (query.mjs, Dayyan).
 *
 * Kontrak input: snapshot dari core/store.mjs (Dayyan).
 *   snapshot = { loadState, state, regions[], countries[], countrySummaries[], ... }; state = null saat loading/error.
 *   countrySummaries: satu baris per negara dalam lingkup aktif (wilayah + periode, sebelum filter negara),
 *     sudah diurutkan dan diberi peringkat 1-1-3 oleh query.mjs:
 *     { countryId, label, regionId, total: number|null, status: 'complete'|'partial'|'unavailable', rank: number|null, ... }
 */

import { formatCount, formatPeriod, formatRank } from '../../core/format.mjs';

export const TOP_N = 10;

const collator = new Intl.Collator('id');
const byLabel = (a, b) => collator.compare(a.label, b.label);

export function deriveModel(snapshot) {
  const { loadState, state, regions, countries, countrySummaries } = snapshot;
  if (loadState !== 'ready') return notReadyModel(loadState);

  const regionLabels = new Map(regions.map((r) => [r.regionId, r.label]));
  const activeRegionLabel = state.regionId === null ? null : regionLabels.get(state.regionId);
  const scopeLabel = activeRegionLabel ?? 'Semua wilayah';
  // Di tengah kalimat: nama wilayah tetap kapital, "semua wilayah" huruf kecil.
  const scopeInSentence = activeRegionLabel ?? 'semua wilayah';
  const periodLabel = formatPeriod(state.startYear, state.endYear);

  const ranked = countrySummaries
    .filter((row) => row.total !== null)
    .sort((a, b) => a.rank - b.rank || byLabel(a, b));
  const unavailable = countrySummaries.filter((row) => row.total === null).sort(byLabel);

  const xMax = ranked.length > 0 ? Math.max(...ranked.map((r) => r.total)) : 0;
  const toRow = (row) => ({
    countryId: row.countryId,
    label: row.label,
    regionLabel: regionLabels.get(row.regionId),
    total: row.total,
    rank: row.rank,
    valueText: formatCount(row.total),
    rankText: formatRank(row.rank),
    // Total parsial: tidak semua tahun tercakup punya observasi. Teks sama dengan F4.
    coverageText: row.status === 'partial' ? 'Cakupan parsial' : null,
    barRatio: row.total !== null && xMax > 0 ? row.total / xMax : 0,
    isSelected: row.countryId === state.countryId,
  });

  const rankedRows = ranked.map(toRow);
  const unavailableRows = unavailable.map(toRow);
  const { rows, cutoffNote } = takeTop(rankedRows);
  const selectedRanked = rankedRows.find((r) => r.isSelected) ?? null;
  const selectedOutsideTop = selectedRanked && !rows.includes(selectedRanked) ? selectedRanked : null;

  const base = {
    heading: activeRegionLabel ? `Peringkat di ${activeRegionLabel}` : 'Peringkat global',
    scopeLabel,
    periodLabel,
    selectedCountryId: state.countryId,
    xMax,
    rows,
    cutoffNote,
    selectedOutsideTop,
    unavailableRows,
    tableRows: [...rankedRows, ...unavailableRows],
    tableToggleLabel: activeRegionLabel ? `Semua negara di ${activeRegionLabel}` : 'Semua negara, semua wilayah',
    caption: `Insiden tercatat dan peringkat per negara, ${scopeInSentence}, ${periodLabel}`,
    countryNotice: countryNotice(state, countries, scopeInSentence, unavailableRows, periodLabel),
    options: countryOptions(countries, state),
    controlDisabled: false,
    message: null,
  };

  if (rankedRows.length === 0) {
    return { ...base, status: 'empty', message: `Tidak ada data teramati untuk ${scopeInSentence} pada ${periodLabel}.` };
  }
  return { ...base, status: 'ready' };
}

/** Top N dengan seluruh seri di batas peringkat ke-N. */
function takeTop(rankedRows) {
  if (rankedRows.length <= TOP_N) return { rows: rankedRows, cutoffNote: null };
  const cutoffRank = rankedRows[TOP_N - 1].rank;
  const rows = rankedRows.filter((r) => r.rank <= cutoffRank);
  if (rows.length === rankedRows.length) return { rows, cutoffNote: null };
  const tieNote = rows.length > TOP_N ? `, termasuk seri di peringkat #${cutoffRank}` : '';
  return {
    rows,
    cutoffNote: `Menampilkan ${rows.length} dari ${rankedRows.length} negara berperingkat${tieNote}. Daftar lengkap ada di tabel.`,
  };
}

/** Opsi dari keanggotaan wilayah di seluruh dataset, bukan hasil filter periode. */
function countryOptions(countries, state) {
  const inScope = countries
    .filter((c) => state.regionId === null || c.regionId === state.regionId)
    .sort(byLabel);
  return [
    { value: null, label: 'Semua negara', selected: state.countryId === null },
    ...inScope.map((c) => ({ value: c.countryId, label: c.label, selected: c.countryId === state.countryId })),
  ];
}

function countryNotice(state, countries, scopeLabel, unavailableRows, periodLabel) {
  if (state.countryId === null) return null;
  const country = countries.find((c) => c.countryId === state.countryId);
  if (!country) {
    return { kind: 'invalid', text: `ID negara "${state.countryId}" tidak dikenal dalam dataset.` };
  }
  if (state.regionId !== null && country.regionId !== state.regionId) {
    return { kind: 'outside-scope', text: `${country.label} tidak termasuk ${scopeLabel}.` };
  }
  if (unavailableRows.some((r) => r.isSelected)) {
    return {
      kind: 'unavailable',
      text: `${country.label}: tidak ada data teramati pada ${periodLabel}, jadi tidak diberi peringkat.`,
    };
  }
  return null;
}

const NOT_READY_MESSAGES = {
  loading: 'Memuat data…',
  error: 'Data gagal dimuat, jadi peringkat tidak ditampilkan.',
};

/** Loading/error: kosongkan semua jawaban lama. */
function notReadyModel(loadState) {
  return {
    status: loadState,
    message: NOT_READY_MESSAGES[loadState],
    heading: 'Peringkat negara',
    scopeLabel: '',
    periodLabel: '',
    selectedCountryId: null,
    xMax: 0,
    rows: [],
    cutoffNote: null,
    selectedOutsideTop: null,
    unavailableRows: [],
    tableRows: [],
    tableToggleLabel: '',
    caption: '',
    countryNotice: null,
    options: [],
    controlDisabled: true,
  };
}
