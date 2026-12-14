/** F4 consumes shared summaries without recalculating totals/ranks.
 * App supplies annualSeries from the SAME calendar-completed series used by F5.
 * runQuery.activeRows is not a calendar series: F4 never expands or aggregates it.
 */
const count = value => Number.isSafeInteger(value) && value >= 0;
const year = value => Number.isInteger(value) && value >= 1 && value <= 9999;
const text = value => typeof value === 'string' && value.trim().length > 0;
const number = new Intl.NumberFormat('id-ID');
const valueText = (value, coverage) => value === null ? 'Tidak tersedia' :
  `${number.format(value)} insiden tercatat${coverage === 'partial' ? ' (teramati; cakupan parsial)' : ''}`;
function validObservation(value, coverage) {
  return coverage === 'unavailable' ? value === null :
    ['complete', 'partial'].includes(coverage) && count(value);
}
function blocked(kind, message, retry = false) {
  return { kind, message, retry, rows: [], announcement: message };
}
/** Adapt Dayyan's store snapshot to the F4 view boundary.
 * annualSeries is supplied by app/F5, not computed here. Its row shape remains
 * {year, incidents, coverage, reason?}; agree this boundary with the F5 owner.
 */
export function fromSharedSnapshot(snapshot, annualSeries = snapshot?.annualSeries) {
  if (!snapshot || snapshot.loadState !== 'ready' || !snapshot.state) return snapshot;
  const s = snapshot.state;
  const country = s.countryId !== null;
  const scope = country ? 'country' : s.regionId !== null ? 'region' : 'global';
  const region = snapshot.regions?.find(r => r.regionId === s.regionId);
  const item = country ? snapshot.countrySummaries?.find(r => r.countryId === s.countryId) :
    scope === 'region' ? snapshot.regionTotals?.find(r => r.regionId === s.regionId) : snapshot.globalTotal;
  const countryRegion = country ? snapshot.regions?.find(r => r.regionId === item?.regionId) : null;
  const rankRegion = country && item?.rankScope !== null ? snapshot.regions?.find(r => r.regionId === item?.rankScope) : null;
  const covered = snapshot.meta?.coveredYears;
  // Query status uses covered source years. Do not claim a complete calendar
  // period when source coverage has gaps, even if every covered year has rows.
  const periodYears = Number.isInteger(s.startYear) && Number.isInteger(s.endYear) ? s.endYear - s.startYear + 1 : 0;
  const coverageCount = Array.isArray(covered) ? new Set(covered.filter(y => y >= s.startYear && y <= s.endYear)).size : null;
  const calendarComplete = coverageCount === periodYears && periodYears > 0;
  const coverage = item?.status === 'complete' && !calendarComplete ? 'partial' : item?.status;
  return {
    loadState: snapshot.loadState, state: s, validationError: snapshot.rangeError,
    annualSeries,
    summary: item && {
      scope, label: country ? item.label : scope === 'region' ? region?.label : 'Global',
      regionLabel: countryRegion?.label, countryId: s.countryId, regionId: s.regionId,
      startYear: country ? item.startYear : s.startYear,
      endYear: country ? item.endYear : s.endYear,
      total: item.total, coverage, rank: item.rank,
      rankScope: country ? item.rankScope === null ? 'global' : rankRegion ? `di ${rankRegion.label}` : '' : '',
      reason: item.status === 'complete' && !calendarComplete ?
        'Status query berlaku pada tahun sumber yang tercakup; kelengkapan seluruh periode belum terkonfirmasi.' : ''
    }
  };
}
export function deriveModel(snapshot) {
  if (snapshot && !snapshot.summary && Array.isArray(snapshot.countrySummaries))
    snapshot = fromSharedSnapshot(snapshot);
  if (!snapshot || !['loading', 'ready', 'error'].includes(snapshot.loadState))
    return blocked('invalid', 'Kontrak data F4 tidak valid.');
  if (snapshot.loadState === 'loading') return blocked('loading', 'Memuat data insiden…');
  if (snapshot.loadState === 'error') return blocked('error', 'Data gagal dimuat. Jawaban sebelumnya dikosongkan.', true);
  const s = snapshot.state;
  if (!s || !year(s.startYear) || !year(s.endYear) || s.startYear > s.endYear)
    return blocked('invalid', 'Periode tidak valid: tahun awal harus kurang dari atau sama dengan tahun akhir.');
  if (!(s.countryId === null || text(s.countryId)) || !(s.regionId === null || text(s.regionId)) ||
      !(s.detailYear === null || year(s.detailYear) && s.detailYear >= s.startYear && s.detailYear <= s.endYear))
    return blocked('invalid', 'Pilihan negara, wilayah, atau tahun detail tidak valid.');
  if (snapshot.validationError) return blocked('invalid', 'Filter tidak valid. Periksa kembali periode dan pilihan lokasi.');
  if (snapshot.empty === true) return blocked('empty', 'Tidak ada hasil untuk filter ini.');
  const q = snapshot.summary;
  const scope = s.countryId !== null ? 'country' : s.regionId !== null ? 'region' : 'global';
  if (!q || q.scope !== scope || !text(q.label) || q.countryId !== s.countryId ||
      q.regionId !== s.regionId || q.startYear !== s.startYear || q.endYear !== s.endYear ||
      !validObservation(q.total, q.coverage) ||
      scope === 'country' && (!text(q.regionLabel) || !(q.rank === null || Number.isInteger(q.rank) && q.rank > 0) || !text(q.rankScope)))
    return blocked('invalid', 'Ringkasan bersama tidak sesuai konteks atau kontrak F4.');
  if (!Array.isArray(snapshot.annualSeries) || snapshot.annualSeries.length !== s.endYear - s.startYear + 1)
    return blocked('invalid', 'Seri tahunan bersama belum memuat kalender periode secara lengkap.');
  const seen = new Set();
  for (const row of snapshot.annualSeries) {
    if (!row || !year(row.year) || row.year < s.startYear || row.year > s.endYear || seen.has(row.year) ||
        !validObservation(row.incidents, row.coverage))
      return blocked('invalid', 'Seri tahunan bersama mengandung tahun atau nilai yang tidak valid.');
    seen.add(row.year);
  }
  const rows = snapshot.annualSeries.map(row => ({
    year: row.year, incidents: row.incidents, coverage: row.coverage,
    selected: row.year === s.detailYear,
    valueText: row.incidents === null ? '—' : number.format(row.incidents),
    statusText: row.coverage === 'unavailable' ? 'Tidak tersedia' : row.coverage === 'partial' ? 'Cakupan parsial' : 'Tersedia',
    reason: text(row.reason) ? row.reason : row.coverage === 'unavailable' ? 'Ketersediaan observasi belum dapat dipastikan.' : ''
  })).sort((a, b) => a.year - b.year);
  const selected = rows.find(row => row.selected);
  const period = `${s.startYear}–${s.endYear}`;
  const detail = selected ? `${selected.year}: ${valueText(selected.incidents, selected.coverage)}.${selected.reason ? ` ${selected.reason}` : ''}` :
    'Pilih tahun detail untuk memeriksa jumlah insiden dan ketersediaan observasinya.';
  const ranking = scope === 'country' ? q.rank === null ? `Peringkat ${q.rankScope}: tidak tersedia` : `Peringkat ${q.rankScope}: #${q.rank}` : '';
  const coverageText = q.coverage === 'complete' ? 'Cakupan periode terkonfirmasi lengkap.' : q.coverage === 'partial' ?
    'Total hanya mencakup observasi yang tersedia; bukan bukti kelengkapan periode.' : 'Total periode tidak tersedia.';
  return {
    kind: 'ready', scope, label: q.label, regionLabel: scope === 'country' ? q.regionLabel : '', period,
    periodText: valueText(q.total, q.coverage), coverageText, ranking,
    summaryReason: text(q.reason) ? q.reason : '', detailYear: s.detailYear, detail, rows,
    announcement: `${q.label}. Periode ${period}: ${valueText(q.total, q.coverage)}. ${detail}`
  };
}
