/**
 * format.mjs: format teks bersama untuk semua fitur.
 * Pemilik: Sultan. API ini dipakai lintas fitur; ubah hanya setelah dibahas dengan pemakainya.
 */

export const UNAVAILABLE_LABEL = 'Tidak tersedia';

const countFormatter = new Intl.NumberFormat('id-ID', { maximumFractionDigits: 0 });

/** Jumlah insiden: 157204 -> "157.204"; null -> "Tidak tersedia". */
export function formatCount(value) {
  if (isMissing(value)) return UNAVAILABLE_LABEL;
  return countFormatter.format(value);
}

/** Jumlah dengan satuan: 24 -> "24 insiden"; null -> "Tidak tersedia". */
export function formatIncidents(value) {
  if (isMissing(value)) return UNAVAILABLE_LABEL;
  return `${formatCount(value)} insiden`;
}

/** Periode inklusif: (1992, 1995) -> "1992–1995"; (1995, 1995) -> "1995". */
export function formatPeriod(startYear, endYear) {
  if (startYear === endYear) return String(startYear);
  return `${startYear}–${endYear}`;
}

/** Peringkat: 1 -> "#1"; null -> "Tanpa peringkat". */
export function formatRank(rank) {
  if (isMissing(rank)) return 'Tanpa peringkat';
  return `#${rank}`;
}

/** Selisih absolut bertanda: 16 -> "+16"; -15 -> "−15" (U+2212); 0 -> "0". */
export function formatSignedDelta(delta) {
  if (isMissing(delta)) return UNAVAILABLE_LABEL;
  if (delta === 0) return '0';
  const sign = delta > 0 ? '+' : '−';
  return `${sign}${formatCount(Math.abs(delta))}`;
}

function isMissing(value) {
  return value === null || value === undefined;
}
