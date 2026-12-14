import test from 'node:test';import assert from 'node:assert/strict';
import {publishedLocation} from '../location.mjs';
import {parseTransitPage} from '../transit.mjs';
test('venue extraction keeps markdown boundaries and ignores TBD',()=>{
 assert.equal(publishedLocation({text:'## Where\n\n### [Chitkara University, Punjab](https://maps.google.com/test)\n\n## When\nJanuary 15',url:'https://example.com/event'}).venue,'Chitkara University, Punjab');
 assert.equal(publishedLocation({text:'Location: TBD\n\nDecember 19',url:'https://example.com/event'}).venue,null);
 assert.equal(publishedLocation({text:'Online event\nRegister today',url:'https://example.com/event'}).location_label,'Online · no physical venue');
});
test('train service fares stay attached to their published class and station',()=>{
 const text='# Vellore to Chennai Trains\n12610 CHENNAI EXPRESS\nRuns on M T W T F S S\n\n07:00\n\nKPD\n\n7 km from VLR\n\n02h 30m\n\n09:30\n\nMAS\n\nSL₹180\n\n3A₹565';
 const [r]=parseTransitPage({text,url:'https://www.ixigo.com/by-train-rail/vellore-to-chennai-by-train'},'train',{from:'Vellore',to:'Chennai',date:'2026-12-16'});
 assert.equal(r.fare,180);assert.equal(r.fare_class,'SL');assert.equal(r.boarding,'KPD');assert.equal(r.nearby_station,true);assert.equal(r.date_verified,false);
});
test('bus discounts are not mistaken for ticket prices',()=>{
 const text='# Vellore to Chennai Bus\nFlash Offer: ₹50 off\n\nDemo Travels\n\nAC Sleeper (2 + 1)\n\n03:15\n\nVellore\n\n---\n\n02h.40m\n\n---\n\n05:55\n\nChennai\n\nSave ₹134\n\n₹840\n\nFrom₹706\n\n18 Seats Left';
 const [r]=parseTransitPage({text,url:'https://www.abhibus.com/test'},'bus',{from:'Vellore',to:'Chennai',date:'2026-12-16'});
 assert.equal(r.fare,706);assert.equal(r.departure,'03:15');assert.equal(r.duration_minutes,160);
 assert.deepEqual(parseTransitPage({text,url:'https://www.abhibus.com/test'},'bus',{from:'Delhi',to:'Pune',date:'2026-12-16'}),[]);
});

test('reverse direction timetable is not offered for the outbound journey',()=>{assert.deepEqual(parseTransitPage({text:'# CHENNAI BEACH - VELLORE CANTT MEMU (66017) Train Time Table\nDaily',url:'https://www.railyatri.in/time-table/66017'},'train',{from:'Vellore',to:'Chennai',date:'2026-12-16'}),[]);});
