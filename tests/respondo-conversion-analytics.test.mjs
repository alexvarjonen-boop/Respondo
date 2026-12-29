import test from 'node:test';
import assert from 'node:assert/strict';
import {summarizeConversionData,conversionOverview} from '../respondo-conversion-analytics.mjs';

const TENANT='e6139f85-2222-4e56-b12f-d106c88cc172';

test('CRM wins are company-marked status, never inferred payment or revenue',()=>{
  const summary=summarizeConversionData(
    [{channel:'website',engaged:20,converted:5,commercial_converted:3}],
    [{channel:'website',request_type:'booking',submitted:7,confirmed_bookings:2,paid_quotes:0},
     {channel:'instagram',request_type:'quote',submitted:4,confirmed_bookings:0,paid_quotes:1}],
    [{total:9}],
    [{stage:'won',total:3},{stage:'lost',total:2},{stage:'qualified',total:4}]
  );
  assert.equal(summary.engagedVisitors,20);
  assert.equal(summary.actionRatePercent,25);
  assert.equal(summary.commercialSubmittingVisitors,3);
  assert.equal(summary.commercialRatePercent,15);
  assert.equal(summary.submittedRequests,11);
  assert.equal(summary.confirmedBookings,2);
  assert.equal(summary.bookingRequests,7);
  assert.equal(summary.bookingConfirmationRatePercent,29);
  assert.equal(summary.verifiedPayments,0);
  assert.equal(summary.reportedPaidQuotes,1);
  assert.equal(summary.paymentsLedgerVerified,false);
  assert.equal(summary.crmWonContacts,3);
  assert.equal(summary.crmStages.qualified,4);
  assert.equal(summary.salesConversionVerified,false);
  assert.equal(summary.revenueAttributed,false);
  assert.deepEqual(summary.byChannel.map(row=>[row.channel,row.submittedRequests,row.quoteRequests,row.bookingRequests,row.confirmedBookings]),[
    ['website',7,0,7,2],['instagram',4,4,0,0]
  ]);
  assert.equal(summary.byChannel[1].actionRatePercent,null);
});

test('confirmation counts require explicit approval or an actually booked slot',async()=>{
  const seen=[];
  const db={query:async(sql,params)=>{
    seen.push({sql,params});
    if(sql.includes('WITH engaged AS'))return {rows:[{channel:'website',engaged:3,converted:1,commercial_converted:1}]};
    if(sql.includes('FROM action_requests a'))return {rows:[{channel:'email',request_type:'booking',submitted:2,confirmed_bookings:1,paid_quotes:0}]};
    if(sql.includes('FROM respondo_native_contacts'))return {rows:[{stage:'won',total:1}]};
    return {rows:[{total:2}]};
  }};
  const report=await conversionOverview(db,TENANT,7);
  assert.equal(report.days,7);
  assert.equal(report.summary.confirmedBookings,1);
  assert.equal(report.summary.byChannel.find(row=>row.channel==='email').confirmedBookings,1);
  assert.equal(report.summary.crmWonContacts,1);
  assert.equal(seen.length,4);
  assert.equal(report.summary.commercialSubmittingVisitors,1);
  const visitorQuery=seen.find(x=>x.sql.includes('WITH engaged AS')).sql;
  assert.match(visitorQuery,/last_commercial_at>=e.first_message_at/);
  assert.match(visitorQuery,/request_type IN \('quote','booking','callback'\)/);
  assert.ok(seen.every(x=>x.params[0]===TENANT&&x.params[1]===7));
  const bookingQuery=seen.find(x=>x.sql.includes('FROM action_requests a')).sql;
  assert.match(bookingQuery,/NOT IN \('cancelled','rejected'\)/);
  assert.match(bookingQuery,/respondo_native_calendar_events/);
  assert.match(bookingQuery,/a\.source_channel/);
  assert.match(bookingQuery,/GROUP BY 1,a\.request_type/);
  assert.match(bookingQuery,/status='confirmed'/);
  assert.match(bookingQuery,/booking_slots s/);
  assert.match(bookingQuery,/s\.status='booked'/);
  assert.doesNotMatch(bookingQuery,/payload\s*\?\s*'booking'/);
  assert.match(seen.find(x=>x.sql.includes('FROM respondo_native_contacts')).sql,/updated_at/);
});

test('untrusted CRM status or invalid counts cannot inflate metrics',()=>{
  const s=summarizeConversionData([],[],[],[
    {stage:'won',total:-5},{stage:'won',total:'not a number'},
    {stage:'won; DROP TABLE',total:500},{stage:'new',total:2}
  ]);
  assert.equal(s.crmWonContacts,0);
  assert.equal(s.crmStages.new,2);
  assert.equal(s.crmStages['won; DROP TABLE'],undefined);
  assert.equal(s.bookingConfirmationRatePercent,null);
});

test('commercial conversions cannot exceed submitted visitor count',()=>{
 const report=summarizeConversionData([{channel:'website',engaged:4,converted:2,commercial_converted:5}]);
 assert.equal(report.commercialSubmittingVisitors,2);
 assert.equal(report.commercialRatePercent,50);
});

 test('invalid request types and excess counts do not inflate conversions',()=>{
 const s=summarizeConversionData([], [
 {request_type:'booking',submitted:2,confirmed_bookings:9,paid_quotes:5},
 {request_type:'quote',submitted:3,confirmed_bookings:10,paid_quotes:7},
 {request_type:'unknown',submitted:50,confirmed_bookings:50,paid_quotes:50}
 ]);
 assert.equal(s.submittedRequests,5);
 assert.equal(s.confirmedBookings,2);
 assert.equal(s.reportedPaidQuotes,3);
 assert.equal(s.byChannel[0].confirmedBookings,2);
});
