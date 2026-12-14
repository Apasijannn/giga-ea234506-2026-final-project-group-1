import { deriveModel } from '../../dashboard-2d/web/features/time-coverage/model.mjs';
import { mount } from '../../dashboard-2d/web/features/time-coverage/view.mjs';

const panel = mount(document.querySelector('#time-coverage'), dispatch);
const live = document.querySelector('#announcement');
const retry = document.querySelector('#retry');
let snapshot;

function render(announce = false) {
  const model = deriveModel(snapshot);
  panel.render(model);
  retry.hidden = model.status !== 'load-error' && model.status !== 'metadata-error';
  if (announce) {
    live.textContent = model.calendar
      ? `${model.startYear}–${model.endYear}. ${model.message}${model.missingYears.length
        ? ` Tahun tidak tersedia: ${model.missingYears.join(', ')}.` : ''}`
      : model.message;
  }
}

function dispatch(action) {
  const state = action.type === 'RESET'
    ? { startYear: snapshot.meta.yearMin, endYear: snapshot.meta.yearMax }
    : { startYear: action.startYear, endYear: action.endYear };
  snapshot = { ...snapshot, state };
  render(true);
}

async function load() {
  snapshot = { loadState: 'loading' };
  render();
  try {
    const response = await fetch('../fixtures/dashboard.json');
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const data = await response.json();
    const meta = data?.meta;
    snapshot = { loadState: 'ready', meta, state: { startYear: meta?.yearMin, endYear: meta?.yearMax } };
  } catch {
    snapshot = { loadState: 'error' };
  }
  render(true);
}

retry.addEventListener('click', load);
load();
