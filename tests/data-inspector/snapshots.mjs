/** Synthetic F4 inputs only, transcribed from the MD. Never used by production. */
const series = {
 A: [8, null, 12, 24], B: [15, null, 5, 0], C: [null, null, 7, 3],
 R: [23, null, 17, 24], global: [23, null, 24, 27]
};
const totals = { A: 44, B: 20, C: 10, R: 64, global: 74 };
export function example(key = 'A', detailYear = 1995) {
 const isCountry = ['A', 'B', 'C'].includes(key);
 const region = key === 'C' ? 'S' : 'R';
 return {
  loadState: 'ready',
  state: { startYear: 1992, endYear: 1995, countryId: isCountry ? key : null, regionId: key === 'global' ? null : region, detailYear },
  summary: { scope: isCountry ? 'country' : key === 'global' ? 'global' : 'region', label: isCountry ? `Negara ${key}` : key === 'global' ? 'Global' : 'Wilayah R',
   regionLabel: `Wilayah ${region}`, countryId: isCountry ? key : null, regionId: key === 'global' ? null : region,
   startYear: 1992, endYear: 1995, total: totals[key], coverage: 'partial', rank: key === 'B' ? 2 : 1, rankScope: `di ${region}` },
  annualSeries: series[key].map((incidents, index) => ({ year: 1992 + index, incidents,
   coverage: incidents === null ? 'unavailable' : (key === 'global' && index === 0 ? 'partial' : 'complete'),
   reason: incidents === null ? (index === 1 ? 'Tahun 1993 tidak tercakup pada fixture.' : 'Tidak ada observasi terkonfirmasi untuk negara dan tahun ini.') : '' }))
 };
}
