/**
 * SYNTHETIC data from the example table in the contract document. For core tests only.
 * A missing row means "unavailable". B/1995 is an explicit zero.
 */
export function sampleData() {
  return {
    meta: {
      schemaVersion: 1,
      source: 'synthetic',
      release: 'sample',
      yearMin: 1992,
      yearMax: 1995,
      coveredYears: [1992, 1994, 1995],
      totalIncidents: 74,
      classBreaks: [1, 21],
    },
    regions: [
      { regionId: 'R', label: 'Region R' },
      { regionId: 'S', label: 'Region S' },
    ],
    countries: [
      { countryId: 'A', label: 'Country A', regionId: 'R', geometryId: 'geo-a' },
      { countryId: 'B', label: 'Country B', regionId: 'R', geometryId: 'geo-b' },
      { countryId: 'C', label: 'Country C', regionId: 'S', geometryId: null },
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
