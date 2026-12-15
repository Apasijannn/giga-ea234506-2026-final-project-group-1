/**
 * store.mjs: one state for every panel.
 * Owner: Dayyan. Panels only read the snapshot and send actions; they keep no copy of the filters.
 *
 * Actions from panels, through dispatch:
 *   { type: 'SET_PERIOD', startYear, endYear }
 *   { type: 'SET_REGION', regionId }          null = all regions
 *   { type: 'SET_COUNTRY', countryId }        null = all countries
 *   { type: 'SET_DETAIL_YEAR', detailYear }   null = none selected
 *   { type: 'RESET' }
 *   { type: 'RETRY', target }                 'data' (default) or 'geometry'
 *
 * Called by app.mjs: setData(data), setLoadError(), setGeometryState('ready', geojson) or setGeometryState('error').
 *
 * Years must be numbers and IDs must match the data exactly. <select> values are always strings, so
 * convert them first. Malformed values throw RangeError; an invalid range from the user becomes rangeError.
 */
import { runQuery } from './query.mjs';

const NO_RESULT = { countrySummaries: [], regionTotals: [], globalTotal: null, activeRows: [], annualTotals: [] };

export function createStore({ onRetry = () => {} } = {}) {
  const listeners = new Set();
  let data = null;
  let loadState = 'loading';
  let geometryState = 'loading';
  let geometry = null;
  let state = null;
  let rangeError = null;
  let notice = null;
  let snapshot = build();

  function build() {
    return {
      loadState,
      geometryState,
      geometry,
      meta: data?.meta ?? null,
      regions: data?.regions ?? [],
      countries: data?.countries ?? [],
      state,
      rangeError,
      notice,
      ...(data ? runQuery(data, state) : NO_RESULT),
    };
  }

  function publish() {
    snapshot = build();
    listeners.forEach((listener) => listener(snapshot));
  }

  function replaceData(nextData, nextLoadState) {
    data = nextData;
    loadState = nextLoadState;
    state = data && defaultState(data.meta);
    rangeError = null;
    notice = null;
    publish();
  }

  function setGeometryState(next, nextGeometry = null) {
    geometryState = next;
    geometry = nextGeometry;
    publish();
  }

  function dispatch(action) {
    if (action.type === 'RETRY') {
      const target = action.target ?? 'data';
      if (target === 'geometry') setGeometryState('loading');
      else replaceData(null, 'loading');
      onRetry(target);
      return;
    }
    if (!data) return;

    const change = reduce(data, state, action);
    state = { ...state, ...change.state };
    rangeError = change.rangeError ?? null;
    notice = change.notice ?? null;
    publish();
  }

  return {
    dispatch,
    getSnapshot: () => snapshot,
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    setData: (nextData) => replaceData(nextData, 'ready'),
    setLoadError: () => replaceData(null, 'error'),
    setGeometryState,
  };
}

function defaultState(meta) {
  return { regionId: null, countryId: null, startYear: meta.yearMin, endYear: meta.yearMax, detailYear: null };
}

/** Returns { state, rangeError, notice }; state holds only the fields that changed. */
function reduce(data, state, action) {
  switch (action.type) {
    case 'SET_PERIOD': {
      const { startYear, endYear } = action;
      requireValid(Number.isInteger(startYear) && Number.isInteger(endYear), action);
      const invalid = (code) => ({ rangeError: { code, startYear, endYear } });
      if (startYear > endYear) return invalid('REVERSED');
      if (startYear < data.meta.yearMin || endYear > data.meta.yearMax) return invalid('OUT_OF_RANGE');

      const { detailYear } = state;
      if (detailYear === null || (detailYear >= startYear && detailYear <= endYear)) {
        return { state: { startYear, endYear } };
      }
      return {
        state: { startYear, endYear, detailYear: null },
        notice: { code: 'DETAIL_YEAR_CLEARED', detailYear },
      };
    }

    case 'SET_REGION': {
      const { regionId } = action;
      requireValid(regionId === null || data.regions.some((region) => region.regionId === regionId), action);
      const { countryId } = state;
      if (regionId === null || countryId === null || regionOf(data, countryId) === regionId) {
        return { state: { regionId } };
      }
      return {
        state: { regionId, countryId: null },
        notice: { code: 'COUNTRY_CLEARED', countryId, regionId },
      };
    }

    case 'SET_COUNTRY': {
      const { countryId } = action;
      const countryRegion = regionOf(data, countryId);
      const inScope = state.regionId === null || countryRegion === state.regionId;
      requireValid(countryId === null || (countryRegion !== undefined && inScope), action);
      return { state: { countryId } };
    }

    case 'SET_DETAIL_YEAR': {
      const { detailYear } = action;
      const inPeriod = Number.isInteger(detailYear) && detailYear >= state.startYear && detailYear <= state.endYear;
      requireValid(detailYear === null || inPeriod, action);
      return { state: { detailYear } };
    }

    case 'RESET':
      return { state: defaultState(data.meta) };

    default:
      return requireValid(false, action);
  }
}

function regionOf(data, countryId) {
  return data.countries.find((country) => country.countryId === countryId)?.regionId;
}

function requireValid(condition, action) {
  if (!condition) throw new RangeError(`Invalid action: ${JSON.stringify(action)}`);
}
