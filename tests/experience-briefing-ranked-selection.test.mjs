import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { estimateDemoRoi } from '../public/cinematic-demo.js';
import { rankSalesLeads } from '../public/sales-find-leads.js';

test('editable ROI estimate uses customer assumptions and normal plan prices',()=>{
 const result=estimateDemoRoi(240,5,30,50);
 assert.deepEqual(result,{hours:10,value:300,monthlyNet:50,annualEquivalentNet:100});
 assert.deepEqual(estimateDemoRoi(-1,5,30,50),{hours:0,value:0,monthlyNet:-250,annualEquivalentNet:-200});
 assert.equal(estimateDemoRoi(60,60,30,200).hours,60);
 assert.equal(estimateDemoRoi('invalid',5,30,100).value,0);
});
test('lead selection ranking accepts only evidence scores between 0 and 100 and keeps source order on ties',()=>{
 const leads=[{business_id:'unknown'},{business_id:'a',lead_score:80},{business_id:'b',lead_score:90},{business_id:'c',lead_score:90},{business_id:'invalid',lead_score:101},{business_id:'d',lead_score:0}];
 assert.deepEqual(rankSalesLeads(leads).map(x=>x.business_id),['b','c','a','d','unknown','invalid']);
 assert.equal(leads[0].business_id,'unknown');
});
test('new views preserve current dashboard permissions, sales import and demo checkout',()=>{
 const read=p=>readFileSync(new URL('../public/'+p,import.meta.url),'utf8');
 const app=read('app.js'),sales=read('sales-find-leads.js'),demo=read('cinematic-demo.js');
 assert.match(app,/RESPONDO BRIEFING/);
 assert.match(app,/Number\(s\.last7\|\|0\)/);
 assert.match(app,/Number\(s\.leads7\|\|0\)/);
 assert.match(app,/data-dashboard-open="answers"/);
 assert.match(sales,/Select top 5/);
 assert.match(sales,/\/scrape-leads\/import/);
 assert.match(demo,/estimateDemoRoi\(controls\.cases\.value/);
 assert.match(demo,/not a measured result or a savings guarantee/);
 assert.match(demo,/\/tilaus\?plan=/);
});
