import { test, assertEqual, assertTrue, run } from './browser-harness.mjs';
import { deriveModel } from '../../dashboard-2d/web/features/country-ranking/model.mjs';
import { mount } from '../../dashboard-2d/web/features/country-ranking/view.mjs';
import {
  makeSnapshot,
  makeLargeRegion,
  SUMMARY_R_FULL,
  SUMMARY_ALL_1992,
  SUMMARY_ALL_1993,
  SUMMARY_ALL_FULL,
} from './snapshots.mjs';

const sandbox = document.getElementById('sandbox');

/** Pasang F3 ke dua slot baru; kembalikan slot, view, dan pencatat aksi. */
function setup() {
  sandbox.replaceChildren();
  const controlSlot = document.createElement('div');
  const contentSlot = document.createElement('div');
  sandbox.append(controlSlot, contentSlot);
  const actions = [];
  // Bentuk root mengikuti app.mjs: roots.f3 = { controls, content }
  const view = mount({ controls: controlSlot, content: contentSlot }, (action) => actions.push(action));
  return { controlSlot, contentSlot, view, actions };
}

const modelR = (state = {}) =>
  deriveModel(makeSnapshot({ state: { regionId: 'R', ...state }, countrySummaries: SUMMARY_R_FULL }));

function largeModel(state = {}) {
  const { countries, countrySummaries, regions } = makeLargeRegion();
  return deriveModel(makeSnapshot({ state: { regionId: 'L', ...state }, countries, countrySummaries, regions }));
}

const barRows = (slot) => [...slot.querySelectorAll('.f3-bars > li.f3-bar-row')];
const text = (el) => el.textContent.replace(/\s+/g, ' ').trim();
const visible = (el) => el && !el.hidden && el.closest('[hidden]') === null;

function changeSelect(select, value) {
  select.value = value;
  select.dispatchEvent(new Event('change', { bubbles: true }));
}

// --- Dropdown ---

test('dropdown Negara berlabel ada di slot kontrol', () => {
  const { controlSlot } = setup();
  const select = controlSlot.querySelector('select');
  assertTrue(select, 'select');
  const label = controlSlot.querySelector(`label[for="${select.id}"]`);
  assertEqual(label && text(label), 'Negara', 'label');
});

test('opsi dropdown dan nilai terpilih mengikuti model', () => {
  const { controlSlot, view } = setup();
  view.render(modelR({ countryId: 'B' }));
  const select = controlSlot.querySelector('select');
  assertEqual([...select.options].map((o) => o.value), ['', 'A', 'B'], 'values');
  assertEqual([...select.options].map((o) => o.textContent), ['Semua negara', 'Negara A', 'Negara B'], 'labels');
  assertEqual(select.value, 'B', 'selected');
});

test('mengganti dropdown mengirim tepat satu SET_COUNTRY', () => {
  const { controlSlot, view, actions } = setup();
  view.render(modelR());
  changeSelect(controlSlot.querySelector('select'), 'A');
  assertEqual(actions, [{ type: 'SET_COUNTRY', countryId: 'A' }]);
});

test('"Semua negara" mengirim countryId null', () => {
  const { controlSlot, view, actions } = setup();
  view.render(modelR({ countryId: 'A' }));
  changeSelect(controlSlot.querySelector('select'), '');
  assertEqual(actions, [{ type: 'SET_COUNTRY', countryId: null }]);
});

test('elemen select dipertahankan antar-render sehingga fokus tidak hilang', () => {
  const { controlSlot, view } = setup();
  view.render(modelR());
  const select = controlSlot.querySelector('select');
  select.focus();
  view.render(modelR({ countryId: 'A' }));
  assertTrue(controlSlot.querySelector('select') === select, 'same element');
  assertTrue(document.activeElement === select, 'focus kept');
});

// --- Batang peringkat ---

test('batang: peringkat, nama, nilai dan panjang dari nol', () => {
  const { contentSlot, view } = setup();
  view.render(modelR());
  const rows = barRows(contentSlot);
  assertEqual(rows.length, 2, 'rows');
  assertEqual(text(rows[0].querySelector('.f3-rank')), '#1');
  assertEqual(text(rows[0].querySelector('.f3-name')), 'Negara A');
  assertEqual(text(rows[0].querySelector('.f3-value')), '44');
  assertEqual(rows[0].querySelector('.f3-bar').style.width, '100%');
  assertEqual(rows[1].querySelector('.f3-bar').style.width, '45.45%');
});

test('judul dinamis memakai h3 (h2 panel ada di index.html) dan subjudul periode', () => {
  const { contentSlot, view } = setup();
  view.render(modelR());
  assertEqual(contentSlot.querySelectorAll('h2').length, 0, 'no h2');
  assertEqual(text(contentSlot.querySelector('h3')), 'Peringkat di Wilayah R');
  assertTrue(text(contentSlot.querySelector('.f3-sub')).includes('1992–1995'), 'periode');
});

test('negara terpilih ditandai kelas dan teks "Dipilih"', () => {
  const { contentSlot, view } = setup();
  view.render(modelR({ countryId: 'B' }));
  const rows = barRows(contentSlot);
  assertEqual(rows.map((r) => r.classList.contains('is-selected')), [false, true]);
  assertTrue(text(rows[1]).includes('Dipilih'), 'tag');
  assertTrue(!text(rows[0]).includes('Dipilih'), 'no tag');
});

test('klik batang atau baris tabel tidak mengirim aksi; tidak ada elemen fokus di dalamnya', () => {
  const { contentSlot, view, actions } = setup();
  view.render(modelR());
  barRows(contentSlot)[1].click();
  contentSlot.querySelector('tbody tr').click();
  assertEqual(actions, [], 'actions');
  const focusables = contentSlot.querySelectorAll('.f3-bars button, .f3-bars a, .f3-bars [tabindex], tbody button, tbody [tabindex]');
  assertEqual(focusables.length, 0, 'focusables');
});

test('Top 10 dengan seri, catatan pemotongan, dan negara terpilih di luar Top 10', () => {
  const { contentSlot, view } = setup();
  view.render(largeModel({ countryId: 'L14' }));
  const rows = barRows(contentSlot);
  assertEqual(rows.length, 12, 'top 11 + terpilih');
  assertEqual(text(rows[11].querySelector('.f3-rank')), '#14');
  assertTrue(rows[11].classList.contains('is-selected'), 'selected');
  assertTrue(contentSlot.querySelector('.f3-bars .f3-gap'), 'pemisah');
  assertTrue(visible(contentSlot.querySelector('.f3-cutoff')), 'cutoff visible');
  assertTrue(text(contentSlot.querySelector('.f3-cutoff')).startsWith('Menampilkan 11 dari 16'), 'cutoff text');
});

test('tanpa pemotongan: catatan disembunyikan', () => {
  const { contentSlot, view } = setup();
  view.render(modelR());
  assertTrue(!visible(contentSlot.querySelector('.f3-cutoff')), 'hidden');
});

// --- Tabel lengkap ---

test('tabel lengkap: ringkasan, caption, header, dan semua baris', () => {
  const { contentSlot, view } = setup();
  view.render(largeModel());
  assertEqual(text(contentSlot.querySelector('details > summary')), 'Semua negara di Wilayah L');
  assertEqual(text(contentSlot.querySelector('caption')), 'Insiden tercatat dan peringkat per negara, Wilayah L, 1992–1995');
  const heads = [...contentSlot.querySelectorAll('thead th')].map((th) => [text(th), th.getAttribute('scope')]);
  assertEqual(heads, [['Peringkat', 'col'], ['Negara', 'col'], ['Insiden', 'col'], ['Wilayah', 'col']]);
  assertEqual(contentSlot.querySelectorAll('tbody tr').length, 16, 'rows');
  assertEqual(contentSlot.querySelector('tbody tr th').getAttribute('scope'), 'row', 'row header');
});

test('baris tidak tersedia di tabel menulis status, bukan angka', () => {
  const { contentSlot, view } = setup();
  view.render(deriveModel(makeSnapshot({ state: { startYear: 1992, endYear: 1992 }, countrySummaries: SUMMARY_ALL_1992 })));
  const last = [...contentSlot.querySelectorAll('tbody tr')].at(-1);
  const cells = [...last.children].map(text);
  assertEqual(cells, ['Tanpa peringkat', 'Negara C', 'Tidak tersedia', 'Wilayah S']);
});

test('baris tabel negara terpilih ditandai', () => {
  const { contentSlot, view } = setup();
  view.render(modelR({ countryId: 'A' }));
  const first = contentSlot.querySelector('tbody tr');
  assertTrue(first.classList.contains('is-selected'), 'class');
  assertTrue(text(first).includes('Dipilih'), 'text');
});

test('status buka/tutup tabel bertahan antar-render', () => {
  const { contentSlot, view } = setup();
  view.render(modelR());
  contentSlot.querySelector('details').open = true;
  view.render(modelR({ countryId: 'A' }));
  assertEqual(contentSlot.querySelector('details').open, true);
});

// --- Status dan pemberitahuan ---

test('pemberitahuan negara tampil bila ada dan hilang bila tidak', () => {
  const { contentSlot, view } = setup();
  view.render(deriveModel(makeSnapshot({
    state: { startYear: 1992, endYear: 1992, countryId: 'C' }, countrySummaries: SUMMARY_ALL_1992,
  })));
  const notice = contentSlot.querySelector('.f3-notice');
  assertTrue(visible(notice), 'visible');
  assertEqual(text(notice), 'Negara C: tidak ada data teramati pada 1992, jadi tidak diberi peringkat.');
  view.render(modelR());
  assertTrue(!visible(contentSlot.querySelector('.f3-notice')), 'hidden');
});

test('ranking kosong: pesan tampil, tidak ada batang, tabel tetap ada', () => {
  const { contentSlot, view } = setup();
  view.render(deriveModel(makeSnapshot({ state: { startYear: 1993, endYear: 1993 }, countrySummaries: SUMMARY_ALL_1993 })));
  assertEqual(barRows(contentSlot).length, 0, 'bars');
  assertTrue(visible(contentSlot.querySelector('.f3-message')), 'message');
  assertEqual(text(contentSlot.querySelector('.f3-message')), 'Tidak ada data teramati untuk semua wilayah pada 1993.');
  assertTrue(visible(contentSlot.querySelector('details')), 'table');
});

test('error setelah data tampil: angka lama hilang, dropdown nonaktif', () => {
  const { controlSlot, contentSlot, view } = setup();
  view.render(modelR({ countryId: 'A' }));
  view.render(deriveModel(makeSnapshot({ loadState: 'error', countrySummaries: SUMMARY_R_FULL })));
  assertEqual(barRows(contentSlot).length, 0, 'bars');
  assertTrue(!text(contentSlot).includes('44'), 'no stale number');
  assertTrue(!visible(contentSlot.querySelector('details')), 'table hidden');
  assertEqual(text(contentSlot.querySelector('.f3-message')), 'Data gagal dimuat, jadi peringkat tidak ditampilkan.');
  assertEqual(controlSlot.querySelector('select').disabled, true, 'disabled');
});

test('loading: dropdown nonaktif dan pesan memuat', () => {
  const { controlSlot, contentSlot, view } = setup();
  view.render(deriveModel(makeSnapshot({ loadState: 'loading', countrySummaries: [] })));
  assertEqual(controlSlot.querySelector('select').disabled, true);
  assertEqual(text(contentSlot.querySelector('.f3-message')), 'Memuat data…');
});

test('F3 tidak memasang aria-live sendiri', () => {
  const { controlSlot, contentSlot, view } = setup();
  view.render(modelR());
  assertEqual(controlSlot.querySelectorAll('[aria-live]').length + contentSlot.querySelectorAll('[aria-live]').length, 0);
});

test('nama panjang ditampilkan utuh tanpa elipsis teks', () => {
  const { contentSlot, view } = setup();
  const longName = 'Democratic Republic of the Congo';
  const snapshot = makeSnapshot({
    countries: [{ countryId: 'CD', label: longName, regionId: 'R', geometryId: null }],
    state: { regionId: 'R' },
    countrySummaries: [{ countryId: 'CD', label: longName, regionId: 'R', total: 5, rank: 1 }],
  });
  view.render(deriveModel(snapshot));
  assertEqual(text(barRows(contentSlot)[0].querySelector('.f3-name')), longName);
});

// --- Siklus hidup ---

test('destroy mengosongkan slot dan melepas listener', () => {
  const { controlSlot, contentSlot, view, actions } = setup();
  view.render(modelR());
  const select = controlSlot.querySelector('select');
  view.destroy();
  changeSelect(select, 'A');
  assertEqual(actions, [], 'no dispatch');
  assertEqual(controlSlot.childElementCount + contentSlot.childElementCount, 0, 'empty');
});

test('tabel muat di area konten ponsel 360 px (312 px) tanpa gulir horizontal', () => {
  const { contentSlot, view } = setup();
  sandbox.style.width = '312px';
  const { countries, countrySummaries, regions } = makeLargeRegion();
  const longName = 'Democratic Republic of the Congo';
  countries[13] = { ...countries[13], label: longName };
  countrySummaries[13] = { ...countrySummaries[13], label: longName };
  view.render(deriveModel(makeSnapshot({
    state: { regionId: 'L', countryId: 'L14' }, countries, countrySummaries, regions,
  })));
  contentSlot.querySelector('details').open = true;
  const scroller = contentSlot.querySelector('.f3-table-scroll');
  const overflow = scroller.scrollWidth - scroller.clientWidth;
  sandbox.style.width = '';
  assertTrue(overflow <= 0, `overflow ${overflow}px`);
});

test('teks item batang untuk pembaca layar dipisah spasi (tidak "A44")', () => {
  const { contentSlot, view } = setup();
  view.render(modelR({ countryId: 'A' }));
  assertEqual(barRows(contentSlot)[0].textContent, '#1 Negara A 44 insiden Dipilih');
});

test('cakupan parsial tampil di batang dan di sel Insiden tabel', () => {
  const { contentSlot, view } = setup();
  view.render(deriveModel(makeSnapshot({ countrySummaries: SUMMARY_ALL_FULL })));
  const c = barRows(contentSlot)[2];
  assertEqual(text(c.querySelector('.f3-coverage')), 'Cakupan parsial');
  assertEqual(barRows(contentSlot)[0].querySelector('.f3-coverage'), null, 'complete: no marker');
  const cells = [...contentSlot.querySelectorAll('tbody tr')[2].children].map(text);
  assertEqual(cells, ['#3', 'Negara C', '10 Cakupan parsial', 'Wilayah S']);
});

test('mount mengganti teks placeholder yang sudah ada di slot (index.html)', () => {
  sandbox.replaceChildren();
  const controls = document.createElement('div');
  const content = document.createElement('div');
  controls.innerHTML = '<p>The country selector is not yet available.</p>';
  content.innerHTML = '<p>The country rankings and table are not yet available.</p>';
  sandbox.append(controls, content);
  const view = mount({ controls, content }, () => {});
  view.render(modelR());
  assertTrue(!/not yet available/.test(controls.textContent), `kontrol: "${text(controls)}"`);
  assertTrue(!/not yet available/.test(content.textContent), 'konten masih memuat placeholder');
  view.destroy();
});

/** Jumlah baris visual yang dipakai satu kata di dalam elemen (1 = tidak terpotong). */
function lineBoxesOfWord(element, word) {
  const node = [...element.childNodes].find((n) => n.nodeType === 3 && n.data.includes(word))
    ?? element.firstChild;
  const start = node.data.indexOf(word);
  const range = node.ownerDocument.createRange();
  range.setStart(node, start);
  range.setEnd(node, start + word.length);
  return new Set([...range.getClientRects()].map((r) => Math.round(r.top))).size;
}

/**
 * Pengaman regresi (bukan tes TDD: lulus sejak sebelum perubahan apa pun).
 * Viewport ponsel sungguhan lewat iframe 320 px (acuan reflow WCAG 1.4.10), supaya media query
 * F3 untuk layar <= 480 px ikut berlaku. Lebar konten 254 px = 320 - padding main dan panel
 * dari layout.css (2 x 16 + 2 x 16 + 2 x 1 border). Di bawah ~250 px (mis. bila <style> scaffold
 * index.html menambah padding) kata bisa terpotong; penyebabnya padding ganda, bukan CSS F3.
 */
async function mountInPhoneFrame(model) {
  const frame = document.createElement('iframe');
  frame.style.cssText = 'width:320px;height:900px;border:0';
  sandbox.append(frame);
  const base = new URL('../../dashboard-2d/web/', import.meta.url).href;
  frame.srcdoc = `<!DOCTYPE html><html lang="id"><head>
    <link rel="stylesheet" href="${base}styles/tokens.css">
    <link rel="stylesheet" href="${base}features/country-ranking/style.css">
    </head><body style="margin:0"><div id="c" style="width:254px"></div><div id="k"></div></body></html>`;
  await new Promise((resolve) => frame.addEventListener('load', resolve, { once: true }));
  const doc = frame.contentDocument;
  const content = doc.getElementById('c');
  const view = mount({ controls: doc.getElementById('k'), content }, () => {});
  view.render(model);
  content.querySelector('details').open = true;
  return { frame, content };
}

test('ponsel 320 px: catatan cakupan di tabel tidak terpotong di tengah kata dan tabel muat', async () => {
  const { frame, content } = await mountInPhoneFrame(
    deriveModel(makeSnapshot({ countrySummaries: SUMMARY_ALL_FULL })));
  const note = content.querySelectorAll('tbody tr')[2].querySelector('.f3-coverage');
  const lines = ['Cakupan', 'parsial'].map((word) => lineBoxesOfWord(note, word));
  const scroller = content.querySelector('.f3-table-scroll');
  const overflow = scroller.scrollWidth - scroller.clientWidth;
  frame.remove();
  assertEqual(lines, [1, 1], 'baris per kata');
  assertTrue(overflow <= 0, `overflow ${overflow}px`);
});

run(document.getElementById('results'));
