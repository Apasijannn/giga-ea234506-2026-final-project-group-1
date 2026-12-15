import { test, assertEqual, assertTrue, run } from '../country-ranking/browser-harness.mjs';

const WEB = '/dashboard-2d/web';

/** index.html asli, tanpa <style>/<script> scaffold, dengan tokens.css + layout.css. */
async function pageHtml() {
  const source = await (await fetch(`${WEB}/index.html`)).text();
  const doc = new DOMParser().parseFromString(source, 'text/html');
  doc.querySelectorAll('style, script').forEach((node) => node.remove());
  for (const href of [`${WEB}/styles/tokens.css`, `${WEB}/styles/layout.css`]) {
    const link = doc.createElement('link');
    link.rel = 'stylesheet';
    link.href = href;
    doc.head.append(link);
  }
  return `<!DOCTYPE html>${doc.documentElement.outerHTML}`;
}

async function frameAt(width) {
  const iframe = document.createElement('iframe');
  iframe.style.cssText = `width:${width}px;height:900px;border:1px solid #999;display:block;margin:8px 0`;
  document.getElementById('frames').append(iframe);
  await new Promise((resolve) => {
    iframe.addEventListener('load', resolve, { once: true });
    iframe.srcdoc = html;
  });
  const doc = iframe.contentDocument;
  await Promise.all([...doc.querySelectorAll('link[rel="stylesheet"]')].map((link) =>
    link.sheet ? null : new Promise((r) => link.addEventListener('load', r, { once: true }))));
  return doc;
}

const box = (doc, selector) => doc.querySelector(selector).getBoundingClientRect();
const near = (a, b, tolerance = 1) => Math.abs(a - b) <= tolerance;

const html = await pageHtml();
const desktop = await frameAt(1280);
const mobile = await frameAt(360);

// --- Desktop (wireframe: kontrol satu baris → peta | peringkat → tren → detail) ---

test('desktop: kontrol F1, F2, F3 dalam satu baris', () => {
  const [f1, f2, f3] = ['#f1-controls', '#f2-controls', '#f3-controls'].map((s) => box(desktop, s));
  assertTrue(near(f1.top, f2.top) && near(f2.top, f3.top), `tops ${f1.top} ${f2.top} ${f3.top}`);
  assertTrue(f1.left < f2.left && f2.left < f3.left, 'urutan kiri ke kanan');
});

test('desktop: peta (F2) dan peringkat (F3) berdampingan, peta lebih lebar', () => {
  const f2 = box(desktop, '#panel-f2');
  const f3 = box(desktop, '#panel-f3');
  assertTrue(near(f2.top, f3.top), `tops ${f2.top} ${f3.top}`);
  assertTrue(f2.right <= f3.left, 'F2 di kiri F3');
  assertTrue(f2.width > f3.width, `lebar ${f2.width} > ${f3.width}`);
});

test('desktop: tren (F5) lalu detail (F4) di bawah, selebar baris peta+peringkat', () => {
  const f2 = box(desktop, '#panel-f2');
  const f3 = box(desktop, '#panel-f3');
  const f5 = box(desktop, '#panel-f5');
  const f4 = box(desktop, '#panel-f4');
  assertTrue(f5.top >= Math.max(f2.bottom, f3.bottom), 'F5 di bawah');
  assertTrue(f4.top >= f5.bottom, 'F4 di bawah F5');
  assertTrue(near(f5.left, f2.left) && near(f5.right, f3.right), 'F5 selebar baris');
  assertTrue(near(f4.left, f2.left) && near(f4.right, f3.right), 'F4 selebar baris');
});

test('desktop: lebar konten dibatasi dan berada di tengah', () => {
  const main = box(desktop, 'main');
  const viewport = desktop.documentElement.clientWidth;
  const maxWidth = desktop.defaultView.getComputedStyle(desktop.querySelector('main')).maxWidth;
  assertTrue(maxWidth !== 'none', `max-width ${maxWidth}`);
  assertTrue(main.width <= 1440, `lebar ${main.width}`);
  assertTrue(near(main.left, viewport - main.right, 2), 'tengah');
});

// --- Ponsel 360 px (wireframe: satu kolom) ---

test('ponsel: kontrol F1, F2, F3 bertumpuk berurutan', () => {
  const [f1, f2, f3] = ['#f1-controls', '#f2-controls', '#f3-controls'].map((s) => box(mobile, s));
  assertTrue(f1.bottom <= f2.top && f2.bottom <= f3.top, 'bertumpuk');
  assertTrue(near(f1.left, f2.left) && near(f2.left, f3.left), 'rata kiri');
});

test('ponsel: panel satu kolom dengan urutan peta, peringkat, tren, detail', () => {
  const panels = ['#panel-f2', '#panel-f3', '#panel-f5', '#panel-f4'].map((s) => box(mobile, s));
  for (let i = 1; i < panels.length; i += 1) {
    assertTrue(panels[i - 1].bottom <= panels[i].top, `urutan ${i}`);
    assertTrue(near(panels[i - 1].left, panels[i].left), `rata kiri ${i}`);
  }
});

test('ponsel: tidak ada gulir horizontal halaman', () => {
  const root = mobile.documentElement;
  assertEqual(root.scrollWidth <= root.clientWidth, true, `scrollWidth ${root.scrollWidth} > ${root.clientWidth}`);
});

// --- Gaya dasar dari token ---

test('latar halaman memakai --color-bg dan panel memakai --color-surface', () => {
  const view = desktop.defaultView;
  assertEqual(view.getComputedStyle(desktop.body).backgroundColor, 'rgb(245, 247, 250)', 'bg');
  for (const id of ['#panel-f2', '#panel-f3', '#panel-f5', '#panel-f4']) {
    assertEqual(view.getComputedStyle(desktop.querySelector(id)).backgroundColor, 'rgb(255, 255, 255)', id);
  }
});

test('teks dasar 16 px dengan warna --color-text', () => {
  const style = desktop.defaultView.getComputedStyle(desktop.body);
  assertEqual([style.fontSize, style.color], ['16px', 'rgb(23, 43, 77)']);
});

test('tautan lewati tersembunyi sampai difokus, lalu terlihat', () => {
  const link = desktop.querySelector('a[href="#dashboard-main"]');
  const hidden = link.getBoundingClientRect();
  assertTrue(hidden.bottom <= 0 || hidden.width <= 1, `tersembunyi ${JSON.stringify(hidden)}`);
  link.focus();
  const shown = link.getBoundingClientRect();
  assertTrue(shown.top >= 0 && shown.width > 1, `terlihat ${JSON.stringify(shown)}`);
  link.blur();
});

test('judul h2 setiap panel tanpa margin atas bawaan (rapat ke padding panel)', () => {
  const view = desktop.defaultView;
  for (const id of ['#panel-f2', '#panel-f3', '#panel-f5', '#panel-f4']) {
    assertEqual(view.getComputedStyle(desktop.querySelector(`${id} > h2`)).marginTop, '0px', id);
  }
});

run(document.getElementById('results'));
