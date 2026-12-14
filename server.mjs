import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {randomUUID} from 'node:crypto';
import {z} from 'zod';
import {configured,runScan,reverify,stopRemote} from './tinyfish.mjs';
import {SOURCE_DEFS,rankEvent} from './dist/domain.js';
import {cloudConfig,authenticate,scheduleReminder} from './cloud.mjs';
import {travelConfig,geocode,findRoutes,limitTravel} from './travel.mjs';
import {enrichEvent} from './enrichment.mjs';
const root=fileURLToPath(new URL('./dist',import.meta.url)),port=Number(process.env.SKITLY_PORT||52747),jobs=new Map(),activeJobs=new Map(),scanTimes=new Map();
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp','.svg':'image/svg+xml','.woff2':'font/woff2','.json':'application/json; charset=utf-8'};
const schema=z.object({institution:z.string().trim().min(2).max(100),year:z.coerce.number().int().min(1).max(6),teamSize:z.coerce.number().int().min(1).max(20),interests:z.array(z.string().max(60)).min(1).max(8),days:z.coerce.number().int().min(1).max(365).default(60),mode:z.enum(['any','online','onsite','hybrid']).default('any'),location:z.string().max(100).default('India'),sources:z.array(z.enum(SOURCE_DEFS.map(s=>s.id))).min(1).max(6),depth:z.enum(['standard','deep']).default('standard'),method:z.enum(['smart','browser']).default('smart')});
function json(res,status,data){res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'}).end(JSON.stringify(data));}
async function body(req){let text='';for await(const part of req){text+=part;if(text.length>16000)throw new Error('Request too large.');}return JSON.parse(text||'{}');}
function createJob(profile){const job={id:randomUUID(),streamToken:randomUUID(),profile,raw:[],events:[],done:false,created:Date.now(),calls:{search:0,agent:0,fetch:0},history:[],listeners:new Set(),runIds:new Set(),sourceStates:{},controller:new AbortController()};job.emit=(type,data)=>{if(type==='source')job.sourceStates[data.id]={...job.sourceStates[data.id],...data};const item={id:job.history.length+1,type,data};job.history.push(item);for(const res of job.listeners)res.write(`id: ${item.id}\nevent: ${type}\ndata: ${JSON.stringify(data)}\n\n`);};return job;}
async function identity(req){const user=await authenticate(req);const guest=String(req.headers['x-skitly-client']||'').match(/^[a-f0-9-]{36}$/i)?.[0]||'local-guest';return {user,key:user?'user:'+user.id:'guest:'+guest};}
const server=http.createServer(async(req,res)=>{try{
 const url=new URL(req.url,'http://localhost');
 if(req.method!=='GET'&&req.headers.origin){const origin=new URL(req.headers.origin);if(!['localhost','127.0.0.1'].includes(origin.hostname)||Number(origin.port)!==port)return json(res,403,{error:'Cross-origin request denied.'});}
 if(url.pathname==='/api/health'){const who=await identity(req),active=activeJobs.get(who.key);return json(res,200,{ok:true,tinyfish:configured(),sources:SOURCE_DEFS,activeJob:active&&!active.done?active.id:null,streamToken:active&&!active.done?active.streamToken:null});}
 if(url.pathname==='/api/config')return json(res,200,{...cloudConfig(),travel:travelConfig()});
 if(url.pathname==='/api/geocode'){const who=await identity(req);limitTravel(who.key);return json(res,200,await geocode(url.searchParams.get('q')));}
 if(url.pathname==='/api/travel/routes'&&req.method==='POST'){const who=await identity(req);limitTravel(who.key);if(travelConfig().transitConfigured)await authenticate(req,true);return json(res,200,await findRoutes(await body(req)));}
 if(url.pathname==='/api/events/enrich'&&req.method==='POST'){const who=await identity(req);limitTravel(who.key);const data=await body(req);return json(res,200,await enrichEvent(data.url));}
 if(url.pathname==='/api/reminders'&&req.method==='POST')return json(res,201,{reminder:await scheduleReminder(req,await body(req),jobs)});
 if(url.pathname==='/api/search'&&req.method==='POST'){
  if(!configured())return json(res,503,{error:'TinyFish needs configuration. Set TINYFISH_API_KEY on the server or run start.ps1 to use your local TinyFish CLI connection.'});
  const who=await identity(req),activeJob=activeJobs.get(who.key);
  if(activeJob&&!activeJob.done)return json(res,409,{error:'Your scan is already running. Wait or stop it first.',jobId:activeJob.id,streamToken:activeJob.streamToken});
  if([...activeJobs.values()].filter(j=>!j.done).length>=4)return json(res,429,{error:'The server is handling four scans. Please try again shortly.'});
  if(Date.now()-(scanTimes.get(who.key)||0)<12000)return json(res,429,{error:'Wait a few seconds before another scan.'});
  const parsed=schema.safeParse(await body(req));if(!parsed.success)return json(res,400,{error:'Check your profile, interests, time window and sources.',details:parsed.error.issues});
  const job=createJob(parsed.data);job.ownerId=who.user?.id||null;job.identity=who.key;jobs.set(job.id,job);activeJobs.set(who.key,job);scanTimes.set(who.key,Date.now());for(const [id,old]of jobs)if(Date.now()-old.created>3600000&&old.done){jobs.delete(id);if(activeJobs.get(old.identity)?.id===id)activeJobs.delete(old.identity);}json(res,202,{jobId:job.id,streamToken:job.streamToken});runScan(job).catch(error=>{job.done=true;job.emit('scanerror',{message:error.message});});return;
 }
 const match=url.pathname.match(/^\/api\/jobs\/([a-f0-9-]+)(?:\/(stream|cancel|verify))?$/);
 if(match){const job=jobs.get(match[1]);if(!job)return json(res,404,{error:'This scan expired. Run a new search.'});
  if(match[2]==='stream'){if(url.searchParams.get('token')!==job.streamToken)return json(res,403,{error:'Scan access denied.'});}else{const who=await identity(req);if(who.key!==job.identity)return json(res,403,{error:'This scan belongs to another session.'});}
  if(match[2]==='stream'){res.writeHead(200,{'Content-Type':'text/event-stream','Cache-Control':'no-cache, no-transform','Connection':'keep-alive','X-Accel-Buffering':'no'});res.write(': connected\n\n');const last=Number(req.headers['last-event-id']||0);for(const e of job.history)if(e.id>last)res.write(`id: ${e.id}\nevent: ${e.type}\ndata: ${JSON.stringify(e.data)}\n\n`);job.listeners.add(res);const timer=setInterval(()=>res.write(': heartbeat\n\n'),12000);req.on('close',()=>{clearInterval(timer);job.listeners.delete(res);});return;}
  if(match[2]==='cancel'&&req.method==='POST'){job.controller.abort();await Promise.allSettled([...job.runIds].map(stopRemote));return json(res,200,{ok:true});}
  if(match[2]==='verify'&&req.method==='POST'){const b=await body(req),event=job.events.find(e=>e.id===b.eventId);if(!event)return json(res,404,{error:'Event not found in this scan.'});await reverify(event);return json(res,200,{event:rankEvent(event,job.profile)});}
  return json(res,200,{events:job.events,sources:job.sourceStates,done:job.done,calls:job.calls});
 }
 if(url.pathname.startsWith('/api/'))return json(res,404,{error:'Unknown API endpoint.'});
 let name;try{name=decodeURIComponent(url.pathname);}catch{return json(res,400,{error:'Bad URL.'});}const file=path.resolve(root,'.'+(name==='/'?'/index.html':name));if(!file.startsWith(root+path.sep))return json(res,403,{error:'Forbidden'});
 fs.readFile(file,(error,data)=>{if(error){res.writeHead(404).end('Not found');return;}res.writeHead(200,{'Content-Type':types[path.extname(file)]||'application/octet-stream','Cache-Control':'no-cache','X-Content-Type-Options':'nosniff','Referrer-Policy':'strict-origin-when-cross-origin'});res.end(data);});
}catch(error){json(res,error.status||400,{error:error instanceof SyntaxError?'Invalid JSON.':error.message});}});
server.on('error',error=>{console.error(`SKITLY could not start on port ${port}: ${error.message}`);process.exitCode=1;});
server.listen(port,'127.0.0.1',()=>console.log(`SKITLY: http://localhost:${port} | TinyFish ${configured()?'connected':'needs configuration'}`));
