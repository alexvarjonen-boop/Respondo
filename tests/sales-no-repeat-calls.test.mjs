import test from 'node:test';
import assert from 'node:assert/strict';
import express from 'express';
import {readFileSync} from 'node:fs';
import {mountSales} from '../sales-crm.mjs';
test('every existing company state blocks duplicate reservations and claim, even expired',async()=>{
 const original=process.env.SALES_CRM_ENABLED;process.env.SALES_CRM_ENABLED='1';
 const states=['reserved','no_answer','no_sale','callback','trial','sale','do_not_call'];
 const records=new Map(states.map(status=>[status+' oy',{id:status,status,reserved_until:'2020-01-01'}]));
 const exclusions=new Set();
 let inserts=0,claims=0;
 const query=async(sql,args=[])=>{
  if(['BEGIN','COMMIT','ROLLBACK'].includes(sql)||sql.includes('pg_advisory_xact_lock'))return {rows:[],rowCount:0};
  if(sql.includes('FROM respondo_crm.sessions x'))return {rowCount:1,rows:[{id:'seller',role:'user',name:'Seller',email:'seller@example.com'}]};
  if(sql.includes('SELECT 1 FROM respondo_crm.contact_exclusions')){const r=records.get(args[2]);const blocked=args[0].some(k=>exclusions.has(k));return {rowCount:r||blocked?1:0,rows:r?[r]:blocked?[{}]:[]};}
  if(sql.includes('INSERT INTO respondo_crm.contact_exclusions')){for(const key of args[0])exclusions.add(key);return {rowCount:1,rows:[]};}
  if(sql.includes('INSERT INTO respondo_crm.companies')){assert.match(sql,/VALUES\(\$1,\$2,\$3,\$4,\$5,NULL,/);inserts++;records.set(args[2],{id:args[0],status:args[4]});return {rowCount:1,rows:[{id:args[0]}]};}
  if(sql.includes('INSERT INTO respondo_crm.history'))return {rowCount:1,rows:[]};
  if(sql.includes('UPDATE respondo_crm.companies SET seller_id=')){claims++;throw Error('Claim must not update a company');}
  throw Error('Unexpected query');
 };
 const pool={query,connect:async()=>({query,release(){}})};
 const app=express();app.use(express.json());
 mountSales(app,{pool,stripe:null,base:'https://respondoai.fi',ownerAuth:(req,res,next)=>res.sendStatus(401),ownerOnly:(req,res,next)=>next()});
 const server=await new Promise(resolve=>{const s=app.listen(0,'127.0.0.1',()=>resolve(s));});
 const url='http://127.0.0.1:'+server.address().port+'/api/sales-crm';
 const post=(path,body)=>fetch(url+path,{method:'POST',headers:{origin:'https://respondoai.fi','content-type':'application/json',cookie:'respondo_sales_session=seller'},body:JSON.stringify(body)});
 try{
  for(const status of states){
   assert.equal((await post('/companies',{name:status.toUpperCase()+'   OY',outcome:''})).status,409,status);
   assert.equal((await post('/companies/'+status+'/claim',{})).status,409,status);
  }
  assert.equal((await post('/companies',{name:'New Oy',outcome:''})).status,201);
  assert.equal((await post('/companies',{name:'New Oy',outcome:''})).status,409);
  records.delete('new oy');
  assert.equal((await post('/companies',{name:'New AB',outcome:''})).status,409,'permanent normalized exclusion survives deletion');
  assert.equal(inserts,1);assert.equal(claims,0);
 }finally{await new Promise(resolve=>server.close(resolve));if(original===undefined)delete process.env.SALES_CRM_ENABLED;else process.env.SALES_CRM_ENABLED=original;}
});
test('registry and training forbid repeat calls and remove reclaim UI',()=>{
 const html=readFileSync(new URL('../public/sales.html',import.meta.url),'utf8');
 const js=readFileSync(new URL('../public/sales.js',import.meta.url),'utf8');
 assert.match(html,/siihen ei soiteta enää koskaan/);
 assert.doesNotMatch(html,/Varaus on voimassa 30 minuuttia/);
 assert.doesNotMatch(js,/\/claim/);
 assert.match(js,/Ei uutta soittoa/);
});

test('spoken demo URL links to the Finnish demo form',()=>{
 const html=readFileSync(new URL('../public/sales.html',import.meta.url),'utf8');
 const server=readFileSync(new URL('../server.mjs',import.meta.url),'utf8');
 assert.ok(html.includes('href="https://respondoai.fi/demo"'));
 assert.match(server,/app\.get\('\/demo',/);
 assert.ok(server.includes('return res.redirect(302,publicDemoDestination(req.query.lang))'));
});

test('registry filter has four explicit outcomes and a clear filter option',()=>{
 const html=readFileSync(new URL('../public/sales.html',import.meta.url),'utf8');
 const js=readFileSync(new URL('../public/sales.js',import.meta.url),'utf8');
 const server=readFileSync(new URL('../sales-crm.mjs',import.meta.url),'utf8');
 const growth=readFileSync(new URL('../public/sales-growth.js',import.meta.url),'utf8');
 assert.ok(js.includes("const outcomes={monthly:'Kuukausitilaus',yearly:'Vuositilaus',lost:'Ei kauppaa',demo:'Demo'}"));
 assert.ok(js.includes("fillSelect($('filter'),[['','Lopputulos'],...Object.entries(outcomes)])"));
 assert.ok(js.includes("$('filter').options[0].hidden=true;$('filter').options[0].disabled=true;"));
 assert.ok(js.includes("$('filter').value='';return Promise.all([loadCompanies(),loadSummary()])"));
 assert.equal((html.match(/<option value="demo">Demo<\/option>/g)||[]).length,3);
 assert.ok(server.includes("new Set(['monthly','yearly','lost','demo'])"));
 assert.ok(server.includes("CHECK(call_outcome IN ('monthly','yearly','lost','demo'))"));
 assert.ok(server.includes('c.call_outcome=$2'));
 assert.ok(growth.includes("['Demo',{outcome:'demo'}]"));
});
