/**
 * F3: tampilan dropdown Negara, batang peringkat, dan tabel lengkap.
 * Pemilik: Sultan.
 *
 * Kontrak (app.mjs dan core/store.mjs):
 *   mount(root, dispatch) dengan root = roots.f3 = { controls: #f3-controls, content: #f3-content }
 *   aksi: { type: 'SET_COUNTRY', countryId: string|null }
 *   #f3-content berada di dalam <section> index.html yang sudah punya <h2>; judul dinamis F3 memakai <h3>.
 *
 * Aturan:
 * - Hanya dropdown yang mengirim aksi. Batang dan baris tabel bukan tombol.
 * - Semua teks lewat textContent (tanpa innerHTML).
 * - Elemen tetap (select, details) tidak dibuat ulang saat render, agar fokus dan status buka bertahan.
 * - Tidak ada aria-live di sini; pengumuman dipegang app.mjs.
 */

let instanceCount = 0;

/** Nilai <option> ke aksi. '' berarti "Semua negara". */
export function countryActionFromValue(value) {
  return { type: 'SET_COUNTRY', countryId: value === '' ? null : value };
}

export function mount(root, dispatch) {
  const { controls: controlSlot, content: contentSlot } = root;
  const doc = contentSlot.ownerDocument;
  const uid = `f3-${++instanceCount}`;
  const el = (tag, props = {}, children = []) => {
    const node = doc.createElement(tag);
    Object.assign(node, props);
    node.append(...children);
    return node;
  };

  // --- Slot kontrol: dropdown Negara ---
  const select = el('select', { id: `${uid}-country`, className: 'f3-select' });
  const control = el('div', { className: 'f3-control' }, [
    el('label', { htmlFor: select.id, className: 'f3-label', textContent: 'Negara' }),
    select,
  ]);
  const onChange = () => dispatch(countryActionFromValue(select.value));
  select.addEventListener('change', onChange);
  controlSlot.replaceChildren(control);   // slot milik F3: ganti placeholder index.html

  // --- Slot isi ---
  const heading = el('h3', { id: `${uid}-heading`, className: 'f3-heading' });
  const sub = el('p', { className: 'f3-sub' });
  const notice = el('p', { className: 'f3-notice', hidden: true });
  const message = el('p', { className: 'f3-message', hidden: true });
  const bars = el('ol', { className: 'f3-bars' });
  bars.setAttribute('role', 'list');
  bars.setAttribute('aria-labelledby', heading.id);
  const cutoff = el('p', { className: 'f3-cutoff', hidden: true });

  const summary = el('summary', { className: 'f3-table-toggle' });
  const caption = el('caption');
  const tbody = el('tbody');
  const table = el('table', { className: 'f3-table' }, [
    caption,
    el('thead', {}, [el('tr', {}, [
      headerCell('Peringkat'), headerCell('Negara'), headerCell('Insiden', 'num'), headerCell('Wilayah'),
    ])]),
    tbody,
  ]);
  const details = el('details', { className: 'f3-table-wrap' }, [
    summary,
    el('div', { className: 'f3-table-scroll' }, [table]),
  ]);

  // div, bukan section: landmark panel sudah disediakan <section> di index.html.
  const panel = el('div', { className: 'f3' }, [heading, sub, notice, message, bars, cutoff, details]);
  contentSlot.replaceChildren(panel);

  function headerCell(label, className = '') {
    const th = el('th', { textContent: label, className });
    th.setAttribute('scope', 'col');
    return th;
  }

  function selectedTag() {
    return el('span', { className: 'f3-selected-tag', textContent: 'Dipilih' });
  }

  function barItem(row) {
    const bar = el('span', { className: 'f3-bar' });
    bar.style.width = `${(row.barRatio * 100).toFixed(2)}%`;
    const track = el('span', { className: 'f3-track' }, [bar]);
    track.setAttribute('aria-hidden', 'true');
    const children = [
      el('span', { className: 'f3-rank', textContent: row.rankText }),
      el('span', { className: 'f3-name', textContent: row.label }),
      track,
      el('span', { className: 'f3-value num', textContent: row.valueText }),
      el('span', { className: 'visually-hidden', textContent: 'insiden' }),
    ];
    if (row.isSelected) children.push(selectedTag());
    if (row.coverageText) children.push(coverageNote(row.coverageText));
    // Spasi antar-elemen agar pembaca layar tidak menggabungkan "Negara A" dan "44".
    // Spasi kosong di dalam grid CSS tidak dirender.
    const spaced = children.flatMap((child, i) => (i === 0 || child === track ? [child] : [' ', child]));
    return el('li', { className: `f3-bar-row${row.isSelected ? ' is-selected' : ''}` }, spaced);
  }

  function coverageNote(textValue) {
    return el('span', { className: 'f3-coverage', textContent: textValue });
  }

  function gapItem() {
    const li = el('li', { className: 'f3-gap', textContent: '⋯' });
    li.setAttribute('aria-hidden', 'true');
    return li;
  }

  function tableRow(row) {
    const name = el('th', {}, [row.label]);
    name.setAttribute('scope', 'row');
    if (row.isSelected) name.append(' ', selectedTag());
    return el('tr', { className: row.isSelected ? 'is-selected' : '' }, [
      el('td', { textContent: row.rankText }),
      name,
      el('td', { className: 'num' }, row.coverageText
        ? [row.valueText, ' ', coverageNote(row.coverageText)]
        : [row.valueText]),
      el('td', { textContent: row.regionLabel ?? '' }),
    ]);
  }

  function renderOptions(model) {
    select.replaceChildren(...model.options.map((o) =>
      el('option', { value: o.value ?? '', textContent: o.label, selected: o.selected })));
    select.disabled = model.controlDisabled;
  }

  function setText(node, value) {
    node.textContent = value ?? '';
    node.hidden = !value;
  }

  function render(model) {
    renderOptions(model);

    heading.textContent = model.heading;
    setText(sub, model.periodLabel ? `${model.periodLabel} · Insiden tercatat` : '');
    setText(notice, model.countryNotice?.text);
    setText(message, model.message);

    const items = model.rows.map(barItem);
    if (model.selectedOutsideTop) items.push(gapItem(), barItem(model.selectedOutsideTop));
    bars.replaceChildren(...items);
    bars.hidden = items.length === 0;
    setText(cutoff, model.cutoffNote);

    details.hidden = model.status === 'loading' || model.status === 'error';
    summary.textContent = model.tableToggleLabel;
    caption.textContent = model.caption;
    tbody.replaceChildren(...model.tableRows.map(tableRow));
  }

  function destroy() {
    select.removeEventListener('change', onChange);
    controlSlot.replaceChildren();
    contentSlot.replaceChildren();
  }

  return { render, destroy };
}
