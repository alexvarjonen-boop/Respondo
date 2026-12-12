import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const app=readFileSync(new URL('../public/app.js',import.meta.url),'utf8');
const server=readFileSync(new URL('../server.mjs',import.meta.url),'utf8');
test('calendar has a separate dashboard and all five views',()=>{assert.match(app,/data-dashboard-view="calendar"/);assert.match(app,/function mountRespondoCalendar/);for(const view of ['day','week','month','year','list'])assert.ok(app.includes("mode==='"+view+"'")||app.includes(view+":t("));});
test('calendar date range endpoint is owner scoped and bounded',()=>{assert.match(server,/app.get\('\/api\/app\/calendar-slots', auth, ownerOnly, subscribed/);assert.match(server,/WHERE tenant_id=\$1 AND starts_at >= \$2 AND starts_at < \$3/);assert.match(server,/end-start > 367\*86400000/);});

test('calendar persists opening hours and manual events per workspace',()=>{
 assert.match(server,/app.put\('\/api\/app\/calendar-hours', auth, ownerOnly, subscribed/);
 assert.match(server,/app.post\('\/api\/app\/calendar-events', auth, ownerOnly, subscribed/);
 assert.match(server,/CREATE TABLE IF NOT EXISTS calendar_events/);
 assert.match(server,/manualConflict\.rowCount/);
 assert.match(server,/NOT EXISTS \(SELECT 1 FROM calendar_events ce/);
 assert.match(app,/classList\.add\('outside'\)/);
 assert.match(app,/function eventForm\(/);
 assert.match(app,/cell\.addEventListener\('click'/);
 assert.match(app,/api\('\/api\/app\/calendar-hours'/);
});
