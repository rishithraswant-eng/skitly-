import test from 'node:test';
import assert from 'node:assert/strict';
import {findRoutes} from '../travel.mjs';
test('transit requests apply arrival buffer and preserve unknown provider fares',async()=>{
 const originalFetch=globalThis.fetch;
 const keys=['GOOGLE_ROUTES_API_KEY','GOOGLE_MAPS_BROWSER_KEY','GOOGLE_ROUTES_ENABLED'];
 const original=keys.map(k=>process.env[k]);
 const calls=[];
 try{
  process.env.GOOGLE_ROUTES_API_KEY='test-only';process.env.GOOGLE_MAPS_BROWSER_KEY='test-only';process.env.GOOGLE_ROUTES_ENABLED='true';
  globalThis.fetch=async(url,options)=>{calls.push(JSON.parse(options.body));return new Response(JSON.stringify({routes:[{duration:'3600s',distanceMeters:10000,polyline:{encodedPolyline:'_p~iF~ps|U_ulLnnqC'},legs:[]}]}),{status:200});};
  const target=new Date(Date.now()+86400000).toISOString(),returnTime=new Date(Date.now()+172800000).toISOString();
  const result=await findRoutes({origin:{lat:12,lng:79},destination:{lat:13,lng:80},arriveBy:target,returnAfter:returnTime,bufferMinutes:45});
  assert.equal(calls[0].arrivalTime,new Date(new Date(target).getTime()-45*60000).toISOString());
  assert.equal(calls[1].departureTime,returnTime);
  assert.equal(calls[1].origin.location.latLng.latitude,13);
  assert.equal(result.outbound[0].fare,null);
  assert.equal(result.outbound[0].cost_label,'Fare not available');
 }finally{globalThis.fetch=originalFetch;keys.forEach((k,i)=>{if(original[i]===undefined)delete process.env[k];else process.env[k]=original[i];});}
});
