const SVG_NS = 'http://www.w3.org/2000/svg';
const counts = new Intl.NumberFormat('en-US');
const compactCounts = new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 });
const signedCounts = new Intl.NumberFormat('en-US', { signDisplay: 'exceptZero' });
const years = new Intl.ListFormat('en-US');

function node(document, tag, attributes = {}, text, svg = false) {
  const element = svg ? document.createElementNS(SVG_NS, tag) : document.createElement(tag);
  for (const [key, value] of Object.entries(attributes)) element.setAttribute(key, value);
  if (text !== undefined) element.textContent = text;
  return element;
}

function yearRanges(list) {
  const ranges = [];
  let start = list[0];
  for (let i = 0; i < list.length; i += 1) {
    const end = list[i];
    if (list[i + 1] === end + 1) continue;
    ranges.push(start === end ? String(end) : `${start}–${end}`);
    start = list[i + 1];
  }
  return years.format(ranges);
}

export function detailYearAction(series, value) {
  if (value === '') return { type: 'SET_DETAIL_YEAR', detailYear: null };
  const point = series.find(({ year }) => String(year) === value);
  return point ? { type: 'SET_DETAIL_YEAR', detailYear: point.year } : null;
}

function chart(document, model, width) {
  const height = 220;
  const { start, end, maximum, detail } = model;
  const peak = maximum?.incidents ?? 0;
  const targetStep = Math.max(1, peak / 4);
  const magnitude = 10 ** Math.floor(Math.log10(targetStep));
  const step = [1, 2, 5, 10].map(multiplier => multiplier * magnitude).find(value => value >= targetStep);
  const intervals = Math.ceil(Math.max(1, peak) / step);
  const upper = step * intervals;
  const left = upper >= 1000 ? 58 : 32;
  const right = width - 26;
  const top = 30;
  const bottom = 188;
  const span = end.year - start.year;
  const x = year => span ? left + (year - start.year) / span * (right - left) : (left + right) / 2;
  const y = incidents => bottom - incidents / upper * (bottom - top);
  const svg = node(document, 'svg', { class: 'f5-chart', viewBox: `0 0 ${width} ${height}`,
    'aria-hidden': 'true', focusable: 'false' }, undefined, true);
  const draw = (tag, attributes, text) => svg.append(node(document, tag, attributes, text, true));
  draw('text', { x: left, y: 15 }, 'Recorded incidents');
  for (let index = 0; index <= intervals; index += 1) {
    const value = index * step;
    draw('line', { class: 'f5-grid', x1: left, x2: right, y1: y(value), y2: y(value) });
    draw('text', { x: left - 7, y: y(value), 'text-anchor': 'end', 'dominant-baseline': 'middle' },
      (upper >= 1000 ? compactCounts : counts).format(value));
  }
  const maxLabels = Math.max(2, Math.floor((right - left) / 56) + 1);
  const labelIntervals = Math.min(span, maxLabels - 1);
  let tickYears = Array.from({ length: labelIntervals + 1 }, (_, index) =>
    start.year + (labelIntervals ? Math.round(index * span / labelIntervals) : 0));
  if (detail) {
    const position = x(detail.year);
    draw('line', { class: 'f5-selected-year', x1: position, x2: position, y1: top, y2: bottom + 5 });
    tickYears = [...tickYears.filter(year => Math.abs(x(year) - position) >= 38), detail.year];
  }
  for (const year of tickYears) {
    draw('text', { class: 'f5-year', x: x(year), y: bottom + 23, 'text-anchor': 'middle' }, year);
  }
  for (const segment of model.lineSegments) {
    draw('polyline', { class: 'f5-line', points: segment.map(point => `${x(point.year)},${y(point.incidents)}`).join(' ') });
  }
  for (const point of model.points) {
    draw('circle', { class: 'f5-point', cx: x(point.year), cy: y(point.incidents), r: 3.5, 'data-year': point.year });
    if (detail?.year === point.year) {
      draw('circle', { class: 'f5-selection-ring', cx: x(point.year), cy: y(point.incidents), r: 7 });
    }
  }
  for (const point of model.points) {
    draw('circle', { class: 'f5-hit', cx: x(point.year), cy: y(point.incidents), r: 11, 'data-year': point.year });
  }
  return svg;
}

export function mount(root, dispatch) {
  const document = root.ownerDocument;
  const plot = node(document, 'div', { class: 'f5-plot' });
  let model;
  let chartWidth;
  let yearControl;

  function sendYear(value) {
    const action = detailYearAction(model.series, value);
    if (action) dispatch(action);
  }

  function onPointClick(event) {
    const point = event.target.closest?.('circle[data-year]');
    if (point && plot.contains(point)) sendYear(point.dataset.year);
  }

  function onYearChange(event) {
    if (event.target === yearControl) sendYear(yearControl.value);
  }

  plot.addEventListener('click', onPointClick);
  root.addEventListener('change', onYearChange);

  function drawChart() {
    const measured = plot.clientWidth;
    if (!measured || measured === chartWidth) return;
    chartWidth = measured;
    plot.replaceChildren(chart(document, model, Math.max(180, measured)));
  }

  const observer = new document.defaultView.ResizeObserver(drawChart);
  observer.observe(plot);

  return {
    render(next) {
      const retainYearFocus = yearControl && document.activeElement === yearControl;
      model = next;
      chartWidth = undefined;
      plot.replaceChildren();
      yearControl = undefined;
      const { start, end, change, maximum, gapYears, status, detail, scopeLabel = 'Global' } = model;
      const period = start?.year === end?.year ? start?.year : `${start.year}–${end.year}`;
      const panel = node(document, 'div', { class: 'f5-trend' });
      panel.append(node(document, 'p', { class: 'f5-context' }, start ? `${scopeLabel} · ${period}` : scopeLabel));
      const blocked = model.loadState === 'loading' ? 'Loading annual trends…'
        : model.loadState === 'error' ? 'Annual trends could not be loaded. Use the dashboard retry control to try again.'
        : model.rangeError || status === 'invalid-input' ? 'The selected year range is invalid.' : null;
      const showPlot = !blocked && (status === 'ready' || (status === 'no-observations' && detail));
      if (blocked) panel.append(node(document, 'p', {}, blocked));
      else if (status === 'no-observations') panel.append(node(document, 'p', {}, 'No observations are available for this period.'));
      if (!blocked && (status === 'ready' || status === 'no-observations')) {
        const label = node(document, 'label', { class: 'f5-year-control' }, 'Trend detail year');
        yearControl = node(document, 'select');
        yearControl.append(node(document, 'option', { value: '' }, 'No year selected'));
        for (const { year, incidents } of model.series) {
          const value = incidents === null ? 'no observation' : `${counts.format(incidents)} recorded`;
          yearControl.append(node(document, 'option', { value: year }, `${year} (${value})`));
        }
        yearControl.value = detail ? String(detail.year) : '';
        label.append(yearControl);
        panel.append(label);
        if (showPlot) panel.append(plot);
        if (detail) {
          const value = detail.incidents === null ? 'no observation' : `${counts.format(detail.incidents)} recorded incidents`;
          panel.append(node(document, 'p', { class: 'f5-selection' }, `Selected year: ${detail.year} (${value}).`));
        }
        const tableLink = node(document, 'p', { class: 'f5-summary' });
        tableLink.append(node(document, 'a', { href: '#panel-f4' }, 'Go to the annual data table in Annual details'));
        panel.append(tableLink);
      }
      if (!blocked && status === 'ready') {
        const describe = point => `${point.year}: ${point.incidents === null ? 'not available' : counts.format(point.incidents)}`;
        const endpoints = start.year === end.year ? describe(start) : `${describe(start)}; ${describe(end)}`;
        const delta = change === null
          ? (start.year === end.year ? '' : ' Change is unavailable because at least one endpoint is missing.')
          : ` Change from ${start.year} to ${end.year}: ${signedCounts.format(change)}.`;
        panel.append(node(document, 'p', { class: 'f5-summary' }, `Recorded incidents: ${endpoints}.${delta}`),
          node(document, 'p', { class: 'f5-summary' }, `Observed maximum: ${counts.format(maximum.incidents)} (${yearRanges(maximum.years)}).`));
        if (gapYears.length) panel.append(node(document, 'p', { class: 'f5-summary' }, `No observation: ${yearRanges(gapYears)}.`));
      }
      root.replaceChildren(panel);
      if (showPlot) drawChart();
      if (retainYearFocus) yearControl?.focus({ preventScroll: true });
    },
    destroy() {
      observer.disconnect();
      plot.removeEventListener('click', onPointClick);
      root.removeEventListener('change', onYearChange);
      root.replaceChildren();
    },
  };
}
