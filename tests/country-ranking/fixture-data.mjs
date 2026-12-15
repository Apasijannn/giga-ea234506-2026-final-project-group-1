/**
 * Data agregat SINTETIS untuk tes integrasi F3 dengan store asli. Bukan GTD.
 * Salinan isi tests/fixtures/dashboard.json (milik Fa'iz, branch fp/01-time-coverage) yang belum ada di main.
 * Setelah fixture resmi masuk main, ganti impor ini ke fixture resmi dan hapus file ini.
 */
export function fixtureData() {
  return {
    meta: {
      schemaVersion: 1,
      source: 'Fixture sintetis Track D — bukan GTD',
      release: 'fixture-v1',
      yearMin: 1992,
      yearMax: 1995,
      coveredYears: [1992, 1994, 1995],
      classBreaks: [1, 21],
      totalIncidents: 74,
    },
    regions: [
      { regionId: 'R', label: 'Wilayah R' },
      { regionId: 'S', label: 'Wilayah S' },
    ],
    countries: [
      { countryId: 'A', label: 'Negara A', regionId: 'R', geometryId: 'shape-a' },
      { countryId: 'B', label: 'Negara B', regionId: 'R', geometryId: 'shape-b' },
      { countryId: 'C', label: 'Negara C', regionId: 'S', geometryId: null },
    ],
    rows: [
      { year: 1992, regionId: 'R', countryId: 'A', incidents: 8 },
      { year: 1992, regionId: 'R', countryId: 'B', incidents: 15 },
      { year: 1994, regionId: 'R', countryId: 'A', incidents: 12 },
      { year: 1994, regionId: 'R', countryId: 'B', incidents: 5 },
      { year: 1994, regionId: 'S', countryId: 'C', incidents: 7 },
      { year: 1995, regionId: 'R', countryId: 'A', incidents: 24 },
      { year: 1995, regionId: 'R', countryId: 'B', incidents: 0 },
      { year: 1995, regionId: 'S', countryId: 'C', incidents: 3 },
    ],
  };
}
