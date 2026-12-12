import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const app = readFileSync(new URL('../public/app.js', import.meta.url), 'utf8');
const server = readFileSync(new URL('../server.mjs', import.meta.url), 'utf8');
const calendar = app.slice(app.indexOf('function mountRespondoCalendar()'),app.indexOf('    mountRespondoCalendar();'));

test('calendar uses direct event start and end times instead of duration presets',()=>{
  assert.match(calendar,/start\.type=end\.type='time'/);
  assert.match(calendar,/start\.required=end\.required=true/);
  assert.match(calendar,/start\.value>=end\.value/);
  assert.match(calendar,/new Date\(date\+'T'\+start\.value\)/);
  assert.match(calendar,/new Date\(date\+'T'\+end\.value\)/);
  assert.match(calendar,/JSON\.stringify\(\{title,start:from\.toISOString\(\),end:to\.toISOString\(\)\}\)/);
});
test('calendar event entry is localized and available on any selected date',()=>{
  assert.match(calendar,/t\('Alkaa','Börjar','Starts'\)/);
  assert.match(calendar,/t\('Päättyy','Slutar','Ends'\)/);
  assert.match(calendar,/function createFor\(d\)/);
  assert.match(calendar,/cell\.addEventListener\('click'/);
});
test('manual events use the authenticated server endpoint with validated start and end times',()=>{
  assert.match(server,/app\.post\('\/api\/app\/calendar-events', auth, ownerOnly, subscribed/);
  assert.match(server,/end<=start/);
});
