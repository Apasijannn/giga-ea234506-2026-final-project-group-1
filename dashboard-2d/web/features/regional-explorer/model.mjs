/**
 * model.mjs: snapshot bersama menjadi model peta F2. Fungsi murni, tanpa DOM.
 * Angka dan peringkat berasal dari query.mjs; tidak ada yang dihitung ulang di sini.
 */
import { formatCount, formatIncidents, formatPeriod, formatRank } from '../../core/format.mjs';

const STATUS_TEXT = { complete: 'Data lengkap', partial: 'Data sebagian', unavailable: 'Data tidak tersedia' };

export function deriveModel(snapshot) {
  const { loadState, geometryState, geometry, regions, state } = snapshot;
  const empty = {
    loadState, geometryState, regions, geometry, regionId: null, shapes: [], legend: [], regionList: [],
    unmapped: [], globalText: null, scopeText: null, selectionText: null, selectedGeometryId: null,
  };
  if (loadState !== 'ready') return empty;

  const context = {
    state,
    breaks: snapshot.meta.classBreaks,
    regionLabels: new Map(regions.map((region) => [region.regionId, region.label])),
    summaries: new Map(snapshot.countrySummaries.map((row) => [row.countryId, row])),
  };
  const features = geometry?.features ?? [];
  const mapped = matchGeometry(snapshot.countries, features);
  const selected = snapshot.countries.find((country) => country.countryId === state.countryId);
  const isMapped = (country) => mapped.get(country.geometryId)?.countryId === country.countryId;

  return {
    ...empty,
    regionId: state.regionId,
    shapes: features.map((feature) => toShape(feature, mapped.get(feature.id), context)),
    legend: toLegend(context.breaks),
    regionList: snapshot.regionTotals.map((row) => ({
      label: row.label,
      valueText: formatIncidents(row.total),
      rankText: formatRank(row.rank),
      statusText: STATUS_TEXT[row.status],
      active: row.regionId === state.regionId,
    })),
    unmapped: geometryState !== 'ready' ? [] : snapshot.countrySummaries
      .filter((row) => !isMapped(row))
      .map((row) => ({ label: row.label, valueText: formatIncidents(row.total) })),
    globalText: formatIncidents(snapshot.globalTotal.total),
    scopeText: scopeText(snapshot, context),
    selectionText: selected ? selectionText(context.summaries.get(selected.countryId), geometryState, isMapped(selected)) : null,
    selectedGeometryId: selected && isMapped(selected) ? selected.geometryId : null,
  };
}

/** Satu bentuk untuk satu negara. Negara berikutnya dengan bentuk sama dilaporkan sebagai tanpa batas. */
function matchGeometry(countries, features) {
  const ids = new Set(features.map((feature) => feature.id));
  const mapped = new Map();
  for (const country of countries) {
    if (ids.has(country.geometryId) && !mapped.has(country.geometryId)) mapped.set(country.geometryId, country);
  }
  return mapped;
}

function toShape(feature, country, { state, breaks, regionLabels, summaries }) {
  const geometryId = feature.id;
  if (!country) {
    return {
      geometryId,
      fill: state.regionId === null ? 'unavailable' : 'outside',
      preview: [feature.properties.name, 'Tidak ada padanan di sumber data'],
    };
  }

  const regionLabel = regionLabels.get(country.regionId);
  const row = summaries.get(country.countryId);
  if (!row) {
    return { geometryId, fill: 'outside', preview: [country.label, regionLabel, 'Di luar wilayah aktif'] };
  }

  const identity = [country.label, regionLabel, formatPeriod(row.startYear, row.endYear)];
  if (row.total === null) {
    return { geometryId, fill: 'unavailable', preview: [...identity, STATUS_TEXT.unavailable] };
  }
  const coverage = row.status === 'partial' ? ` (${row.observedYears} dari ${row.coveredYears} tahun tercakup)` : '';
  const rankScope = row.rankScope === null ? 'dari semua wilayah' : `di ${regionLabels.get(row.rankScope)}`;
  return {
    geometryId,
    fill: fillOf(row.total, breaks),
    preview: [
      ...identity,
      `${formatIncidents(row.total)} tercatat${coverage}`,
      `Peringkat ${formatRank(row.rank)} ${rankScope}`,
    ],
  };
}

/** breaks = batas bawah tiap kelas positif, menaik, dimulai dari 1. */
function fillOf(total, breaks) {
  if (total === 0) return 'zero';
  return `class-${breaks.filter((lower) => total >= lower).length}`;
}

function toLegend(breaks) {
  return [
    { fill: 'zero', label: '0 (tercatat nol)' },
    ...breaks.map((lower, index) => ({
      fill: `class-${index + 1}`,
      label: index + 1 < breaks.length
        ? `${formatCount(lower)}–${formatCount(breaks[index + 1] - 1)}`
        : `${formatCount(lower)}+`,
    })),
    { fill: 'unavailable', label: STATUS_TEXT.unavailable },
    { fill: 'outside', label: 'Di luar wilayah aktif' },
  ];
}

function scopeText({ regionTotals, globalTotal }, { state, regionLabels }) {
  const total = state.regionId === null
    ? globalTotal.total
    : regionTotals.find((row) => row.regionId === state.regionId).total;
  const scope = state.regionId === null ? 'Semua wilayah' : regionLabels.get(state.regionId);
  return `${formatPeriod(state.startYear, state.endYear)} · ${scope}: ${formatIncidents(total)}`;
}

function selectionText(row, geometryState, isMapped) {
  const value = row.total === null ? 'data tidak tersedia' : formatIncidents(row.total);
  const missing = geometryState === 'ready' && !isMapped ? ' Batas negara tidak tersedia di peta.' : '';
  return `Dipilih: ${row.label}, ${value}.${missing}`;
}
