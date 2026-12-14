/**
 * Harness tes minimal untuk browser (tanpa dependensi).
 * Hasil ditulis ke window.__testResults dan ke halaman.
 */

const cases = [];

export function test(name, fn) {
  cases.push({ name, fn });
}

export function assertEqual(actual, expected, label = '') {
  const a = JSON.stringify(actual);
  const e = JSON.stringify(expected);
  if (a !== e) throw new Error(`${label} expected ${e}, got ${a}`);
}

export function assertTrue(value, label = '') {
  if (!value) throw new Error(`${label} expected truthy, got ${JSON.stringify(value)}`);
}

export async function run(outputEl) {
  const results = { passed: 0, failed: 0, failures: [] };
  for (const { name, fn } of cases) {
    try {
      await fn();
      results.passed += 1;
      log(outputEl, `✔ ${name}`);
    } catch (err) {
      results.failed += 1;
      results.failures.push({ name, message: String(err && err.message ? err.message : err) });
      log(outputEl, `✖ ${name}: ${err && err.message ? err.message : err}`);
    }
  }
  log(outputEl, `pass ${results.passed} / fail ${results.failed}`);
  window.__testResults = results;
  return results;
}

function log(outputEl, line) {
  const li = document.createElement('li');
  li.textContent = line;
  outputEl.append(li);
}
