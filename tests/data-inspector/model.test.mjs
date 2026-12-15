import test from 'node:test';
import assert from 'node:assert/strict';
import { deriveModel } from '../../dashboard-2d/web/features/data-inspector/model.mjs';
import { example } from './snapshots.mjs';
test('A/1995: period 44, annual 24, ranking and partial coverage', () => {
 const m = deriveModel(example()); assert.equal(m.kind, 'ready'); assert.match(m.periodText, /^44 /); assert.match(m.detail, /24 insiden/); assert.match(m.ranking, /#1/); assert.match(m.coverageText, /bukan bukti/);
});
test('explicit B/1995 zero survives', () => { const m = deriveModel(example('B')); assert.match(m.detail, /0 insiden/); assert.equal(m.rows[3].statusText, 'Tersedia'); });
for (const [country, year] of [['A',1993], ['C',1992]]) test(`${country}/${year} unavailable, not zero`, () => { const m = deriveModel(example(country,year)); assert.match(m.detail, /Tidak tersedia/); assert.equal(m.rows.find(r=>r.year===year).incidents,null); });
test('no year: summary persists and guidance appears', () => { const m=deriveModel(example('A',null)); assert.match(m.periodText,/44/); assert.match(m.detail,/Pilih tahun/); assert.ok(m.rows.every(r=>!r.selected)); });
for (const [scope,total] of [['R',64],['global',74]]) test(`${scope} summary has no country rank`,()=>{const m=deriveModel(example(scope));assert.match(m.periodText,new RegExp(`^${total} `));assert.equal(m.ranking,'');});
test('model does not mutate snapshot or recalculate shared totals/rank',()=>{const s=example();s.summary.total=123;s.summary.rank=7;s.annualSeries.reverse();const old=structuredClone(s);const m=deriveModel(s);assert.deepEqual(s,old);assert.match(m.periodText,/123/);assert.match(m.ranking,/#7/);assert.equal(m.rows[0].year,1992);});
for (const state of ['loading','error']) test(`${state} discards stale answers`,()=>{const s=example();s.loadState=state;const m=deriveModel(s);assert.equal(m.kind,state);assert.deepEqual(m.rows,[]);assert.equal(m.detail,undefined);assert.equal(Boolean(m.retry),state==='error');});
test('empty is distinct from unavailable',()=>{const s=example();s.empty=true;assert.equal(deriveModel(s).kind,'empty');const t=example();t.annualSeries.forEach(r=>{r.incidents=null;r.coverage='unavailable';});t.summary.total=null;t.summary.coverage='unavailable';assert.equal(deriveModel(t).kind,'ready');});
for (const [name, mutate] of [
 ['inverted period',s=>s.state.startYear=1996], ['out of range detail',s=>s.state.detailYear=1996],
 ['negative count',s=>s.annualSeries[0].incidents=-1], ['NaN',s=>s.annualSeries[0].incidents=NaN],
 ['unsafe integer',s=>s.summary.total=Number.MAX_SAFE_INTEGER+1], ['duplicate year',s=>s.annualSeries[1].year=1992],
 ['missing calendar row',s=>s.annualSeries.pop()], ['stale summary',s=>s.summary.endYear=1994],
 ['wrong country',s=>s.summary.countryId='B'], ['wrong scope',s=>s.summary.scope='global'],
 ['unavailable with zero',s=>s.annualSeries[1].incidents=0], ['null with complete coverage',s=>s.annualSeries[1].coverage='complete']
]) test(`reject ${name}`,()=>{const s=example();mutate(s);assert.equal(deriveModel(s).kind,'invalid');});
test('single year with zero',()=>{const s=example('B');s.state.startYear=s.state.endYear=1995;s.summary.startYear=s.summary.endYear=1995;s.summary.total=0;s.summary.coverage='complete';s.annualSeries=[s.annualSeries[3]];const m=deriveModel(s);assert.equal(m.rows.length,1);assert.match(m.detail,/0 insiden/);});
test('updated shared detail year drives row selection',()=>{const s=example();s.state.detailYear=1993;const m=deriveModel(s);assert.deepEqual(m.rows.filter(r=>r.selected).map(r=>r.year),[1993]);});
