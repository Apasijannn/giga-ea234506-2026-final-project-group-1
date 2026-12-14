/**
 * Data SINTETIS dari tabel contoh di dokumen kontrak. Hanya untuk tes core.
 * Baris yang tidak ada berarti "tidak tersedia". B/1995 adalah nol eksplisit.
 */
export function sampleData() {
  return {
    meta: {
      schemaVersion: 1,
      source: 'sintetis',
      release: 'contoh',
      yearMin: 1992,
      yearMax: 1995,
      coveredYears: [1992, 1994, 1995],
      totalIncidents: 74,
      classBreaks: [1, 21],
    },
    regions: [
      { regionId: 'R', label: 'Wilayah R' },
      { regionId: 'S', label: 'Wilayah S' },
    ],
    countries: [
      { countryId: 'A', label: 'Negara A', regionId: 'R', geometryId: 'geo-a' },
      { countryId: 'B', label: 'Negara B', regionId: 'R', geometryId: 'geo-b' },
      { countryId: 'C', label: 'Negara C', regionId: 'S', geometryId: null },
    ],
    rows: [
      { year: 1992, regionId: 'R', countryId: 'A', incidents: 8 },
      { year: 1994, regionId: 'R', countryId: 'A', incidents: 12 },
      { year: 1995, regionId: 'R', countryId: 'A', incidents: 24 },
      { year: 1992, regionId: 'R', countryId: 'B', incidents: 15 },
      { year: 1994, regionId: 'R', countryId: 'B', incidents: 5 },
      { year: 1995, regionId: 'R', countryId: 'B', incidents: 0 },
      { year: 1994, regionId: 'S', countryId: 'C', incidents: 7 },
      { year: 1995, regionId: 'S', countryId: 'C', incidents: 3 },
    ],
  };
}
