import { test } from 'node:test';
import assert from 'node:assert/strict';

import { project, toPath } from '../../dashboard-2d/web/features/regional-explorer/projection.mjs';

const near = (actual, expected, tolerance = 0.01) =>
  assert.ok(Math.abs(actual - expected) < tolerance, `${actual} bukan sekitar ${expected}`);

test('titik 0,0 berada di pusat dan tepi dunia simetris', () => {
  const [cx, cy] = project([0, 0]);
  const [left] = project([-180, 0]);
  const [right] = project([180, 0]);
  near(cx - left, right - cx);
  near(project([0, 40])[1] - cy, cy - project([0, -40])[1]);
});

test('utara digambar di atas', () => {
  assert.ok(project([0, 60])[1] < project([0, 0])[1]);
});

test('proyeksi equal-area: petak sama luas di bumi tetap sama luas di peta', () => {
  // Luas petak di bola sebanding dengan selisih sinus lintang.
  const area = (south, north) => {
    const steps = 400;
    let sum = 0;
    for (let i = 0; i < steps; i += 1) {
      const a = south + ((north - south) * i) / steps;
      const b = south + ((north - south) * (i + 1)) / steps;
      const mid = (a + b) / 2;
      sum += (project([10, mid])[0] - project([0, mid])[0]) * (project([0, a])[1] - project([0, b])[1]);
    }
    return sum / (Math.sin((north * Math.PI) / 180) - Math.sin((south * Math.PI) / 180));
  };
  near(area(60, 70) / area(0, 10), 1, 0.001);
});

test('toPath menutup tiap cincin, termasuk lubang dan MultiPolygon', () => {
  const ring = [[0, 0], [10, 0], [10, 10], [0, 0]];
  assert.equal(toPath({ type: 'Polygon', coordinates: [ring, ring] }).match(/M[^MZ]+Z/g).length, 2);
  assert.equal(toPath({ type: 'MultiPolygon', coordinates: [[ring], [ring], [ring]] }).match(/M[^MZ]+Z/g).length, 3);
});
