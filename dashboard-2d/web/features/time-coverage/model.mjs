const isYear = (value) => Number.isInteger(value) && value >= 1000 && value <= 9999;

export function deriveModel({ loadState, meta, state, rangeError }) {
  if (loadState === 'loading') {
    return { status: 'loading', message: 'Memuat cakupan tahun…' };
  }
  if (loadState === 'error') {
    return { status: 'load-error', message: 'Cakupan tahun tidak dapat dimuat.' };
  }

  const { yearMin, yearMax, coveredYears } = meta ?? {};
  if (!isYear(yearMin) || !isYear(yearMax) || yearMin > yearMax || !Array.isArray(coveredYears)) {
    return { status: 'metadata-error', message: 'Metadata cakupan tahun tidak valid. Analisis tidak tersedia.' };
  }
  let previous = yearMin - 1;
  for (const year of coveredYears) {
    if (!isYear(year) || year <= previous || year > yearMax) {
      return { status: 'metadata-error', message: 'Metadata cakupan tahun tidak valid. Analisis tidak tersedia.' };
    }
    previous = year;
  }

  const { startYear, endYear } = rangeError ?? state;
  const period = { yearMin, yearMax, startYear, endYear };
  if (!isYear(startYear) || !isYear(endYear) || startYear < yearMin || startYear > yearMax
    || endYear < yearMin || endYear > yearMax) {
    return { ...period, status: 'invalid-period', message: `Pilih tahun antara ${yearMin} dan ${yearMax}.` };
  }
  if (startYear > endYear) {
    return { ...period, status: 'invalid-period', message: 'Tahun Dari tidak boleh sesudah tahun Sampai.' };
  }

  const missingYears = [];
  let coveredIndex = 0;
  while (coveredIndex < coveredYears.length && coveredYears[coveredIndex] < startYear) coveredIndex++;
  for (let year = startYear; year <= endYear; year++) {
    if (coveredYears[coveredIndex] === year) coveredIndex++;
    else missingYears.push(year);
  }
  const yearCount = endYear - startYear + 1;
  const coveredCount = yearCount - missingYears.length;
  const status = coveredCount === 0 ? 'empty' : 'ready';
  const message = coveredCount === 0
    ? `Tidak ada tahun tercakup dalam periode ini (0 dari ${yearCount} tahun).`
    : `${coveredCount} dari ${yearCount} tahun tersedia.`;
  return { ...period, status, message, yearCount, coveredCount, missingYears };
}
