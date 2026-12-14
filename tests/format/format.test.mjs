import { test } from 'node:test';
import assert from 'node:assert/strict';

import {
  formatCount,
  formatIncidents,
  formatPeriod,
  formatRank,
  formatSignedDelta,
} from '../../dashboard-2d/web/core/format.mjs';

test('formatCount memakai pemisah ribuan titik (id-ID)', () => {
  assert.equal(formatCount(157204), '157.204');
  assert.equal(formatCount(1234567), '1.234.567');
});

test('formatCount menampilkan nol sebagai angka 0, bukan status', () => {
  assert.equal(formatCount(0), '0');
});

test('formatCount menampilkan nilai null sebagai "Tidak tersedia"', () => {
  assert.equal(formatCount(null), 'Tidak tersedia');
});

test('formatIncidents menambahkan satuan "insiden"', () => {
  assert.equal(formatIncidents(24), '24 insiden');
  assert.equal(formatIncidents(157204), '157.204 insiden');
});

test('formatIncidents menulis nol eksplisit sebagai "0 insiden"', () => {
  assert.equal(formatIncidents(0), '0 insiden');
});

test('formatIncidents menampilkan null sebagai "Tidak tersedia" tanpa satuan', () => {
  assert.equal(formatIncidents(null), 'Tidak tersedia');
});

test('formatPeriod memakai en dash untuk rentang inklusif', () => {
  assert.equal(formatPeriod(1992, 1995), '1992–1995');
});

test('formatPeriod menulis satu tahun bila awal sama dengan akhir', () => {
  assert.equal(formatPeriod(1995, 1995), '1995');
});

test('formatRank menulis peringkat dengan tanda pagar', () => {
  assert.equal(formatRank(1), '#1');
  assert.equal(formatRank(12), '#12');
});

test('formatRank menampilkan null sebagai "Tanpa peringkat"', () => {
  assert.equal(formatRank(null), 'Tanpa peringkat');
});

test('formatSignedDelta memberi tanda plus pada kenaikan', () => {
  assert.equal(formatSignedDelta(16), '+16');
  assert.equal(formatSignedDelta(1234), '+1.234');
});

test('formatSignedDelta memakai tanda minus U+2212 pada penurunan', () => {
  assert.equal(formatSignedDelta(-15), '\u221215');
  assert.equal(formatSignedDelta(-1234), '\u22121.234');
});

test('formatSignedDelta menulis nol tanpa tanda', () => {
  assert.equal(formatSignedDelta(0), '0');
});

test('formatSignedDelta menampilkan null sebagai "Tidak tersedia"', () => {
  assert.equal(formatSignedDelta(null), 'Tidak tersedia');
});
