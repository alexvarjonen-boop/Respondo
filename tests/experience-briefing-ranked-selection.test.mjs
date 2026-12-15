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
 assert.doesNotMatch(demo,/estimateDemoRoi\(controls\.cases\.value/);
 assert.doesNotMatch(demo,/Estimate your potential time savings|function roiCard\(/);
 assert.match(demo,/\/tilaus\?plan=/);
});

test('public health is verified on request and does not claim successful payments or AI quality',()=>{
 const demo=readFileSync(new URL('../public/cinematic-demo.js',import.meta.url),'utf8');
 assert.match(demo,/fetch\('\/api\/health',\{cache:'no-store',credentials:'omit',signal:ctrl\.signal\}/);
 assert.match(demo,/response\.ok&&data\.ok===true/);
 assert.match(demo,/This check does not measure answer quality or payment transactions/);
 assert.match(demo,/Status could not be verified/);
});
test('briefing exposes real workspace refresh and self-test without automatically enabling refresh',()=>{
 const app=readFileSync(new URL('../public/app.js',import.meta.url),'utf8');
 const briefing=app.slice(app.indexOf('RESPONDO BRIEFING'),app.indexOf('id="welcomeCard"'));
 assert.match(briefing,/t\.auto_refresh_enabled/);
 assert.match(briefing,/t\.last_refreshed_at/);
 assert.match(briefing,/latestSelfTest\.score/);
 assert.match(briefing,/No chatbot self-test recorded yet/);
 assert.doesNotMatch(briefing,/method:'POST'/);
});
test('sales call preparation uses text nodes and opens a first-party demo with no customer credentials',()=>{
 const sales=readFileSync(new URL('../public/sales-find-leads.js',import.meta.url),'utf8');
 assert.match(sales,/Call preparation/);
 assert.match(sales,/Do not promise savings, bookings or integrations that have not been verified/);
 assert.match(sales,/new URL\('\/\?demo=1&takeover=1&lang=en',location\.origin\)/);
 assert.match(sales,/!u\.username&&!u\.password/);
 assert.match(sales,/link\.searchParams\.set\('website',u\.origin\)/);
});
