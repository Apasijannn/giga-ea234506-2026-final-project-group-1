import { example } from './snapshots.mjs';
import { deriveModel } from '../../dashboard-2d/web/features/data-inspector/model.mjs';
import { mount } from '../../dashboard-2d/web/features/data-inspector/view.mjs';
import { createStatusAnnouncer } from '../../dashboard-2d/web/core/accessibility.mjs';
const scenario = document.querySelector('#scenario'); const load = document.querySelector('#load');
const status = createStatusAnnouncer(document.querySelector('#status'));
let snapshot = example('A', null);
const view = mount(document.querySelector('#root'), action => {
 document.querySelector('#log').textContent = `Aksi: ${JSON.stringify(action)}`;
 if (action.type === 'SET_DETAIL_YEAR') snapshot.state.detailYear = action.detailYear;
 if (action.type === 'RETRY') { load.value = 'ready'; snapshot = example(scenario.value, null); }
 update();
});
function update() { const model = deriveModel(snapshot); view.render(model); status.announce(model.announcement); }
scenario.addEventListener('change', () => { load.value = 'ready'; snapshot = example(scenario.value, snapshot.state?.detailYear ?? null); update(); });
load.addEventListener('change', () => { snapshot = example(scenario.value, null); snapshot.loadState = load.value === 'empty' ? 'ready' : load.value; snapshot.empty = load.value === 'empty'; update(); });
document.querySelector('#external').addEventListener('click', () => { if (snapshot.loadState === 'ready' && !snapshot.empty) { snapshot.state.detailYear = 1993; update(); } });
document.querySelector('#reset').addEventListener('click', () => { scenario.value = 'global'; load.value = 'ready'; snapshot = example('global', null); update(); });
update();
