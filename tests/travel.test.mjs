import test from 'node:test';
import assert from 'node:assert/strict';
import {zonedDateTimeToISO,rankTravelOptions,knownTripCost,decodePolyline} from '../dist/travel-domain.js';

test('arrival dates use the chosen timezone rather than the browser timezone',()=>{
 assert.equal(zonedDateTimeToISO('2026-12-16T09:00','Asia/Kolkata'),'2026-12-16T03:30:00.000Z');
 assert.equal(zonedDateTimeToISO('2026-07-01T09:00','America/New_York'),'2026-07-01T13:00:00.000Z');
 assert.throws(()=>zonedDateTimeToISO('2026-03-08T02:30','America/New_York'),/not valid/);
 assert.throws(()=>zonedDateTimeToISO('2026-02-30T09:00'),/not valid/);
});
test('unknown fares are never presented as a cheapest fare',()=>{
 const results=rankTravelOptions([{id:'unknown',fare:null,duration_seconds:50},{id:'bus',fare:100,currency:'INR',duration_seconds:90}]);
 assert.equal(results.find(r=>r.id==='unknown').cost_label,'Fare not available');
 assert.equal(results.find(r=>r.id==='bus').cost_label,'Only returned option with a known fare');
});
test('fare comparisons require matching currencies',()=>{
 const mixed=rankTravelOptions([{fare:2,currency:'USD',duration_seconds:60},{fare:100,currency:'INR',duration_seconds:70}]);
 assert.ok(mixed.every(r=>!r.cost_label.includes('Lowest')));
 const same=rankTravelOptions([{fare:120,currency:'INR',duration_seconds:60},{fare:100,currency:'INR',duration_seconds:70}]);
 assert.equal(same[0].fare,100);
 assert.match(same[0].cost_label,/Lowest known/);
});
test('cost totals preserve unknown return and lodging costs and multiply group size',()=>{
 const total=knownTripCost({outbound:150,registration:0,accommodation:null,lastMile:20,returnRequired:true,returnFare:null,partySize:3});
 assert.equal(total.known_party_total,510);
 assert.deepEqual(total.unknown,['accommodation','returnFare']);
 assert.equal(total.complete,false);
});
test('provider polylines decode to map longitude latitude coordinates',()=>{
 assert.deepEqual(decodePolyline('_p~iF~ps|U_ulLnnqC_mqNvxq`@'),[[-120.2,38.5],[-120.95,40.7],[-126.453,43.252]]);
 assert.throws(()=>decodePolyline('_'),/Invalid route/);
});
