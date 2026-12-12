import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const app=readFileSync(new URL('../public/app.js',import.meta.url),'utf8');
const server=readFileSync(new URL('../server.mjs',import.meta.url),'utf8');
test('calendar has a separate dashboard and all five views',()=>{assert.match(app,/data-dashboard-view="calendar"/);assert.match(app,/function mountRespondoCalendar/);for(const view of ['day','week','month','year','list'])assert.ok(app.includes("mode==='"+view+"'")||app.includes(view+":t("));});
test('calendar date range endpoint is owner scoped and bounded',()=>{assert.match(server,/app.get\('\/api\/app\/calendar-slots', auth, ownerOnly, subscribed/);assert.match(server,/WHERE tenant_id=\$1 AND starts_at >= \$2 AND starts_at < \$3/);assert.match(server,/end-start > 367\*86400000/);});
