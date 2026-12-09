import test from 'node:test';
import assert from 'node:assert/strict';
import {sortTestimonials,displayQuote,testimonialBlock,testimonialExportRows,testimonialInput,fetchTestimonialRecords,TESTIMONIAL_EXPORT_FIELDS} from '../public/sales-testimonials.js';
import {listOfferProof,validateOfferProof} from '../sales-offer-proof.mjs';
const actor={id:'seller-a',admin:false};
test('favourites first, then newest without mutation',()=>{
 const rows=[{id:'a',favorite:false,created_at:'2026-12-09'},{id:'b',favorite:true,created_at:'2026-12-01'},{id:'c',favorite:true,created_at:'2026-12-08'}];
 assert.deepEqual(sortTestimonials(rows).map(r=>r.id),['c','b','a']);assert.equal(rows[0].id,'a');
});
test('copy block preserves actual words and line breaks with quotation marks',()=>{
 assert.equal(displayQuote('"Real words."'),'“Real words.”');
 assert.equal(testimonialBlock({quote:'Real words.\nSecond line.',client_name:'Client Oy',result:'Verified result'}),'“Real words.\nSecond line.”\n— Client Oy\nVerified result');
 assert.equal(testimonialBlock({quote:'Good.',client_name:'Client Oy'}),'“Good.”\n— Client Oy');
});
test('form uses existing validation, preserves quote and optional project',()=>{
 const input=testimonialInput({client_name:' Client Oy ',quote:'  Real quote.  ',result:'',source:'review',project_id:'11111111-2222-4333-8444-555555555555',favorite:true});
 assert.equal(input.client_name,'Client Oy');assert.equal(input.quote,'  Real quote.  ');assert.equal(input.result,null);assert.equal(input.favorite,true);
 assert.deepEqual(validateOfferProof('testimonial',input,{creating:true}),input);
});
test('CSV exact fields and Helsinki creation date',()=>{
 assert.deepEqual(TESTIMONIAL_EXPORT_FIELDS,['client_name','quote','result','source','created_date']);
 assert.equal(testimonialExportRows([{created_at:'2026-12-08T22:30:00Z'}])[0].created_date,'2026-12-09');
 assert.equal(testimonialExportRows([{}])[0].created_date,'');
});
test('pagination and database ordering before pagination',async()=>{
 let n=0;const items=Array.from({length:200},(_,i)=>({id:String(i)}));
 assert.equal((await fetchTestimonialRecords(async()=>({testimonials:++n===1?items:[{id:'last'}]}),'/testimonials','testimonials')).length,201);
 const calls=[],pool={connect:async()=>({query:async(sql,params)=>{calls.push({sql,params});return {rows:[]};},release(){}})};
 await listOfferProof(pool,actor,'testimonial');assert.match(calls[2].sql,/ORDER BY favorite DESC,created_at DESC,id LIMIT/);assert.deepEqual(calls[2].params,['seller-a',false,100,0]);
});
