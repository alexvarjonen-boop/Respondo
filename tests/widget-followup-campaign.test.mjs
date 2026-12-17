import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {validateWidgetCampaign,saveWidgetCampaign,publicWidgetCampaign} from '../widget-followup-campaign.mjs';
const tenant='11111111-1111-4111-8111-111111111111',campaign='22222222-2222-4222-8222-222222222222';
const messages={fi:'Katso tarjous',sv:'Se erbjudandet',en:'See the offer'};
test('campaign needs explicit owner confirmation and three bounded messages',()=>{
 assert.throws(()=>validateWidgetCampaign({enabled:true,messages}),/confirmation/);
 assert.throws(()=>validateWidgetCampaign({confirm:true,enabled:true,messages:{fi:'Only Finnish'}}),/all three/);
 assert.throws(()=>validateWidgetCampaign({confirm:true,enabled:true,messages:{...messages,en:'x'.repeat(281)}}),/280/);
 assert.deepEqual(validateWidgetCampaign({confirm:true,enabled:true,messages}),{enabled:true,messages});
});
test('only active, tenant-scoped campaign content is public; no recipient data',async()=>{
 const calls=[];const db={query:async(sql,params)=>{calls.push({sql,params});return {rows:[{campaign_id:campaign,messages,ends_at:'2027-01-01'}]}}};
 const result=await publicWidgetCampaign(db,tenant);
 assert.deepEqual(result,{id:campaign,messages,endsAt:'2027-01-01'});
 assert.match(calls[0].sql,/tenant_id=\$1 AND enabled=TRUE AND ends_at>NOW/);
 assert.deepEqual(calls[0].params,[tenant]);
 await saveWidgetCampaign(db,tenant,{confirm:true,enabled:true,messages});
 assert.match(calls[1].sql,/INTERVAL '30 days'/);
 assert.match(calls[1].sql,/IS DISTINCT FROM/);
});
test('widget offer is separate from chat answers and opt-in storage is revocable',()=>{
 const js=readFileSync(new URL('../public/widget.js',import.meta.url),'utf8');
 assert.match(js,/campaignConsentKey='respondo-promo-consent-v1:'/);
 assert.match(js,/localStorage\.removeItem\(campaignConsentKey\)/);
 assert.match(js,/Date\.now\(\)-consent\.at>=86400000/);
 assert.match(js,/consent\.lastId!==widgetCampaign\.id/);
 assert.match(js,/body\.textContent=message/);
 assert.match(js,/Offer from the business/);
});
