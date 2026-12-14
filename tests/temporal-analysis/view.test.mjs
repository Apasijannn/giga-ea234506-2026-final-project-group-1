import assert from 'node:assert/strict';
import test from 'node:test';
import { buildAnnualSeries } from '../../dashboard-2d/web/features/temporal-analysis/model.mjs';
import { detailYearAction } from '../../dashboard-2d/web/features/temporal-analysis/view.mjs';

const { series } = buildAnnualSeries({ startYear: 1992, endYear: 1995, annualTotals: [
  { year: 1992, incidents: 15 }, { year: 1994, incidents: 5 }, { year: 1995, incidents: 0 },
] });

for (const [description, value, expected] of [
  ['observed zero', '1995', 1995],
  ['unobserved year in the period', '1993', 1993],
  ['clear selection', '', null],
]) {
  test(`creates only the detail-year action for ${description}`, () => {
    assert.deepEqual(detailYearAction(series, value), { type: 'SET_DETAIL_YEAR', detailYear: expected });
  });
}

test('ignores values outside the active calendar or not emitted by the year control', () => {
  for (const value of ['1991', '1996', '1995.5', ' 1995 ', undefined, null]) {
    assert.equal(detailYearAction(series, value), null);
  }
});
