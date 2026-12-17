import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {nameKey,salesCheckoutMetadata} from '../sales-crm.mjs';
const html=readFileSync(new URL('../public/sales.html',import.meta.url),'utf8');
const source=readFileSync(new URL('../sales-crm.mjs',import.meta.url),'utf8');
test('company registry has four columns and three actual call outcomes',()=>{
 const table=html.split('<section id="companies"')[1].split('</section>')[0];
 assert.deepEqual([...table.matchAll(/<th>(.*?)<\/th>/g)].map(m=>m[1]),['Yrityksen nimi','Kontaktoija','Päivämäärä','Puhelun lopputulos']);
 const form=html.split('<form id="companyForm"')[1].split('</form>')[0];
 assert.doesNotMatch(form,/name="business_id"|name="website"|name="city"/);
 assert.deepEqual([...form.matchAll(/<option value="(monthly|yearly|lost)">/g)].map(m=>m[1]),['monthly','yearly','lost']);
 assert.equal(nameKey('  ELIXIA   Turku '),'elixia turku');
 assert.match(source,/pg_advisory_xact_lock\(hashtext\('sales-name:'/);
 assert.match(source,/ALTER COLUMN business_id DROP NOT NULL/);
});
test('checkout binds real Finnish business ID to matching name without changing commission payment requirements',async()=>{
 const original=process.env.SALES_CRM_ENABLED;process.env.SALES_CRM_ENABLED='1';
 try{
 const calls=[];const client={async query(sql,args){calls.push({sql,args});return calls.length===1?{rowCount:1,rows:[]}:{rowCount:1,rows:[{id:'company',seller_id:'seller'}]};}};
 const req={headers:{cookie:'respondo_sales_ref='+'a'.repeat(64)},body:{companyName:'  Example Oy '}};
 const metadata=await salesCheckoutMetadata(req,client,'1234567-1','respondo_monthly',false);
 assert.deepEqual(metadata,{sales_company_id:'company',sales_seller_id:'seller'});
 assert.equal(calls[1].args[2],'example oy');assert.match(calls[1].sql,/c.business_id IS NULL AND c.company_name_key=\$3/);
 assert.match(calls[1].sql,/NOT EXISTS \(SELECT 1 FROM respondo_crm.companies x WHERE x.business_id=\$2/);
 assert.deepEqual(await salesCheckoutMetadata(req,client,'1234567-1','respondo_monthly',true),{});
 assert.equal(calls.length,2);
 }finally{if(original===undefined)delete process.env.SALES_CRM_ENABLED;else process.env.SALES_CRM_ENABLED=original;}
});
