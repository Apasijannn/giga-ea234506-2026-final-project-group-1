import { createStatusAnnouncer } from './core/accessibility.mjs';
import { createDashboardLoader } from './core/loader.mjs';
import { createStore } from './core/store.mjs';
import { deriveModel as deriveTimeCoverage } from './features/time-coverage/model.mjs';
import { mount as mountTimeCoverage } from './features/time-coverage/view.mjs';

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

function startDashboard(roots) {
  const loader = createDashboardLoader();
  const store = createStore({
    onRetry(target) {
      if (target === 'data') loadData();
    },
  });
  const timeCoverage = mountTimeCoverage(roots.f1, store.dispatch);
  const status = createStatusAnnouncer(roots.status);
  roots.status.lang = 'id';
  roots.status.classList.add('app-status--announcer');

  function render(snapshot) {
    const model = deriveTimeCoverage(snapshot);
    timeCoverage.render(model);
    roots.retryData.hidden = model.status !== 'load-error' && model.status !== 'metadata-error';
    status.announce(model.calendar ? `${model.startYear}–${model.endYear}. ${model.message}` : model.message);
  }

  async function loadData() {
    const result = await loader.loadData();
    if (result.status === 'ready') store.setData(result.value);
    else if (result.status === 'error') store.setLoadError();
  }

  roots.retryData.addEventListener('click', () => {
    roots.f1.focus();
    store.dispatch({ type: 'RETRY', target: 'data' });
  });
  store.subscribe(render);
  render(store.getSnapshot());
  loadData();
}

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
