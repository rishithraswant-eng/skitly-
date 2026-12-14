import http from 'node:http';
import fs from 'node:fs/promises';
import {fetchPages} from './tinyfish.mjs';
import {safeUrl} from './dist/domain.js';
import {publishedLocation} from './location.mjs';
import {searchTransit} from './transit.mjs';
const hits=new Map(),cache=new Map();let active=0;
const server=http.createServer(async(req,res)=>{
 const origin=req.headers.origin;
 if(origin&&!/^http:\/\/(localhost|127\.0\.0\.1):5274[3-9]$/.test(origin)){res.writeHead(403).end();return;}
 const headers={'Content-Type':'application/json','Cache-Control':'no-store',...(origin?{'Access-Control-Allow-Origin':origin,'Vary':'Origin','Access-Control-Allow-Headers':'Content-Type','Access-Control-Allow-Methods':'GET,POST,OPTIONS'}:{})};
 const send=(status,data)=>res.writeHead(status,headers).end(JSON.stringify(data));
 if(req.method==='OPTIONS'){res.writeHead(204,headers).end();return;}
 if(req.url==='/health')return send(200,{ok:true,features:['venue-refresh','city-transit']});
 try{
  if(req.method!=='POST')return send(405,{error:'POST required'});
  const now=Date.now(),key=req.socket.remoteAddress,recent=(hits.get(key)||[]).filter(t=>now-t<60000);if(recent.length>=15||active>=3)return send(429,{error:'A few searches are running. Try again shortly.'});recent.push(now);hits.set(key,recent);
  let raw='';for await(const part of req){raw+=part;if(raw.length>16000)throw new Error('Request too large');}const input=JSON.parse(raw);active++;
  try{
   if(req.url==='/transit')return send(200,await searchTransit(input));
   if(req.url==='/locations'){
    if(!Array.isArray(input.events)||input.events.length>12)throw new Error('Select up to 12 events.');
    const events=input.events.map(e=>({id:String(e.id).slice(0,200),url:safeUrl(e.url)})).filter(e=>e.url);const missing=events.filter(e=>!cache.has(e.url)||now-cache.get(e.url).time>600000);
    if(missing.length){const pages=await fetchPages(missing.map(e=>e.url));for(const page of pages.results||[]){const value=publishedLocation(page);cache.set(page.requested_url||page.url,{time:now,value});}}
    return send(200,{locations:events.map(e=>({id:e.id,...(cache.get(e.url)?.value||{venue:null,location_label:'Source could not be read; open organiser page',location_source:e.url})}))});
   }
   return send(404,{error:'Unknown enhancement endpoint'});
  }finally{active--;}
 }catch(error){send(error.status||400,{error:error.message});}
});
server.listen(0,'127.0.0.1',async()=>{const port=server.address().port;await fs.writeFile(new URL('./dist/enhancement-config.json',import.meta.url),JSON.stringify({port}));console.log('SKITLY venue/transit service: '+port);});
