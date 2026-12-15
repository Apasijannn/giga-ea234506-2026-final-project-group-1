import { test, assertEqual, assertTrue, run } from '../country-ranking/browser-harness.mjs';

const [source, data, geometry] = await Promise.all([
  fetch('/dashboard-2d/web/index.html', { cache: 'no-store' }).then(response => response.text()),
  fetch('/tests/fixtures/dashboard.json').then(response => response.json()),
  fetch('/tests/fixtures/countries.geo.json').then(response => response.json()),
]);

async function until(predicate) {
  const deadline = performance.now() + 5000;
  while (!predicate()) {
    if (performance.now() > deadline) throw new Error('Dashboard did not reach the expected state.');
    await new Promise(resolve => requestAnimationFrame(resolve));
  }
}

async function frame({ width = 1280, mode = {} } = {}) {
  const setup = `
    window.fixtureMode = { data: 'ready', geometry: 'ready', ...${JSON.stringify(mode)} };
    window.fixtureCalls = { data: 0, geometry: 0 };
    window.fetch = async url => {
      const key = String(url).endsWith('dashboard.json') ? 'data' : 'geometry';
      fixtureCalls[key]++;
      if (fixtureMode[key] === 'error') return new Response('{ broken');
      if (fixtureMode[key] === 'empty') return Response.json({ ...${JSON.stringify(data)}, rows: [], meta: { ...${JSON.stringify(data.meta)}, totalIncidents: 0 } });
      return Response.json(key === 'data' ? ${JSON.stringify(data)} : ${JSON.stringify(geometry)});
    };
  `;
  const base = new URL('/dashboard-2d/web/', location.href).href;
  const iframe = document.createElement('iframe');
  iframe.title = 'Integrated dashboard with synthetic data';
  iframe.style.cssText = `width:${width}px;height:1000px;border:0;display:block`;
  await new Promise(resolve => {
    iframe.addEventListener('load', resolve, { once: true });
    iframe.srcdoc = source.replace('<head>', `<head><base href="${base}"><script>${setup}</script>`);
    document.getElementById('frames').replaceChildren(iframe);
  });
  await until(() => {
    const doc = iframe.contentDocument;
    const status = doc.querySelector('#app-status')?.textContent;
    return status && !status.startsWith('Loading') &&
      doc.querySelector('.f2-message')?.textContent !== 'Loading map…';
  });
  return { iframe, doc: iframe.contentDocument, win: iframe.contentWindow };
}

function change(doc, selector, value) {
  const control = doc.querySelector(selector);
  control.value = value;
  control.dispatchEvent(new doc.defaultView.Event('change', { bubbles: true }));
}
function example(doc) {
  change(doc, '#f2-controls select', 'Wilayah R');
  change(doc, '#f3-controls select', 'A');
  change(doc, '#f4-content select', '1995');
}
const selectedDetail = doc => doc.querySelector('.f4-answer').textContent;

test('the assembled page has one heading per map/detail panel and no placeholder answers', async () => {
  const { doc } = await frame();
  assertEqual(doc.querySelectorAll('#panel-f2 h2').length, 1, 'map heading');
  assertEqual(doc.querySelectorAll('#panel-f4 h2').length, 1, 'detail heading');
  assertTrue(!doc.body.textContent.includes('not yet available'), 'placeholders removed');
  assertTrue(doc.querySelector('.f5-point'), 'actual trend marks');
});

test('all real panel headings have no default top margin', async () => {
  for (const width of [375, 1280]) {
    const { doc, win } = await frame({ width });
    for (const id of ['panel-f2', 'panel-f3', 'panel-f5', 'panel-f4']) {
      const headings = doc.querySelectorAll(`#${id} h2`);
      assertEqual(headings.length, 1, `${width}px ${id} heading count`);
      assertEqual(win.getComputedStyle(headings[0]).marginTop, '0px', `${width}px ${id} heading spacing`);
    }
  }
});

test('chart selection updates annual detail once and the table can select a missing year', async () => {
  const { doc, win } = await frame();
  example(doc);
  assertTrue(selectedDetail(doc).includes('24'), '1995 annual count, not 44');
  const observer = new win.MutationObserver(() => {});
  observer.observe(doc.querySelector('#app-status'), { childList: true });
  doc.querySelector('.f5-hit[data-year="1994"]').dispatchEvent(new win.MouseEvent('click', { bubbles: true }));
  assertEqual(observer.takeRecords().length, 1, 'one announcement');
  assertTrue(selectedDetail(doc).includes('12'), '1994 annual count');
  const control = doc.querySelector('#f4-content select');
  control.focus();
  change(doc, '#f4-content select', '1993');
  assertTrue(doc.activeElement === control, 'detail control retains focus');
  assertEqual(doc.querySelector('#f5-content select').value, '1993');
  assertEqual(doc.querySelectorAll('.f5-point[data-year="1993"]').length, 0);
  assertTrue(doc.querySelector('.f5-selected-year'), 'gap year marked');
  assertEqual(doc.querySelectorAll('.f5-line').length, 1, 'only 1994–1995 connected');
  observer.disconnect();
});

test('country selection preserves ranking comparisons, map classes and the selected period', async () => {
  const { doc } = await frame();
  example(doc);
  const fills = [...doc.querySelectorAll('.f2-map path[data-id]')].map(path => path.getAttribute('class'));
  const options = doc.querySelector('#f3-controls select');
  options.focus();
  change(doc, '#f3-controls select', 'B');
  assertTrue(doc.activeElement === options, 'country dropdown retains focus');
  assertTrue(selectedDetail(doc).includes('0 insiden'), 'verified zero in F4');
  assertTrue(doc.querySelector('#f5-content').textContent.includes('-15'), 'trend change');
  assertEqual([...doc.querySelectorAll('.f2-map path[data-id]')].map(path => path.getAttribute('class')), fills);
  assertTrue(doc.querySelector('#f3-content').textContent.includes('44'), 'A remains a comparison');
  assertEqual(doc.querySelector('#f2-controls select').value, 'Wilayah R');
  assertEqual(doc.querySelector('[name=\"startYear\"]').value, '1992');
  assertEqual(doc.querySelector('[name=\"endYear\"]').value, '1995');
});

test('map and ranking clicks do not select countries; region change explains a cleared selection', async () => {
  const { doc, win } = await frame();
  example(doc);
  doc.querySelector('[data-id=\"shape-b\"]').dispatchEvent(new win.MouseEvent('click', { bubbles: true }));
  doc.querySelector('.f3-bars').dispatchEvent(new win.MouseEvent('click', { bubbles: true }));
  assertEqual(doc.querySelector('#f3-controls select').value, 'A');
  assertTrue(selectedDetail(doc).includes('24'), 'selection unchanged');
  change(doc, '#f2-controls select', 'Wilayah S');
  assertEqual(doc.querySelector('#f3-controls select').value, '');
  assertEqual(doc.querySelector('#f4-content select').value, '1995');
  assertTrue(doc.querySelector('#app-status').textContent.includes('country selection was cleared'));
  change(doc, '#f3-controls select', 'C');
  assertTrue(doc.querySelector('.f2-selection').textContent.includes('boundary'), 'unmapped country explanation');
  assertTrue(selectedDetail(doc).includes('3'), 'unmapped country retains detail');
});

test('invalid period clears answers and a valid correction restores the current country', async () => {
  const { doc } = await frame();
  example(doc);
  change(doc, '[name=\"startYear\"]', '1995');
  change(doc, '[name=\"endYear\"]', '1992');
  assertEqual(doc.querySelectorAll('.f5-point').length, 0, 'no stale trend');
  assertEqual(doc.querySelectorAll('#f4-content tbody tr').length, 0, 'no stale detail rows');
  assertTrue(doc.querySelector('#app-status').textContent.includes('range is invalid'));
  change(doc, '[name=\"startYear\"]', '1992');
  change(doc, '[name=\"endYear\"]', '1994');
  assertEqual(doc.querySelector('#f3-controls select').value, 'A');
  assertEqual(doc.querySelector('#f4-content select').value, '');
  assertEqual(doc.querySelectorAll('.f5-point').length, 2);
});

test('map failure leaves data panels usable and retry restores geometry only', async () => {
  const { doc, win } = await frame({ mode: { geometry: 'error' } });
  example(doc);
  assertTrue(selectedDetail(doc).includes('24'));
  assertTrue(doc.querySelector('.f2-message').textContent.includes('map could not be loaded'));
  win.fixtureMode.geometry = 'ready';
  doc.querySelector('#f2-content button').click();
  await until(() => !doc.querySelector('.f2-map').hidden);
  assertTrue(doc.querySelector('.f2-map').hidden === false, 'map restored');
  assertTrue(selectedDetail(doc).includes('24'), 'detail preserved');
  assertEqual(win.fixtureCalls.data, 1, 'data not reloaded');
  assertEqual(win.fixtureCalls.geometry, 2);
});

test('data failure exposes dashboard retry with safe focus and no synthetic fallback', async () => {
  const { doc, win } = await frame({ mode: { data: 'error' } });
  assertEqual(doc.querySelectorAll('.f5-point').length, 0);
  assertTrue(!doc.querySelector('#retry-data').hidden);
  assertTrue(doc.querySelector('#app-status').textContent.includes('could not be loaded'));
  win.fixtureMode.data = 'ready';
  doc.querySelector('#retry-data').focus();
  doc.querySelector('#retry-data').click();
  await until(() => doc.querySelector('#app-status').textContent.includes('74'));
  assertTrue(doc.activeElement === doc.querySelector('#f1-controls'), 'retry focus target');
  assertEqual(doc.querySelectorAll('.f5-point').length, 3);
  assertTrue(doc.querySelector('#app-status').textContent.includes('74'));
});

test('hover and touch previews do not change analytical selection, and Reset clears preview and filters', async () => {
  const { doc, win } = await frame();
  example(doc);
  const path = doc.querySelector('[data-id="shape-b"]');
  path.dispatchEvent(new win.PointerEvent('pointerover', { bubbles: true, pointerType: 'mouse' }));
  await until(() => !doc.querySelector('.f2-tooltip').hidden);
  assertEqual(doc.querySelector('#f3-controls select').value, 'A');
  doc.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
  assertTrue(doc.querySelector('.f2-tooltip').hidden, 'Escape dismisses preview');
  path.dispatchEvent(new win.PointerEvent('pointerover', { bubbles: true, pointerType: 'touch' }));
  await new Promise(resolve => requestAnimationFrame(resolve));
  assertTrue(doc.querySelector('.f2-tooltip').hidden, 'touch does not depend on hover');
  assertTrue(selectedDetail(doc).includes('24'));
  doc.querySelector('.f3-table-wrap').open = true;
  assertTrue(doc.querySelector('.f3-table').textContent.includes('20'), 'comparison available without hover');
  const reset = doc.querySelector('[data-reset]');
  reset.focus();
  reset.click();
  assertTrue(doc.activeElement === reset, 'reset retains focus');
  assertEqual(doc.querySelector('#f2-controls select').selectedIndex, 0);
  assertEqual(doc.querySelector('#f3-controls select').value, '');
  assertEqual(doc.querySelector('#f4-content select').value, '');
  assertTrue(doc.querySelector('#app-status').textContent.includes('74'));
  assertTrue(doc.querySelector('.f2-tooltip').hidden);
});

test('an empty dataset explains unavailable observations without inventing zero values', async () => {
  const { doc } = await frame({ mode: { data: 'empty' } });
  assertTrue(doc.querySelector('#app-status').textContent.includes('No observations available'));
  assertEqual(doc.querySelectorAll('.f5-point').length, 0);
  assertTrue(doc.querySelector('#f5-content').textContent.includes('No observations'));
  assertTrue(doc.querySelector('#retry-data').hidden, 'not a loading failure');
});

for (const width of [375, 768, 1440]) {
  test(`the populated dashboard fits a ${width}px viewport`, async () => {
    const { doc, iframe } = await frame({ width });
    example(doc);
    await new Promise(resolve => requestAnimationFrame(resolve));
    assertTrue(doc.documentElement.scrollWidth <= doc.documentElement.clientWidth, 'no page overflow');
    assertTrue(doc.querySelector('.f5-chart').getBoundingClientRect().width > 0, 'visible trend');
    assertEqual(Math.round(iframe.getBoundingClientRect().width), width);
  });
}

await run(document.getElementById('results'));
