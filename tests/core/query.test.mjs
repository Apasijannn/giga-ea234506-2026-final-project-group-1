import { test } from 'node:test';
import assert from 'node:assert/strict';

import { runQuery } from '../../dashboard-2d/web/core/query.mjs';
import { sampleData } from './sample-data.mjs';

const ALL = { regionId: null, countryId: null, startYear: 1992, endYear: 1995, detailYear: null };
const query = (filters = {}, data = sampleData()) => runQuery(data, { ...ALL, ...filters });
const brief = (rows, id) => rows.map((r) => [r[id], r.total, r.rank]);

test('total periode penuh: global 74, R 64, S 10', () => {
  const result = query();
  assert.equal(result.globalTotal.total, 74);
  assert.deepEqual(brief(result.regionTotals, 'regionId'), [['R', 64, 1], ['S', 10, 2]]);
});

test('ringkasan negara terurut menurun dengan peringkat global bila semua wilayah', () => {
  const { countrySummaries } = query();
  assert.deepEqual(brief(countrySummaries, 'countryId'), [['A', 44, 1], ['B', 20, 2], ['C', 10, 3]]);
  assert.ok(countrySummaries.every((r) => r.rankScope === null));
});

test('filter wilayah membatasi negara dan lingkup peringkat, bukan total wilayah', () => {
  const { countrySummaries, regionTotals, globalTotal } = query({ regionId: 'S' });
  assert.deepEqual(brief(countrySummaries, 'countryId'), [['C', 10, 1]]);
  assert.equal(countrySummaries[0].rankScope, 'S');
  assert.deepEqual(brief(regionTotals, 'regionId'), [['R', 64, 1], ['S', 10, 2]]);
  assert.equal(globalTotal.total, 74);
});

test('memilih negara tidak mengubah ringkasan, total wilayah, atau total global', () => {
  const { activeRows: before, ...without } = query({ regionId: 'R' });
  const { activeRows: after, ...withCountry } = query({ regionId: 'R', countryId: 'B' });
  assert.deepEqual(withCountry, without);
  assert.notDeepEqual(after, before);
});

test('rentang inklusif 1992-1994: A dan B seri 20 di peringkat 1', () => {
  const { countrySummaries, globalTotal } = query({ regionId: 'R', endYear: 1994 });
  assert.deepEqual(brief(countrySummaries, 'countryId'), [['A', 20, 1], ['B', 20, 1]]);
  assert.equal(globalTotal.total, 47);
});

test('peringkat setelah seri melompat: 1, 1, 3', () => {
  const { countrySummaries } = query({ endYear: 1994 });
  assert.deepEqual(countrySummaries.map((r) => r.rank), [1, 1, 3]);
});

test('nol eksplisit tetap bernilai 0 dan mendapat peringkat', () => {
  const b = query({ startYear: 1995 }).countrySummaries.find((r) => r.countryId === 'B');
  assert.deepEqual([b.total, b.status, b.rank], [0, 'complete', 3]);
});

test('negara tanpa observasi bernilai null tanpa peringkat dan berada di akhir', () => {
  const { countrySummaries } = query({ endYear: 1992 });
  const last = countrySummaries.at(-1);
  assert.deepEqual([last.countryId, last.total, last.status, last.rank], ['C', null, 'unavailable', null]);
});

test('status partial menyebut berapa tahun tercakup yang teramati', () => {
  const c = query().countrySummaries.find((r) => r.countryId === 'C');
  assert.deepEqual([c.status, c.observedYears, c.coveredYears], ['partial', 2, 3]);
});

test('status wilayah dan global mengikuti kelengkapan negara di dalamnya', () => {
  const { regionTotals, globalTotal } = query();
  assert.deepEqual(regionTotals.map((r) => r.status), ['complete', 'partial']);
  assert.equal(globalTotal.status, 'partial');
});

test('periode tanpa tahun tercakup menghasilkan null, bukan nol', () => {
  const { countrySummaries, regionTotals, globalTotal } = query({ startYear: 1993, endYear: 1993 });
  for (const r of [...countrySummaries, ...regionTotals, globalTotal]) {
    assert.deepEqual([r.total, r.status], [null, 'unavailable']);
  }
});

test('wilayah tanpa negara berstatus tidak tersedia', () => {
  const data = sampleData();
  data.regions.push({ regionId: 'T', label: 'Wilayah T' });
  const t = query({}, data).regionTotals.find((r) => r.regionId === 'T');
  assert.deepEqual([t.total, t.status, t.rank], [null, 'unavailable', null]);
});

test('baris ringkasan memuat identitas, periode, dan geometri null', () => {
  const c = query().countrySummaries.find((r) => r.countryId === 'C');
  assert.deepEqual(c, {
    countryId: 'C', label: 'Negara C', regionId: 'S', geometryId: null,
    startYear: 1992, endYear: 1995, total: 10, status: 'partial',
    observedYears: 2, coveredYears: 3, rank: 3, rankScope: null,
  });
});

test('activeRows mengikuti negara, lalu wilayah, lalu global', () => {
  const sum = (rows) => rows.reduce((n, r) => n + r.incidents, 0);
  assert.equal(sum(query({ regionId: 'R', countryId: 'B' }).activeRows), 20);
  assert.equal(sum(query({ regionId: 'R' }).activeRows), 64);
  assert.equal(sum(query().activeRows), 74);
  assert.deepEqual(query({ countryId: 'A', startYear: 1994, endYear: 1994 }).activeRows.map((r) => r.year), [1994]);
});

test('query tidak mengubah data masukan', () => {
  const data = sampleData();
  query({ regionId: 'R' }, data);
  assert.deepEqual(data, sampleData());
});
