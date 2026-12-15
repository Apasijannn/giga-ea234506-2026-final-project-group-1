import { test } from 'node:test';
import assert from 'node:assert/strict';

import { deriveModel } from '../../dashboard-2d/web/features/country-ranking/model.mjs';
import { SCENARIOS } from './preview-scenarios.mjs';

const byId = Object.fromEntries(SCENARIOS.map((s) => [s.id, s]));
const modelOf = (id) => deriveModel(byId[id].setup().getSnapshot());
const ranks = (m) => m.rows.map((r) => [r.countryId, r.total, r.rank]);

test('setiap skenario punya id unik, judul, dan penjelasan', () => {
  assert.equal(new Set(SCENARIOS.map((s) => s.id)).size, SCENARIOS.length);
  for (const s of SCENARIOS) {
    assert.ok(s.title && s.description, s.id);
  }
});

test('skenario mencakup semua kasus uji terima F3 dari brief', () => {
  assert.deepEqual(Object.keys(byId).sort(), [
    'empty-1993', 'error', 'global', 'large-outside-top', 'loading',
    'r-full', 'r-tie', 'unavailable-c-1992', 'zero-b-1995',
  ]);
});

test('r-full: A 44 #1, B 20 #2', () => {
  assert.deepEqual(ranks(modelOf('r-full')), [['A', 44, 1], ['B', 20, 2]]);
});

test('global: tiga negara, C cakupan parsial', () => {
  const m = modelOf('global');
  assert.deepEqual(ranks(m), [['A', 44, 1], ['B', 20, 2], ['C', 10, 3]]);
  assert.equal(m.rows[2].coverageText, 'Cakupan parsial');
});

test('r-tie: A dan B seri #1', () => {
  assert.deepEqual(ranks(modelOf('r-tie')), [['A', 20, 1], ['B', 20, 1]]);
});

test('zero-b-1995: B nol eksplisit #3', () => {
  assert.deepEqual(ranks(modelOf('zero-b-1995')), [['A', 24, 1], ['C', 3, 2], ['B', 0, 3]]);
});

test('unavailable-c-1992: C dipilih, tidak tersedia, ada penjelasan', () => {
  const m = modelOf('unavailable-c-1992');
  assert.equal(m.selectedCountryId, 'C');
  assert.equal(m.countryNotice.kind, 'unavailable');
});

test('empty-1993: ranking kosong', () => {
  assert.equal(modelOf('empty-1993').status, 'empty');
});

test('large-outside-top: Top 10 + seri, terpilih #14 bernama panjang, tanpa cakupan parsial', () => {
  const m = modelOf('large-outside-top');
  assert.equal(m.rows.length, 11);
  assert.ok(m.cutoffNote);
  assert.equal(m.selectedOutsideTop.rank, 14);
  assert.equal(m.selectedOutsideTop.label, 'Democratic Republic of the Congo (sintetis)');
  assert.ok(m.tableRows.every((r) => r.coverageText === null));
});

test('loading dan error', () => {
  assert.equal(modelOf('loading').status, 'loading');
  assert.equal(modelOf('error').status, 'error');
});

test('setiap setup membuat store baru (skenario tidak saling memengaruhi)', () => {
  assert.notEqual(byId['r-full'].setup(), byId['r-full'].setup());
});
