import test from 'node:test';
import assert from 'node:assert/strict';
import { createStore } from '../../dashboard-2d/web/core/store.mjs';
import { sampleData } from '../core/sample-data.mjs';
import { deriveModel, fromSharedSnapshot } from '../../dashboard-2d/web/features/data-inspector/model.mjs';
import { example } from './snapshots.mjs';
// Annual series here is a test double for F5's future calendar function.
// These tests exercise the REAL shared store/query, not the real F5 view.
function setup(key='A', year=1995) {
 const store=createStore();store.setData(sampleData());
 if(key!=='global') store.dispatch({type:'SET_REGION',regionId:key==='C'?'S':'R'});
 if(['A','B','C'].includes(key)) store.dispatch({type:'SET_COUNTRY',countryId:key});
 store.dispatch({type:'SET_DETAIL_YEAR',detailYear:year});
 return store;
}
for(const [key,total,value] of [['A',44,24],['B',20,0],['C',10,3],['R',64,24],['global',74,27]])
 test(`shared store ${key}: preserves query total and annual value`,()=>{
  const store=setup(key);const snapshot=store.getSnapshot();const original=structuredClone(snapshot);
  const input=fromSharedSnapshot(snapshot,example(key).annualSeries);const m=deriveModel(input);
  assert.equal(m.kind,'ready');assert.match(m.periodText,new RegExp(`^${total} `));assert.match(m.detail,new RegExp(`${value} insiden`));assert.deepEqual(snapshot,original);
  if(key==='R'||key==='global')assert.equal(m.ranking,'');
 });
test('direct shared snapshot supports annualSeries appended by app',()=>{
 const store=setup();const m=deriveModel({...store.getSnapshot(),annualSeries:example().annualSeries});assert.equal(m.kind,'ready');assert.match(m.ranking,/#1/);
});
test('global rank scope when country selected without region',()=>{
 const store=setup('global');store.dispatch({type:'SET_COUNTRY',countryId:'B'});
 const m=deriveModel(fromSharedSnapshot(store.getSnapshot(),example('B').annualSeries));assert.match(m.ranking,/global: #2/);
 const expectedRegion = sampleData().regions.find(({ regionId }) => regionId === 'R');
 assert.equal(m.regionLabel, expectedRegion.label);
});
test('source-year complete is not claimed calendar complete',()=>{
 const store=setup();assert.equal(store.getSnapshot().countrySummaries[0].status,'complete');
 const m=deriveModel(fromSharedSnapshot(store.getSnapshot(),example().annualSeries));assert.match(m.periodText,/parsial/);assert.doesNotMatch(m.coverageText,/terkonfirmasi lengkap/);
});
test('real store rangeError blocks old answers',()=>{
 const store=setup();store.dispatch({type:'SET_PERIOD',startYear:1995,endYear:1992});
 const m=deriveModel(fromSharedSnapshot(store.getSnapshot(),example().annualSeries));assert.equal(m.kind,'invalid');assert.equal(m.detail,undefined);
});
test('missing F5 series is explicit integration blocker, never filled by F4',()=>{
 const store=setup();const m=deriveModel(fromSharedSnapshot(store.getSnapshot()));assert.equal(m.kind,'invalid');assert.match(m.message,/kalender/);
});
test('real error and retry clear data',()=>{
 const store=setup();store.setLoadError();assert.equal(deriveModel(fromSharedSnapshot(store.getSnapshot())).kind,'error');
 store.dispatch({type:'RETRY'});assert.equal(deriveModel(fromSharedSnapshot(store.getSnapshot())).kind,'loading');
});
test('tie rank from query is preserved, not recomputed',()=>{
 const store=setup('A',null);store.dispatch({type:'SET_PERIOD',startYear:1992,endYear:1994});
 const annual=example('A',null).annualSeries.slice(0,3);const m=deriveModel(fromSharedSnapshot(store.getSnapshot(),annual));assert.equal(m.kind,'ready');assert.match(m.periodText,/^20 /);assert.match(m.ranking,/#1/);
});
