import { createStatusAnnouncer } from './core/accessibility.mjs';
import { createDashboardLoader } from './core/loader.mjs';
import { createStore } from './core/store.mjs';
import { deriveModel as deriveTimeCoverage } from './features/time-coverage/model.mjs';
import { mount as mountTimeCoverage } from './features/time-coverage/view.mjs';
import { deriveModel as deriveRegionalExplorer } from './features/regional-explorer/model.mjs';
import { mount as mountRegionalExplorer } from './features/regional-explorer/view.mjs';
import { deriveModel as deriveCountryRanking } from './features/country-ranking/model.mjs';
import { mount as mountCountryRanking } from './features/country-ranking/view.mjs';
import { deriveModel as deriveDataInspector } from './features/data-inspector/model.mjs';
import { mount as mountDataInspector } from './features/data-inspector/view.mjs';
import { buildAnnualSeries, deriveModel as deriveTemporalAnalysis } from './features/temporal-analysis/model.mjs';
import { mount as mountTemporalAnalysis } from './features/temporal-analysis/view.mjs';

export function getDashboardRoots(page) {
  function requireSlot(id) {
    const matches = page.querySelectorAll(`#${id}`);
    if (matches.length !== 1) {
      throw new Error(`Expected exactly one #${id} slot; found ${matches.length}.`);
    }
    return matches[0];
  }

  return {
    f1: requireSlot('f1-controls'),
    f2: { controls: requireSlot('f2-controls'), content: requireSlot('f2-content') },
    f3: { controls: requireSlot('f3-controls'), content: requireSlot('f3-content') },
    f4: requireSlot('f4-content'),
    f5: requireSlot('f5-content'),
    status: requireSlot('app-status'),
    retryData: requireSlot('retry-data'),
  };
}

export function deriveDashboardModels(snapshot, annualSeries) {
  const { state, rangeError, loadState } = snapshot;
  if (loadState !== 'ready' || rangeError) annualSeries = buildAnnualSeries();
  else annualSeries ??= buildAnnualSeries({ ...state, annualTotals: snapshot.annualTotals });
  // F2/F3 do not consume rangeError; clear their answers while F1 repairs the period.
  const analyticalSnapshot = rangeError ? { ...snapshot, loadState: 'loading' } : snapshot;
  const scopeLabel = snapshot.countries.find(country => country.countryId === state?.countryId)?.label
    ?? snapshot.regions.find(region => region.regionId === state?.regionId)?.label ?? 'Global';
  const f5 = {
    ...deriveTemporalAnalysis({ annualSeries, detailYear: state?.detailYear }),
    scopeLabel, loadState: snapshot.loadState, rangeError: snapshot.rangeError,
  };
  const detail = f5.detail
    ? ` ${f5.detail.year}: ${f5.detail.incidents === null ? 'No observation available' : `${f5.detail.incidents} recorded incidents`}.` : '';
  const total = state?.countryId !== null
    ? snapshot.countrySummaries.find(row => row.countryId === state?.countryId)?.total
    : state?.regionId !== null
      ? snapshot.regionTotals.find(row => row.regionId === state?.regionId)?.total : snapshot.globalTotal?.total;
  const notice = snapshot.notice?.code === 'COUNTRY_CLEARED'
    ? ' The country selection was cleared because it is outside the active region.'
    : snapshot.notice?.code === 'DETAIL_YEAR_CLEARED'
      ? ` The detail year ${snapshot.notice.detailYear} was cleared because it is outside the active period.` : '';
  const announcement = snapshot.loadState === 'loading' ? 'Loading dashboard data…'
    : snapshot.loadState === 'error' ? 'Dashboard data could not be loaded. Previous answers have been cleared. Retry loading data.'
      : snapshot.rangeError ? 'The selected year range is invalid. Analytical answers have been cleared. Correct the period or reset.'
        : `${scopeLabel}. ${state.startYear}–${state.endYear}. ${total === null ? 'No observations available' : `${total} recorded incidents (observed total)`}.${detail}${notice}`;
  return {
    f1: deriveTimeCoverage(snapshot),
    f2: deriveRegionalExplorer(analyticalSnapshot),
    f3: rangeError ? { ...deriveCountryRanking(analyticalSnapshot), status: 'error',
      message: 'The selected year range is invalid. Correct the period or reset.' } : deriveCountryRanking(snapshot),
    f4: deriveDataInspector({ ...snapshot, annualSeries }),
    f5,
    announcement,
  };
}

const featureMounts = {
  f1: mountTimeCoverage, f2: mountRegionalExplorer, f3: mountCountryRanking,
  f4: mountDataInspector, f5: mountTemporalAnalysis,
};

export function startDashboard(roots, { loader = createDashboardLoader(), mounts = featureMounts } = {}) {
  let destroyed = false;
  let previous;
  let annualSeries;
  const store = createStore({
    onRetry(target) {
      if (target === 'geometry') loadGeometry();
      else loadData();
    },
  });
  const views = Object.fromEntries(Object.entries(mounts).map(([id, mount]) => [id, mount(roots[id], store.dispatch)]));
  const status = createStatusAnnouncer(roots.status);
  roots.status.lang = 'en';

  function render(snapshot) {
    const contextKeys = ['regionId', 'countryId', 'startYear', 'endYear'];
    if (!previous || previous.meta !== snapshot.meta || previous.loadState !== snapshot.loadState
      || previous.rangeError !== snapshot.rangeError
      || contextKeys.some(key => previous.state?.[key] !== snapshot.state?.[key])) {
      annualSeries = snapshot.loadState === 'ready' && !snapshot.rangeError
        ? buildAnnualSeries({ ...snapshot.state, annualTotals: snapshot.annualTotals }) : buildAnnualSeries();
    }
    previous = snapshot;
    const models = deriveDashboardModels(snapshot, annualSeries);
    for (const [id, view] of Object.entries(views)) view.render(models[id]);
    roots.f2.content.hidden = Boolean(snapshot.rangeError);
    roots.retryData.hidden = models.f1.status !== 'load-error' && models.f1.status !== 'metadata-error';
    status.announce(models.announcement);
  }

  async function loadData() {
    const result = await loader.loadData();
    if (destroyed) return;
    if (result.status === 'ready') store.setData(result.value);
    else if (result.status === 'error') store.setLoadError();
  }

  async function loadGeometry() {
    const result = await loader.loadGeometry();
    if (destroyed) return;
    if (result.status === 'ready') store.setGeometryState('ready', result.value);
    else if (result.status === 'error') store.setGeometryState('error');
  }

  function retryData() {
    roots.f1.focus();
    store.dispatch({ type: 'RETRY', target: 'data' });
  }
  roots.retryData.addEventListener('click', retryData);
  const unsubscribe = store.subscribe(render);
  render(store.getSnapshot());
  const ready = Promise.all([loadData(), loadGeometry()]);
  return {
    ready,
    dispatch(action) { if (!destroyed) store.dispatch(action); },
    getSnapshot: store.getSnapshot,
    destroy() {
      if (destroyed) return;
      destroyed = true;
      unsubscribe();
      roots.retryData.removeEventListener('click', retryData);
      for (const view of Object.values(views)) view.destroy?.();
      status.clear();
    },
  };
}

if (typeof document !== 'undefined') {
  try {
    startDashboard(getDashboardRoots(document));
  } catch (error) {
    const status = document.getElementById('app-status');
    if (status) {
      status.lang = 'en';
      status.classList.remove('app-status--announcer');
      status.textContent = 'The dashboard layout is incomplete. Panels could not be loaded.';
    }
    console.error(error);
  }
}
