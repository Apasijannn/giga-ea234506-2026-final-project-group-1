/**
 * Preview F3: memasang F3 ke store asli per skenario, dengan kontrol simulasi dan log aksi.
 * Hanya untuk pengembangan dan bukti; bukan bagian dari dashboard.
 */
import { deriveModel } from '../../dashboard-2d/web/features/country-ranking/model.mjs';
import { mount } from '../../dashboard-2d/web/features/country-ranking/view.mjs';
import { SCENARIOS } from './preview-scenarios.mjs';

const $ = (id) => document.getElementById(id);
const scenarioSelect = $('scenario');
const logList = $('log');
let active = null;

function el(tag, props = {}, children = []) {
  const node = document.createElement(tag);
  Object.assign(node, props);
  node.append(...children);
  return node;
}

function log(source, action, error) {
  const verdict = error ? `ditolak (${error.name}: ${error.message})` : 'diterima';
  const { type, ...payload } = action;
  logList.append(el('li', {
    className: error ? 'rejected' : '',
    textContent: `[${source}] ${type} ${JSON.stringify(payload)} → ${verdict}`,
  }));
}

/** Dispatch yang dicatat; kesalahan store dicatat, bukan dilempar ke view. */
function loggedDispatch(store, source) {
  return (action) => {
    try {
      store.dispatch(action);
      log(source, action);
    } catch (error) {
      log(source, action, error);
    }
  };
}

function renderSimControls(snapshot, dispatch) {
  const box = $('sim-controls');
  const { state, meta, regions } = snapshot;
  if (!state) {
    box.replaceChildren(el('p', { className: 'note', textContent: 'Tidak ada data (loading/error).' }));
    return;
  }
  const years = [];
  for (let y = meta.yearMin; y <= meta.yearMax; y += 1) years.push(y);
  const yearSelect = (value) => el('select', {}, years.map((y) => el('option', { value: y, textContent: y, selected: y === value })));

  const regionSelect = el('select', {}, [
    el('option', { value: '', textContent: 'Semua wilayah', selected: state.regionId === null }),
    ...regions.map((r) => el('option', { value: r.regionId, textContent: r.label, selected: r.regionId === state.regionId })),
  ]);
  regionSelect.addEventListener('change', () => dispatch({ type: 'SET_REGION', regionId: regionSelect.value || null }));

  const from = yearSelect(state.startYear);
  const to = yearSelect(state.endYear);
  const onPeriod = () => dispatch({ type: 'SET_PERIOD', startYear: Number(from.value), endYear: Number(to.value) });
  from.addEventListener('change', onPeriod);
  to.addEventListener('change', onPeriod);

  const reset = el('button', { type: 'button', textContent: 'Reset' });
  reset.addEventListener('click', () => dispatch({ type: 'RESET' }));

  box.replaceChildren(
    el('label', {}, ['Wilayah (simulasi)', regionSelect]),
    el('label', {}, ['Dari', from]),
    el('label', {}, ['Sampai', to]),
    reset,
  );
}

function start(scenario) {
  active?.unsubscribe();
  active?.view.destroy();
  logList.replaceChildren();
  $('scenario-description').textContent = scenario.description;

  const store = scenario.setup();
  const view = mount({ controls: $('f3-controls'), content: $('f3-content') }, loggedDispatch(store, 'F3'));
  const simDispatch = loggedDispatch(store, 'simulasi');
  const render = (snapshot) => {
    view.render(deriveModel(snapshot));
    renderSimControls(snapshot, simDispatch);
    $('state').textContent = JSON.stringify({ loadState: snapshot.loadState, state: snapshot.state, notice: snapshot.notice }, null, 2);
  };
  const unsubscribe = store.subscribe(render);
  render(store.getSnapshot());
  active = { view, unsubscribe };
}

scenarioSelect.append(...SCENARIOS.map((s) => el('option', { value: s.id, textContent: s.title })));
scenarioSelect.addEventListener('change', () => start(SCENARIOS.find((s) => s.id === scenarioSelect.value)));

const fromHash = SCENARIOS.find((s) => `#${s.id}` === window.location.hash);
const first = fromHash ?? SCENARIOS[0];
scenarioSelect.value = first.id;
start(first);
