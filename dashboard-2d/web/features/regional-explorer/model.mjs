/**
 * model.mjs: turns the shared snapshot into the F2 map model. Pure functions, no DOM.
 * Counts and ranks come from query.mjs; nothing is recalculated here.
 */
import { formatCount, formatPeriod, formatRank } from '../../core/format.mjs';

const STATUS_TEXT = { complete: 'Complete data', partial: 'Partial data', unavailable: 'Data unavailable' };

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
      valueText: countText(row.total),
      rankText: row.rank === null ? 'Unranked' : formatRank(row.rank),
      statusText: STATUS_TEXT[row.status],
      active: row.regionId === state.regionId,
    })),
    unmapped: geometryState !== 'ready' ? [] : snapshot.countrySummaries
      .filter((row) => !isMapped(row))
      .map((row) => ({ label: row.label, valueText: countText(row.total) })),
    globalText: countText(snapshot.globalTotal.total),
    scopeText: scopeText(snapshot, context),
    selectionText: selected ? selectionText(context.summaries.get(selected.countryId), geometryState, isMapped(selected)) : null,
    selectedGeometryId: selected && isMapped(selected) ? selected.geometryId : null,
  };
}

/** One shape per country. A later country using the same shape is reported as having no boundary. */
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
      preview: [feature.properties.name, 'No match in the source data'],
    };
  }

  const regionLabel = regionLabels.get(country.regionId);
  const row = summaries.get(country.countryId);
  if (!row) {
    return { geometryId, fill: 'outside', preview: [country.label, regionLabel, 'Outside the active region'] };
  }

  const identity = [country.label, regionLabel, formatPeriod(row.startYear, row.endYear)];
  if (row.total === null) {
    return { geometryId, fill: 'unavailable', preview: [...identity, STATUS_TEXT.unavailable] };
  }
  const coverage = row.status === 'partial' ? ` (${row.observedYears} of ${row.coveredYears} covered years)` : '';
  const rankScope = row.rankScope === null ? 'across all regions' : `in ${regionLabels.get(row.rankScope)}`;
  return {
    geometryId,
    fill: fillOf(row.total, breaks),
    preview: [
      ...identity,
      `${countText(row.total, 'recorded incident')}${coverage}`,
      `Rank ${formatRank(row.rank)} ${rankScope}`,
    ],
  };
}

/** breaks = lower bound of each positive class, ascending, starting at 1. */
function fillOf(total, breaks) {
  if (total === 0) return 'zero';
  return `class-${breaks.filter((lower) => total >= lower).length}`;
}

function toLegend(breaks) {
  return [
    { fill: 'zero', label: '0 (recorded zero)' },
    ...breaks.map((lower, index) => ({
      fill: `class-${index + 1}`,
      label: index + 1 < breaks.length
        ? `${formatCount(lower)}–${formatCount(breaks[index + 1] - 1)}`
        : `${formatCount(lower)}+`,
    })),
    { fill: 'unavailable', label: STATUS_TEXT.unavailable },
    { fill: 'outside', label: 'Outside the active region' },
  ];
}

function scopeText({ regionTotals, globalTotal }, { state, regionLabels }) {
  const total = state.regionId === null
    ? globalTotal.total
    : regionTotals.find((row) => row.regionId === state.regionId).total;
  const scope = state.regionId === null ? 'All regions' : regionLabels.get(state.regionId);
  return `${formatPeriod(state.startYear, state.endYear)} · ${scope}: ${countText(total)}`;
}

function selectionText(row, geometryState, isMapped) {
  const value = row.total === null ? 'data unavailable' : countText(row.total);
  const missing = geometryState === 'ready' && !isMapped ? ' No boundary available on the map.' : '';
  return `Selected: ${row.label}, ${value}.${missing}`;
}

/** 1 -> "1 incident"; 44 -> "44 incidents"; null -> "Data unavailable". */
function countText(total, noun = 'incident') {
  if (total === null) return STATUS_TEXT.unavailable;
  return `${formatCount(total)} ${noun}${total === 1 ? '' : 's'}`;
}
