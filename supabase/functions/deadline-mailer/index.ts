import {extractEvent} from './source-parser.js';
import {createClient} from 'npm:@supabase/supabase-js@2';

const json=(status:number,data:unknown)=>new Response(JSON.stringify(data),{status,headers:{'Content-Type':'application/json'}});
const escape=(s:string)=>s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]!));
async function constantTimeEqual(a:string,b:string){const digest=async(s:string)=>new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s)));const [x,y]=await Promise.all([digest(a),digest(b)]);let d=0;for(let i=0;i<x.length;i++)d|=x[i]^y[i];return d===0;}

Deno.serve(async req=>{
 if(req.method!=='POST')return json(405,{error:'POST required'});
 const secret=Deno.env.get('REMINDER_WORKER_SECRET')||'';
 if(secret.length<32||!await constantTimeEqual(req.headers.get('X-Worker-Secret')||'',secret))return json(401,{error:'Unauthorized'});
 const tinyfish=Deno.env.get('TINYFISH_API_KEY');
 const resend=Deno.env.get('RESEND_API_KEY'),from=Deno.env.get('MAIL_FROM'),base=Deno.env.get('SUPABASE_URL'),role=Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
 if(!resend||!from||!base||!role||!tinyfish)return json(503,{error:'Email worker is not configured'});
 const db=createClient(base,role,{auth:{persistSession:false,autoRefreshToken:false}});
 const input=await req.json().catch(()=>({}));
 if(input.dry_run===true){const pending=await db.from('deadline_reminders').select('id',{head:true,count:'exact'}).eq('status','pending');return json(pending.error?500:200,{dry_run:true,pending:pending.count||0,source_verification:true});}
 const now=new Date().toISOString();
 await db.from('deadline_reminders').update({status:'cancelled',last_error:'Deadline passed before delivery'}).eq('status','pending').lt('deadline_at',now);
 await db.from('deadline_reminders').update({status:'failed',last_error:'Retry limit reached after interrupted delivery'}).eq('status','processing').gte('attempts',3).lt('locked_until',now);
 const claim=await db.rpc('claim_due_reminders',{batch_size:2});
 if(claim.error)return json(500,{error:'Could not claim due reminders'});
 let sent=0,skipped=0,failed=0;
 for(const reminder of claim.data||[]){
  try{
   const [identity,pref]=await Promise.all([db.auth.admin.getUserById(reminder.user_id),db.from('notification_preferences').select('deadline_email_enabled').eq('user_id',reminder.user_id).maybeSingle()]);
   const user=identity.data?.user;
   if(!user?.email||!user.email_confirmed_at||!pref.data?.deadline_email_enabled){await db.from('deadline_reminders').update({status:'cancelled',last_error:'Email preference or verified address unavailable'}).eq('id',reminder.id);skipped++;continue;}
   // Re-open the original deadline source immediately before sending.
   const source=await fetch('https://api.fetch.tinyfish.ai/',{method:'POST',headers:{'Content-Type':'application/json','X-API-Key':tinyfish},body:JSON.stringify({urls:[reminder.deadline_source_url],format:'markdown',ttl:0}),signal:AbortSignal.timeout(25000)});
   if(!source.ok)throw new Error('Deadline source check unavailable');
   const sourceData=await source.json(),page=sourceData.results?.[0];
   const current=page?extractEvent(page,{id:'worker'}):null;
   if(!current?.registration_deadline)throw new Error('Published deadline could not be re-verified');
   const currentDeadline=current.registration_deadline.length===10?new Date(current.registration_deadline+'T23:59:59+05:30').toISOString():new Date(current.registration_deadline).toISOString();
   if(currentDeadline!==new Date(reminder.deadline_at).toISOString()||['closed','cancelled','postponed'].includes(current.status)){await db.from('deadline_reminders').update({status:'cancelled',last_error:'Published deadline or registration status changed; review the event'}).eq('id',reminder.id);skipped++;continue;}
   const url=new URL(reminder.official_url);if(url.protocol!=='https:')throw new Error('Invalid event link');
   const deadline=new Intl.DateTimeFormat('en-IN',{timeZone:'Asia/Kolkata',dateStyle:'long',timeStyle:'short'}).format(new Date(reminder.deadline_at));
   const response=await fetch('https://api.resend.com/emails',{method:'POST',headers:{Authorization:'Bearer '+resend,'Content-Type':'application/json','Idempotency-Key':'skitly-deadline-'+reminder.id},body:JSON.stringify({from,to:[user.email],subject:'Registration deadline: '+String(reminder.event_name).replace(/[\r\n]/g,' ').slice(0,180),text:`Your saved event, ${reminder.event_name}, has a published registration deadline of ${deadline} IST.\n\nReview the official details: ${reminder.official_url}\n\nConfirm the latest deadline with the organiser. You requested this reminder in SKITLY. Disable future reminders in your SKITLY profile.`,html:`<div style="font:15px/1.7 Arial,sans-serif;max-width:560px;color:#4e253c"><p style="letter-spacing:3px;font-size:11px">SKITLY</p><h1 style="font-size:25px">A little reminder.</h1><p>Registration for <strong>${escape(reminder.event_name)}</strong> closes on <strong>${escape(deadline)} IST</strong>, according to the published event page.</p><p><a href="${escape(url.href)}">Review the official registration page</a></p><p style="font-size:12px;color:#806b79">Confirm the latest deadline with the organiser. You opted in to this reminder. Disable future deadline emails in your SKITLY profile.</p></div>`}),signal:AbortSignal.timeout(20000)});
   if(!response.ok)throw new Error('Email provider returned HTTP '+response.status);
   const result=await response.json();if(!result.id)throw new Error('Email provider did not confirm a message ID');
   const updated=await db.from('deadline_reminders').update({status:'sent',sent_at:new Date().toISOString(),provider_message_id:result.id,locked_until:null,last_error:null}).eq('id',reminder.id);
   if(updated.error)throw new Error('Delivery state update failed');sent++;
  }catch(error){const message=error instanceof Error?error.message:'Delivery failed';await db.from('deadline_reminders').update({status:reminder.attempts<3?'pending':'failed',locked_until:null,last_error:message.slice(0,300)}).eq('id',reminder.id);failed++;}
 }
 return json(200,{claimed:claim.data?.length||0,sent,skipped,failed});
});
