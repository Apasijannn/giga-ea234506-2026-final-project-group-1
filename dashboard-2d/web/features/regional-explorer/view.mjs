/**
 * view.mjs: peta dunia, dropdown Wilayah, dan daftar total wilayah (F2).
 *
 * root = { control, content }: slot dropdown dan slot isi panel, disediakan app.mjs.
 * Hover hanya pratinjau lokal. Peta tidak pernah mengirim aksi; hanya dropdown dan tombol coba lagi.
 */
import { HEIGHT, WIDTH, toPath } from './projection.mjs';

const SVG = 'http://www.w3.org/2000/svg';
/** Jeda agar kursor sempat masuk ke tooltip tanpa berganti negara. */
const HOVER_DELAY = 180;

export function mount(root, dispatch) {
  const events = new AbortController();
  const on = (target, type, listener) => target.addEventListener(type, listener, { signal: events.signal });

  // Dropdown Wilayah
  const select = element('select', { id: 'f2-region', className: 'f2-select' });
  const label = element('label', { htmlFor: select.id, className: 'f2-label', textContent: 'Wilayah' });
  root.control.replaceChildren(label, select);

  // Isi panel
  const scope = element('p', { className: 'f2-scope' });
  const selection = element('p', { className: 'f2-selection' });
  const hint = element('p', { className: 'f2-hint', id: 'f2-hint' });
  hint.append(
    'Warna menunjukkan jumlah insiden tercatat, bukan risiko per penduduk. Peta tidak memilih negara; gunakan dropdown Negara.',
    element('span', { className: 'f2-hover-hint', textContent: ' Arahkan kursor ke peta untuk pratinjau.' }),
  );

  const svg = svgElement('svg', {
    viewBox: `0 0 ${WIDTH} ${HEIGHT}`, role: 'img', 'aria-label': 'Peta dunia insiden tercatat per negara', 'aria-describedby': 'f2-scope f2-hint',
  });
  scope.id = 'f2-scope';
  svg.append(hatchPattern());
  const land = svgElement('g', {});
  const halo = svgElement('path', { class: 'f2-outline f2-halo' });
  const outline = svgElement('path', { class: 'f2-outline f2-selected' });
  const hoverHalo = svgElement('path', { class: 'f2-outline f2-halo' });
  const hoverOutline = svgElement('path', { class: 'f2-outline f2-hovered' });
  svg.append(land, hoverHalo, hoverOutline, halo, outline);

  const tooltip = element('div', { className: 'f2-tooltip', hidden: true });
  tooltip.setAttribute('aria-hidden', 'true'); // isi yang sama ada di tabel negara F3
  const map = element('div', { className: 'f2-map' });
  map.append(svg, tooltip);

  const message = element('p', { className: 'f2-message' });
  const retry = element('button', { type: 'button', className: 'f2-retry', textContent: 'Coba muat peta lagi' });
  const legend = element('ul', { className: 'f2-legend' });
  legend.setAttribute('aria-label', 'Legenda warna, jumlah insiden');
  const unmapped = element('details', { className: 'f2-unmapped' });

  const regionHeading = element('h3', { className: 'f2-subheading', textContent: 'Total per wilayah' });
  const regionList = element('ol', { className: 'f2-regions' });
  const globalTotal = element('p', { className: 'f2-global' });

  const heading = element('h2', { className: 'f2-heading', tabIndex: -1, textContent: 'Peta dunia: insiden per negara' });
  root.content.classList.add('f2');
  root.content.replaceChildren(
    heading, scope, map, message, retry, legend, selection, hint, unmapped, regionHeading, regionList, globalTotal,
  );

  // Status lokal view
  let model = null;
  let drawnGeometry = null;
  let drawnRegions = null;
  let paths = new Map();
  let hoverId = null;
  let dismissedId = null;
  let timer = 0;

  on(select, 'change', () => {
    const region = model.regions[select.selectedIndex - 1];
    dispatch({ type: 'SET_REGION', regionId: region ? region.regionId : null });
  });
  on(retry, 'click', () => {
    heading.focus(); // tombol ini segera disembunyikan; jangan biarkan fokus keyboard hilang
    dispatch({ type: 'RETRY', target: 'geometry' });
  });

  // Pratinjau hover. Sentuhan diabaikan: informasinya ada di tabel F3.
  on(land, 'pointerover', (event) => {
    if (event.pointerType === 'touch') return;
    const id = event.target.dataset.id;
    if (id === dismissedId) return;
    const point = { x: event.clientX, y: event.clientY };
    if (id === hoverId) clearTimeout(timer);
    else schedule(() => showPreview(id, point), hoverId === null ? 0 : HOVER_DELAY);
  });
  on(land, 'pointerout', () => {
    dismissedId = null;
    schedule(hidePreview, HOVER_DELAY);
  });
  on(svg, 'pointermove', (event) => {
    if (event.target.dataset.id !== dismissedId) dismissedId = null;
  });
  on(tooltip, 'pointerenter', () => clearTimeout(timer));
  on(tooltip, 'pointerleave', () => schedule(hidePreview, HOVER_DELAY));
  on(document, 'keydown', (event) => {
    if (event.key !== 'Escape' || hoverId === null) return;
    // Tooltip yang hilang membuat negara di bawah kursor menerima pointerover baru; jangan buka lagi.
    dismissedId = hoverId;
    hidePreview();
  });

  function schedule(action, delay) {
    clearTimeout(timer);
    timer = setTimeout(action, delay);
  }

  function showPreview(id, point) {
    const shape = model.shapes.find((item) => item.geometryId === id);
    if (!shape) return;
    hoverId = id;
    const [name, ...lines] = shape.preview;
    tooltip.replaceChildren(
      element('strong', { textContent: name }),
      ...lines.map((textContent) => element('span', { textContent })),
    );
    tooltip.hidden = false;

    const box = map.getBoundingClientRect();
    const place = (position, size, limit) => Math.max(0, position + size + 10 > limit ? position - size - 6 : position + 6);
    tooltip.style.left = `${place(point.x - box.left, tooltip.offsetWidth, box.width)}px`;
    tooltip.style.top = `${place(point.y - box.top, tooltip.offsetHeight, box.height)}px`;
    trace([hoverHalo, hoverOutline], id);
  }

  function hidePreview() {
    clearTimeout(timer);
    hoverId = null;
    tooltip.hidden = true;
    trace([hoverHalo, hoverOutline], null);
  }

  function trace(outlines, id) {
    const d = paths.get(id)?.getAttribute('d') ?? '';
    outlines.forEach((path) => path.setAttribute('d', d));
  }

  function drawLand(geometry) {
    paths = new Map((geometry?.features ?? []).map((feature) => {
      const path = svgElement('path', { d: toPath(feature.geometry), 'data-id': feature.id });
      return [feature.id, path];
    }));
    land.replaceChildren(...paths.values());
    drawnGeometry = geometry;
  }

  function drawRegionOptions(regions) {
    select.replaceChildren(
      ...['Semua wilayah', ...regions.map((region) => region.label)].map((text) => element('option', { textContent: text })),
    );
    drawnRegions = regions;
  }

  function render(next) {
    model = next;
    hidePreview();
    if (model.geometry !== drawnGeometry) drawLand(model.geometry);
    if (model.regions !== drawnRegions) drawRegionOptions(model.regions);

    const ready = model.loadState === 'ready';
    select.disabled = !ready;
    select.selectedIndex = model.regions.findIndex((region) => region.regionId === model.regionId) + 1;

    const showMap = ready && model.geometryState === 'ready';
    const geometryFailed = ready && model.geometryState === 'error';
    map.hidden = !showMap;
    legend.hidden = !showMap;
    hint.hidden = !showMap;
    retry.hidden = !geometryFailed;
    message.hidden = showMap;
    message.textContent = messageOf(model);
    regionHeading.hidden = !ready;

    for (const shape of model.shapes) {
      const path = paths.get(shape.geometryId);
      path.setAttribute('class', `f2-fill-${shape.fill}`);
      // url() di CSS eksternal dihitung relatif ke file CSS, jadi arsiran dipasang lewat atribut.
      path.setAttribute('fill', shape.fill === 'unavailable' ? 'url(#f2-hatch)' : '');
    }
    trace([halo, outline], model.selectedGeometryId);

    setText(scope, model.scopeText);
    setText(selection, model.selectionText);
    setText(globalTotal, model.globalText && `Global: ${model.globalText}`);

    legend.replaceChildren(...model.legend.map(({ fill, label: text }) => {
      const item = element('li', {});
      const swatch = svgElement('svg', { class: 'f2-swatch', viewBox: '0 0 24 16', 'aria-hidden': 'true' });
      swatch.append(svgElement('rect', {
        x: 0.5, y: 0.5, width: 23, height: 15, class: `f2-fill-${fill}`, fill: fill === 'unavailable' ? 'url(#f2-hatch)' : '',
      }));
      item.append(swatch, text);
      return item;
    }));

    unmapped.hidden = model.unmapped.length === 0;
    const names = element('ul', {});
    names.append(...model.unmapped.map((row) => element('li', { textContent: `${row.label}: ${row.valueText}` })));
    unmapped.replaceChildren(
      element('summary', { textContent: `${model.unmapped.length} negara tanpa batas di peta` }),
      names,
    );

    regionList.replaceChildren(...model.regionList.map((row) => {
      const item = element('li', { className: row.active ? 'f2-active' : '' });
      if (row.active) item.setAttribute('aria-current', 'true');
      item.append(
        element('span', { className: 'f2-rank', textContent: row.rankText }),
        element('span', { className: 'f2-name', textContent: row.active ? `${row.label} (aktif)` : row.label }),
        element('span', { className: 'f2-value', textContent: row.valueText }),
        element('span', { className: 'f2-status', textContent: row.statusText }),
      );
      return item;
    }));
  }

  function destroy() {
    clearTimeout(timer);
    events.abort();
    root.control.replaceChildren();
    root.content.replaceChildren();
    root.content.classList.remove('f2');
  }

  return { render, destroy };
}

function messageOf({ loadState, geometryState }) {
  if (loadState === 'error') return 'Data tidak dapat dimuat.';
  if (loadState === 'loading') return 'Memuat data…';
  if (geometryState === 'error') return 'Peta gagal dimuat. Angka, peringkat, dan tabel tetap dapat dipakai.';
  return geometryState === 'loading' ? 'Memuat peta…' : '';
}

function setText(node, text) {
  node.textContent = text ?? '';
  node.hidden = !text;
}

function element(tag, properties) {
  return Object.assign(document.createElement(tag), properties);
}

function svgElement(tag, attributes) {
  const node = document.createElementNS(SVG, tag);
  for (const [name, value] of Object.entries(attributes)) node.setAttribute(name, value);
  return node;
}

function hatchPattern() {
  const pattern = svgElement('pattern', {
    id: 'f2-hatch', width: 5, height: 5, patternUnits: 'userSpaceOnUse', patternTransform: 'rotate(45)',
  });
  pattern.append(
    svgElement('rect', { width: 5, height: 5, class: 'f2-hatch-base' }),
    svgElement('rect', { width: 1.2, height: 5, class: 'f2-hatch-line' }),
  );
  const defs = svgElement('defs', {});
  defs.append(pattern);
  return defs;
}
