import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const app=readFileSync(new URL('../public/app.js',import.meta.url),'utf8');
const server=readFileSync(new URL('../server.mjs',import.meta.url),'utf8');
test('calendar has a separate dashboard and all five views',()=>{assert.match(app,/data-dashboard-view="calendar"/);assert.match(app,/function mountRespondoCalendar/);for(const view of ['day','week','month','year','list'])assert.ok(app.includes("mode==='"+view+"'")||app.includes(view+":t("));});
test('calendar date range endpoint is owner scoped and bounded',()=>{assert.match(server,/app.get\('\/api\/app\/calendar-slots', auth, ownerOnly, subscribed/);assert.match(server,/WHERE tenant_id=\$1 AND ends_at > \$2 AND starts_at < \$3/);assert.match(server,/end-start > 367\*86400000/);});

test('calendar persists opening hours and manual events per workspace',()=>{
 assert.match(server,/app.put\('\/api\/app\/calendar-hours', auth, ownerOnly, subscribed/);
 assert.match(server,/app.post\('\/api\/app\/calendar-events', auth, ownerOnly, subscribed/);
 assert.match(server,/CREATE TABLE IF NOT EXISTS (?:public\.)?calendar_events/);
 assert.match(server,/manualConflict\.rowCount/);
 assert.match(server,/NOT EXISTS\(SELECT 1 FROM calendar_events manual/);
 assert.match(app,/classList\.add\('outside'\)/);
 assert.match(app,/function eventForm\(/);
 assert.match(app,/cell\.addEventListener\('click'/);
 assert.match(app,/api\('\/api\/app\/calendar-hours'/);
});


test('Google busy periods are checked before offering and confirming a booking',()=>{
 assert.match(server,/Google Calendar availability filter failed[\s\S]{0,180}status\(503\)/);
 assert.match(server,/googleCalendarHasConflict\(\s*lockedTenant,/);
 assert.match(server,/event\.transparency==='transparent'/);
 assert.match(server,/nextPageToken/);
 assert.match(server,/status:'unverified'/);
 assert.match(app,/Google · Busy/);
});
test('Google all-day events respect Finnish daylight saving time',()=>{
 const source=server.slice(server.indexOf('function googleCalendarDayStart('),server.indexOf('async function googleCalendarEvents('));
 const dayStart=new Function(source+';return googleCalendarDayStart;')();
 assert.equal(dayStart('2026-07-14','Europe/Helsinki').toISOString(),'2026-07-13T21:00:00.000Z');
 assert.equal(dayStart('2026-12-15','Europe/Helsinki').toISOString(),'2026-12-14T22:00:00.000Z');
 assert.throws(()=>dayStart('2026-12-15',''));
});
test('Google busy event pagination, all-day events and unavailable token handling',async()=>{
 const source=server.slice(server.indexOf('function googleCalendarDayStart('),server.indexOf('async function createGoogleCalendarBooking('));
 const tenant={id:'tenant-a',google_calendar_access_token:'encrypted'};
 let calls=0;
 const mockFetch=async url=>{
   calls++;
   if(!url.searchParams.has('pageToken'))return {ok:true,json:async()=>({timeZone:'Europe/Helsinki',nextPageToken:'next',items:[{id:'one',start:{dateTime:'2026-12-15T12:00:00Z'},end:{dateTime:'2026-12-15T13:00:00Z'}},{id:'free',transparency:'transparent'}]})};
   return {ok:true,json:async()=>({timeZone:'Europe/Helsinki',items:[{id:'all-day',start:{date:'2026-12-16'},end:{date:'2026-12-17'}}]})};
 };
 const run=new Function('fetch','getGoogleCalendarAccessToken',source+';return googleCalendarHasConflict;')(mockFetch,async()=> 'token');
 assert.equal(await run(tenant,'2026-12-15T12:00:00Z','2026-12-15T12:30:00Z'),true);
 assert.equal(calls,2);
 assert.equal(await run(tenant,'2026-12-16T08:00:00Z','2026-12-16T09:00:00Z'),true);
 const noToken=new Function('fetch','getGoogleCalendarAccessToken',source+';return googleCalendarHasConflict;')(mockFetch,async()=> '');
 await assert.rejects(()=>noToken(tenant,'2026-12-15T12:00:00Z','2026-12-15T12:30:00Z'),/access unavailable/);
});

test('native approval rechecks external availability inside the reservation transaction',()=>{
 const native=readFileSync(new URL('../native-calendar.mjs',import.meta.url),'utf8');
 assert.match(native,/if\(verifyExternalAvailability\s*&&\s*await verifyExternalAvailability\(client,capacity\)===false\)/);
 assert.ok(native.indexOf('await verifyExternalAvailability(client,capacity)')<native.indexOf("UPDATE booking_slots SET status='booked'"));
 assert.match(server,/decideNativeBooking\(pool,id,req\.params\.id,req\.user\.sub,req\.body\|\|\{\},async\(client,capacity\)/);
 assert.match(server,/googleCalendarHasConflict\(tenant,capacity\.startsAt,capacity\.endsAt,client\)/);
});
