import test from 'node:test';
import assert from 'node:assert/strict';
import { createStore } from '../../dashboard-2d/web/core/store.mjs';
import { buildAnnualSeries, deriveModel as deriveTrend } from '../../dashboard-2d/web/features/temporal-analysis/model.mjs';
import { fromSharedSnapshot, deriveModel as deriveInspector } from '../../dashboard-2d/web/features/data-inspector/model.mjs';
import { sampleData } from '../core/sample-data.mjs';

function countryStore(id='A', detailYear=1995) {
 const store=createStore();store.setData(sampleData());
 store.dispatch({type:'SET_COUNTRY',countryId:id});
 store.dispatch({type:'SET_DETAIL_YEAR',detailYear});return store;
}
function buildForCountry(store) {
 const s=store.getSnapshot();
 // For a single country the validated query has one row per year.
 // Regional/global annual aggregation is still the shared query/app owner's job.
 return buildAnnualSeries({startYear:s.state.startYear,endYear:s.state.endYear,
  annualTotals:s.activeRows.map(({year,incidents})=>({year,incidents}))});
}
for(const [country,year,value] of [['A',1995,24],['B',1995,0],['C',1992,null],['A',1993,null]])
 test(`real F5 series ${country}/${year} agrees with F4`,()=>{
  const store=countryStore(country,year), snapshot=store.getSnapshot(), annual=buildForCountry(store);
  const original=structuredClone(annual);
  const inspector=deriveInspector(fromSharedSnapshot(snapshot,annual));
  const trend=deriveTrend({annualSeries:annual,detailYear:snapshot.state.detailYear});
  assert.equal(inspector.kind,'ready');
  assert.equal(inspector.rows.find(r=>r.selected).incidents,value);
  assert.equal(trend.detail.incidents,value);assert.deepEqual(annual,original);
 });
test('shared year changes update F4 selection and F5 detail without changing period',()=>{
 const store=countryStore(),annual=buildForCountry(store);
 for(const year of [1994,1993,1995,null]){
  store.dispatch({type:'SET_DETAIL_YEAR',detailYear:year});const s=store.getSnapshot();
  const f4=deriveInspector({...s,annualSeries:annual}),f5=deriveTrend({annualSeries:annual,detailYear:year});
  assert.equal(f4.kind,'ready');assert.equal(f4.detailYear,year);
  assert.equal(f5.detail?.year??null,year);assert.equal(s.state.startYear,1992);assert.equal(s.state.endYear,1995);
 }
});
test('no-observations wrapper preserves years and missing status',()=>{
 const store=countryStore('A',1993);store.dispatch({type:'SET_PERIOD',startYear:1993,endYear:1993});
 const annual=buildForCountry(store);assert.equal(annual.status,'no-observations');
 const m=deriveInspector(fromSharedSnapshot(store.getSnapshot(),annual));assert.equal(m.kind,'ready');assert.match(m.detail,/Tidak tersedia/);assert.equal(m.rows.length,1);
});
test('invalid F5 wrapper blocks numerical answers',()=>{
 const store=countryStore();for(const annual of [{status:'invalid-input',series:[]},{status:'ready',series:[]},{status:'no-observations',series:[{year:1995,incidents:24}]}]){
  const m=deriveInspector(fromSharedSnapshot(store.getSnapshot(),annual));assert.equal(m.kind,'invalid');assert.equal(m.detail,undefined);
 }
});
test('aggregate series never claims country-level completeness without evidence',()=>{
 const store=createStore();store.setData(sampleData());
 // Synthetic already-aggregated yearly totals supplied to real F5 function.
 const annual=buildAnnualSeries({startYear:1992,endYear:1995,annualTotals:[{year:1992,incidents:23},{year:1994,incidents:24},{year:1995,incidents:27}]});
 const m=deriveInspector(fromSharedSnapshot(store.getSnapshot(),annual));assert.equal(m.kind,'ready');
 assert.equal(m.rows[0].coverage,'partial');assert.match(m.rows[0].reason,/belum terkonfirmasi/);assert.equal(m.rows[1].incidents,null);
});
test('reset clears detail and region change clears incompatible country',()=>{
 const store=countryStore();store.dispatch({type:'SET_REGION',regionId:'S'});
 const s=store.getSnapshot();assert.equal(s.state.countryId,null);
 const annual=buildAnnualSeries({startYear:1992,endYear:1995,annualTotals:[{year:1994,incidents:7},{year:1995,incidents:3}]});
 const m=deriveInspector(fromSharedSnapshot(s,annual));assert.equal(m.kind,'ready');assert.equal(m.ranking,'');
 const expectedRegion = sampleData().regions.find(({ regionId }) => regionId === 'S');
 assert.equal(m.label, expectedRegion.label);
 store.dispatch({type:'RESET'});assert.equal(store.getSnapshot().state.detailYear,null);
});
