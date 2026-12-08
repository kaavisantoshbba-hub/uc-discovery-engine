import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {LABELS} from './backend/labels.mjs';
const s=fs.readFileSync(new URL('./workbench.js',import.meta.url),'utf8');
const scope=s.slice(s.indexOf('function normaliseScopes'),s.indexOf('function isoDay'));
const di=s.indexOf('function isoDay'),date=s.slice(di,s.indexOf('\n',di));
const ctx=vm.createContext({LABELS});vm.runInContext(scope+date,ctx);
assert.equal(vm.runInContext(`normaliseScopes(['Price','Refund, redo or warranty'])`,ctx),vm.runInContext(`normaliseScopes('Refund, redo or warranty, Price')`,ctx));
assert.equal(vm.runInContext(`normaliseScopes('Customer support, Service problem')`,ctx),vm.runInContext(`normaliseScopes(['Service problem','Customer support'])`,ctx));
assert.equal(vm.runInContext(`isoDay('2026-02-30')`,ctx),null);
assert.equal(vm.runInContext(`isoDay('2026-04-22 18:07')`,ctx),'2026-04-22');
assert.equal(vm.runInContext(`isoDay('03/04/2026')`,ctx),null);
assert.equal(vm.runInContext(`isoDay('2024-02-29')`,ctx),'2024-02-29');
const audit=JSON.parse(fs.readFileSync(new URL('./audit.json',import.meta.url)));assert.equal(audit.expected_blank_evidence_ids.length,32);assert.equal(audit.unexpected_blank_evidence_ids.length,0);
console.log('PASS: comma-containing Scope normalization, date validity, ambiguous date exclusion, rubric-aware blank evidence audit.');
const flows=fs.readFileSync(new URL('./flows.js',import.meta.url),'utf8');
const verify=flows.slice(flows.indexOf('function verifyReport'),flows.indexOf('runAI=async'));
const reportContext=vm.createContext({getEvidence:id=>id==='1'?{text:'Exact source quote'}:null});vm.runInContext(verify,reportContext);
const report={findings:[{title:'Test',interpretation:'Synthetic test only',supportingIds:['1'],contradictingIds:[]}],retrievedIds:['1'],citations:[{id:'1',quote:'Exact source quote'}],limitations:[],followUpQuestions:[]};
reportContext.report=report;assert.doesNotThrow(()=>vm.runInContext('verifyReport(report)',reportContext));
for(const change of [r=>r.citations=[],r=>r.citations[0].quote='Changed quote',r=>r.findings[0].supportingIds=[],r=>r.retrievedIds=['unknown']]){reportContext.report=structuredClone(report);change(reportContext.report);assert.throws(()=>vm.runInContext('verifyReport(report)',reportContext));}
console.log('PASS: saved-report citations, exact quotations, missing evidence and unknown-ID rejection.');

// Step 3: ranking is made by code; closeness rules, bands, and a synthetic scoring check.
const pj=fs.readFileSync(new URL('./problems.js',import.meta.url),'utf8');
const pctx=vm.createContext({records:[],normaliseScopes:v=>String(v).split(',').map(x=>x.trim()).sort().join('|'),qualified:()=>[],hypothesisText:{H1:'x'}});
vm.runInContext(pj.slice(0,pj.indexOf('const SURVEY_H')),pctx);
const mk=(id,scope,sat,beh,src)=>({'Record ID':String(id),Relevance:'Relevant',Scope:scope,Satisfaction:sat,'Behavior Tag':beh,Source:src,'Review Text':'t'+id});
pctx.records=[1,2,3].map(i=>mk(i,'Price','Negative','Stopped using the app','A')).concat([4,5,6].map(i=>mk(i,'Customer support','Mixed','Rebooked','B')),[7,8,9].map(i=>mk(i,'Price','Positive','Rebooked','A')),[10,11].map(i=>mk(i,'Refund, redo or warranty','Negative','Intends not to rebook','A')));
const res=vm.runInContext('complaintRows()',pctx);
assert.equal(res.total,8);assert.equal(res.L.length,2,'positive reviews and groups under 3 records are excluded');
const price=res.L.find(o=>o.name==='Price'),sup=res.L.find(o=>o.name==='Customer support');
assert.equal(price.n,3);assert.equal(price.sev,1);assert.equal(price.close,1);assert.equal(sup.sev,2/3);assert.equal(sup.close,0);
assert.equal(res.L[0].name,'Price');assert.equal(res.L[0].band,'High');assert(Math.abs(price.score-100*(.3+.3+.25+.15*1/2))<1e-9);
assert.equal(vm.runInContext("closeLevel({'Behavior Tag':'Compared options'})",pctx),1);assert.equal(vm.runInContext("closeLevel({'Behavior Tag':'Rebooked'})",pctx),0);
console.log('PASS: Top Problems scoring made by code: positive reviews excluded, 3-record minimum, severity, closeness, spread, bands.');
