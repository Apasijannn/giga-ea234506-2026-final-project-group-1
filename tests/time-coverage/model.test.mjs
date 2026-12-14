import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { deriveModel } from '../../dashboard-2d/web/features/time-coverage/model.mjs';

const { meta } = JSON.parse(readFileSync(new URL('../fixtures/dashboard.json', import.meta.url), 'utf8'));
const snapshot = (startYear, endYear) => ({ loadState: 'ready', meta, state: { startYear, endYear } });

test('default inclusive period includes 1995 and reports 1993 as unavailable, not zero', () => {
  const model = deriveModel(snapshot(1992, 1995));
  assert.equal(model.coveredCount, 3);
  assert.equal(model.yearCount, 4);
  assert.deepEqual(model.missingYears, [1993]);
  assert.deepEqual(model.calendar[1], { year: 1993, covered: false, active: true });
  assert.equal(model.message, '3 dari 4 tahun tersedia.');
});

test('single-year period includes only that year without changing global coverage', () => {
  const model = deriveModel(snapshot(1994, 1994));
  assert.equal(model.coveredCount, 1);
  assert.deepEqual(model.calendar.filter((year) => year.active).map((year) => year.year), [1994]);
  assert.deepEqual(model.missingYears, []);
  assert.equal(model.calendar[3].covered, true);
});

test('period with no observations is valid but distinct from load failure', () => {
  const model = deriveModel(snapshot(1993, 1993));
  assert.equal(model.status, 'empty');
  assert.equal(model.coveredCount, 0);
  assert.deepEqual(model.missingYears, [1993]);
  assert.match(model.message, /Tidak ada tahun tercakup/);
});

test('reversed and out-of-bounds periods do not produce stale coverage', () => {
  const reversed = deriveModel(snapshot(1995, 1994));
  assert.equal(reversed.status, 'invalid-period');
  assert.equal(reversed.calendar, undefined);
  assert.match(reversed.message, /Dari tidak boleh sesudah tahun Sampai/);
  const outOfBounds = deriveModel(snapshot(1991, 1994));
  assert.equal(outOfBounds.status, 'invalid-period');
  assert.match(outOfBounds.message, /antara 1992 dan 1995/);
});

test('missing or corrupt metadata blocks year controls and answers', () => {
  for (const badMeta of [null, { ...meta, yearMax: 1990 }, { ...meta, coveredYears: [1991] },
    { ...meta, coveredYears: [1996] }, { ...meta, coveredYears: [1994, 1994] },
    { ...meta, coveredYears: [1994, 1992] }, { ...meta, coveredYears: ['1992'] }]) {
    const model = deriveModel({ ...snapshot(1992, 1995), meta: badMeta });
    assert.equal(model.status, 'metadata-error');
    assert.equal(model.yearMin, undefined);
    assert.equal(model.calendar, undefined);
  }
});

test('loading and fetch failure clear previous period answers', () => {
  assert.equal(deriveModel({ ...snapshot(1992, 1995), loadState: 'loading' }).calendar, undefined);
  const error = deriveModel({ ...snapshot(1992, 1995), loadState: 'error' });
  assert.equal(error.status, 'load-error');
  assert.equal(error.calendar, undefined);
  assert.match(error.message, /tidak dapat dimuat/);
});
