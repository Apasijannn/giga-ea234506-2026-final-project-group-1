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

function chart(document, model, width) {
  const height = 220;
  const { start, end, maximum } = model;
  const targetStep = Math.max(1, maximum.incidents / 4);
  const magnitude = 10 ** Math.floor(Math.log10(targetStep));
  const step = [1, 2, 5, 10].map(multiplier => multiplier * magnitude).find(value => value >= targetStep);
  const intervals = Math.ceil(Math.max(1, maximum.incidents) / step);
  const upper = step * intervals;
  const left = upper >= 1000 ? 58 : 32;
  const right = width - 26;
  const top = 30;
  const bottom = 188;
  const span = end.year - start.year;
  const x = year => span ? left + (year - start.year) / span * (right - left) : (left + right) / 2;
  const y = incidents => bottom - incidents / upper * (bottom - top);
  const svg = node(document, 'svg', { class: 'f5-chart', viewBox: `0 0 ${width} ${height}`, role: 'img',
    'aria-label': `Recorded incidents by year for ${model.scopeLabel || 'Global'}. See the summary below.` }, undefined, true);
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
  for (let index = 0; index <= labelIntervals; index += 1) {
    const year = start.year + (labelIntervals ? Math.round(index * span / labelIntervals) : 0);
    draw('text', { class: 'f5-year', x: x(year), y: bottom + 23, 'text-anchor': 'middle' }, year);
  }
  for (const segment of model.lineSegments) {
    draw('polyline', { class: 'f5-line', points: segment.map(point => `${x(point.year)},${y(point.incidents)}`).join(' ') });
  }
  for (const point of model.points) {
    draw('circle', { class: 'f5-point', cx: x(point.year), cy: y(point.incidents), r: 3.5, 'data-year': point.year });
  }
  return svg;
}

// The dispatch argument is reserved for year selection in the next package.
export function mount(root, dispatch) {
  const document = root.ownerDocument;
  const plot = node(document, 'div', { class: 'f5-plot' });
  let model;
  let chartWidth;

  function drawChart() {
    if (model?.status !== 'ready') return;
    const measured = plot.clientWidth;
    if (!measured || measured === chartWidth) return;
    chartWidth = measured;
    plot.replaceChildren(chart(document, model, Math.max(180, measured)));
  }

  const observer = new document.defaultView.ResizeObserver(drawChart);
  observer.observe(plot);

  return {
    render(next) {
      model = next;
      chartWidth = undefined;
      plot.replaceChildren();
      const { start, end, change, maximum, gapYears, status, scopeLabel = 'Global' } = model;
      const period = start?.year === end?.year ? start?.year : `${start.year}–${end.year}`;
      const panel = node(document, 'div', { class: 'f5-trend' });
      panel.append(node(document, 'p', { class: 'f5-context' }, start ? `${scopeLabel} · ${period}` : scopeLabel));
      if (status !== 'ready') {
        panel.append(node(document, 'p', {}, status === 'no-observations'
          ? 'No observations are available for this period.'
          : 'Annual trends are unavailable for the selected period.'));
      } else {
        const describe = point => `${point.year}: ${point.incidents === null ? 'not available' : counts.format(point.incidents)}`;
        const endpoints = start.year === end.year ? describe(start) : `${describe(start)}; ${describe(end)}`;
        const delta = change === null
          ? (start.year === end.year ? '' : ' Change is unavailable because at least one endpoint is missing.')
          : ` Change from ${start.year} to ${end.year}: ${signedCounts.format(change)}.`;
        panel.append(plot,
          node(document, 'p', { class: 'f5-summary' }, `Recorded incidents: ${endpoints}.${delta}`),
          node(document, 'p', { class: 'f5-summary' }, `Observed maximum: ${counts.format(maximum.incidents)} (${yearRanges(maximum.years)}).`));
        if (gapYears.length) panel.append(node(document, 'p', { class: 'f5-summary' }, `No observation: ${yearRanges(gapYears)}.`));
      }
      root.replaceChildren(panel);
      drawChart();
    },
    destroy() {
      observer.disconnect();
      root.replaceChildren();
    },
  };
}
