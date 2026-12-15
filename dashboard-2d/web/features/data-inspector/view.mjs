let instance = 0;
export function mount(root, dispatch) {
  if (!root || root.nodeType !== 1 || typeof dispatch !== 'function') throw new TypeError('root dan dispatch diperlukan.');
  const doc = root.ownerDocument;
  const id = `f4-${++instance}`;
  const make = (tag, cls, content) => {
    const el = doc.createElement(tag);
    if (cls) el.className = cls;
    if (content !== undefined) el.textContent = content;
    return el;
  };
  const panel = make('section', 'f4-inspector');
  panel.setAttribute('aria-labelledby', `${id}-heading`);
  const heading = make('h2', '', 'Detail insiden'); heading.id = `${id}-heading`;
  const message = make('p', 'f4-message'); message.tabIndex = -1;
  const retry = make('button', 'f4-button', 'Coba lagi'); retry.type = 'button';
  const content = make('div', 'f4-content');
  const location = make('h3');
  const period = make('p', 'f4-period');
  const total = make('p', 'f4-total');
  const ranking = make('p');
  const coverage = make('p', 'f4-note');
  const control = make('div', 'f4-control');
  const label = make('label', '', 'Tahun detail'); label.htmlFor = `${id}-year`;
  const select = make('select'); select.id = `${id}-year`;
  const detail = make('p', 'f4-answer'); detail.id = `${id}-answer`;
  select.setAttribute('aria-describedby', detail.id);
  control.append(label, select);
  const disclosure = make('details', 'f4-disclosure');
  const toggle = make('summary', '', 'Data tahunan');
  const scroll = make('div', 'f4-table-scroll');
  scroll.tabIndex = 0; scroll.setAttribute('role', 'region'); scroll.setAttribute('aria-labelledby', `${id}-caption`);
  const table = make('table');
  const caption = make('caption'); caption.id = `${id}-caption`;
  const head = make('thead'); const headRow = make('tr');
  for (const title of ['Tahun', 'Insiden tercatat', 'Ketersediaan', 'Pilihan tahun']) {
    const cell = make('th', '', title); cell.scope = 'col'; headRow.append(cell);
  }
  head.append(headRow); const body = make('tbody');
  table.append(caption, head, body); scroll.append(table); disclosure.append(toggle, scroll);
  content.append(location, period, total, ranking, coverage, control, detail, disclosure);
  panel.append(heading, message, retry, content); root.append(panel);
  let model; let yearsKey = ''; let destroyed = false;
  const rowElements = new Map();
  function onChange() {
    if (model?.kind !== 'ready') return;
    const value = select.value === '' ? null : Number(select.value);
    dispatch({ type: 'SET_DETAIL_YEAR', detailYear: value });
  }
  function onClick(event) {
    const button = event.target.closest?.('button[data-year]');
    if (button && body.contains(button) && model?.kind === 'ready')
      dispatch({ type: 'SET_DETAIL_YEAR', detailYear: Number(button.dataset.year) });
  }
  function onRetry() { dispatch({ type: 'RETRY' }); }
  select.addEventListener('change', onChange); body.addEventListener('click', onClick); retry.addEventListener('click', onRetry);
  return {
    render(next) {
      if (destroyed) return;
      model = next;
      const ready = next.kind === 'ready';
      const focusWasInContent = content.contains(doc.activeElement);
      const focusWasRetry = doc.activeElement === retry;
      panel.setAttribute('aria-busy', String(next.kind === 'loading'));
      content.hidden = !ready; message.hidden = ready; retry.hidden = !next.retry;
      message.textContent = ready ? '' : next.message;
      if (!ready) {
        // Remove stale analytical answers from the DOM, including on fetch failure.
        location.textContent = period.textContent = total.textContent = ranking.textContent = coverage.textContent = detail.textContent = caption.textContent = '';
        select.replaceChildren(); body.replaceChildren(); rowElements.clear(); yearsKey = '';
        if (focusWasInContent || focusWasRetry && !next.retry) message.focus();
        return;
      }
      location.textContent = next.label + (next.regionLabel ? ` · ${next.regionLabel}` : '');
      period.textContent = `Periode ${next.period}`;
      total.textContent = next.periodText;
      ranking.textContent = next.ranking; ranking.hidden = !next.ranking;
      coverage.textContent = [next.coverageText, next.summaryReason].filter(Boolean).join(' ');
      detail.textContent = next.detail;
      caption.textContent = `${next.label} · ${next.period} · jumlah insiden tercatat per tahun`;
      const key = next.rows.map(r => r.year).join(',');
      if (key !== yearsKey) {
        const active = doc.activeElement;
        const focusedYear = body.contains(active) ? Number(active.dataset.year) : null;
        const options = [make('option', '', 'Pilih tahun…')]; options[0].value = '';
        select.replaceChildren(...options); body.replaceChildren(); rowElements.clear();
        for (const row of next.rows) {
          const option = make('option', '', String(row.year)); option.value = String(row.year); select.append(option);
          const tr = make('tr'); const th = make('th', '', String(row.year)); th.scope = 'row';
          const value = make('td', 'f4-number'); const status = make('td'); const choice = make('td');
          const button = make('button', 'f4-button', 'Pilih'); button.type = 'button'; button.dataset.year = String(row.year);
          button.setAttribute('aria-label', `Pilih tahun ${row.year}`); choice.append(button);
          tr.append(th, value, status, choice); body.append(tr);
          rowElements.set(row.year, { tr, value, status, button });
        }
        yearsKey = key;
        if (focusedYear !== null) (rowElements.get(focusedYear)?.button ?? select).focus();
      }
      select.value = next.detailYear === null ? '' : String(next.detailYear);
      if (focusWasRetry) select.focus();
      for (const row of next.rows) {
        const els = rowElements.get(row.year);
        els.value.textContent = row.valueText;
        els.status.textContent = [row.statusText, row.reason].filter(Boolean).join(' — ');
        els.tr.classList.toggle('f4-selected', row.selected);
        els.button.textContent = row.selected ? 'Dipilih' : 'Pilih';
        els.button.setAttribute('aria-pressed', String(row.selected));
      }
    },
    destroy() {
      if (destroyed) return;
      destroyed = true; select.removeEventListener('change', onChange); body.removeEventListener('click', onClick); retry.removeEventListener('click', onRetry);
      panel.remove(); rowElements.clear(); model = undefined;
    }
  };
}
