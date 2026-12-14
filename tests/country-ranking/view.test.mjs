import { test } from 'node:test';
import assert from 'node:assert/strict';

import { countryActionFromValue } from '../../dashboard-2d/web/features/country-ranking/view.mjs';

test('nilai opsi kosong menjadi SET_COUNTRY dengan countryId null', () => {
  assert.deepEqual(countryActionFromValue(''), { type: 'SET_COUNTRY', countryId: null });
});

test('nilai opsi negara menjadi SET_COUNTRY dengan ID tersebut', () => {
  assert.deepEqual(countryActionFromValue('A'), { type: 'SET_COUNTRY', countryId: 'A' });
});
