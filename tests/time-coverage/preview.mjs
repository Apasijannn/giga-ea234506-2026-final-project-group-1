import { createStore } from '../../dashboard-2d/web/core/store.mjs';
import { deriveModel } from '../../dashboard-2d/web/features/time-coverage/model.mjs';
import { mount } from '../../dashboard-2d/web/features/time-coverage/view.mjs';

const store = createStore({ onRetry: load });
const panel = mount(document.querySelector('#time-coverage'), store.dispatch);
const live = document.querySelector('#announcement');
const retry = document.querySelector('#retry');

function render(snapshot) {
  const model = deriveModel(snapshot);
  panel.render(model);
  retry.hidden = model.status !== 'load-error' && model.status !== 'metadata-error';
  live.textContent = model.missingYears
    ? `${model.startYear}–${model.endYear}. ${model.message}${model.missingYears.length
      ? ` Tahun tidak tersedia: ${model.missingYears.join(', ')}.` : ''}`
    : model.message;
}

async function load() {
  try {
    const response = await fetch('../fixtures/dashboard.json');
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    store.setData(await response.json());
  } catch {
    store.setLoadError();
  }
}

retry.addEventListener('click', () => store.dispatch({ type: 'RETRY' }));
store.subscribe(render);
render(store.getSnapshot());
load();
