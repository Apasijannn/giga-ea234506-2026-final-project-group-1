/**
 * Real country shapes with SYNTHETIC values, for the preview only.
 * Values come from a formula and regions from longitude. Neither describes any real country.
 * Shapes: github.com/johan/world.geo.json (public domain).
 */
const REGIONS = [
  { regionId: 'west', label: 'Synthetic region West', until: -30 },
  { regionId: 'central', label: 'Synthetic region Central', until: 50 },
  { regionId: 'east', label: 'Synthetic region East', until: 181 },
];
const YEARS = [1992, 1994, 1995]; // 1993 is missing on purpose

export function worldData(geometry) {
  const ids = geometry.features.map((feature) => feature.id);
  const features = geometry.features.filter(({ id }) => id !== 'ATA' && ids.indexOf(id) === ids.lastIndexOf(id));
  const countries = features.map((feature) => ({
    countryId: feature.id,
    label: feature.properties.name,
    regionId: REGIONS.find((region) => firstLongitude(feature.geometry) < region.until).regionId,
    geometryId: feature.id,
  }));
  countries.push({ countryId: 'none', label: 'Country without a shape', regionId: 'central', geometryId: null });

  // Every 11th country has no rows (unavailable); every 13th has explicit zeros.
  const rows = countries.flatMap(({ countryId, regionId }, index) => (index % 11 === 5 ? [] : YEARS.map((year, i) => ({
    year, regionId, countryId, incidents: index % 13 === 7 ? 0 : Math.round(((index * 37 + i * 11) % 100) ** 2 / 25) + 1,
  }))));

  return {
    meta: {
      schemaVersion: 1, source: 'synthetic', release: 'preview', yearMin: 1992, yearMax: 1995, coveredYears: YEARS,
      totalIncidents: rows.reduce((sum, row) => sum + row.incidents, 0), classBreaks: [1, 51, 201, 501, 901],
    },
    regions: REGIONS.map(({ regionId, label }) => ({ regionId, label })),
    countries,
    rows,
  };
}

function firstLongitude({ type, coordinates }) {
  return type === 'MultiPolygon' ? coordinates[0][0][0][0] : coordinates[0][0][0];
}
