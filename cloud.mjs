import {createClient} from '@supabase/supabase-js';
import {z} from 'zod';
const url=process.env.SUPABASE_URL,key=process.env.SUPABASE_PUBLISHABLE_KEY;
const options={auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false}};
const publicClient=url&&key?createClient(url,key,options):null;
const sessions=new Map();
export function cloudConfig(){return {supabaseUrl:url||null,supabasePublishableKey:key||null,configured:Boolean(publicClient),remindersConfigured:process.env.REMINDER_WORKER_ENABLED==='true'};}
export async function authenticate(req,required=false){
 const bearer=req.headers.authorization?.match(/^Bearer\s+(.+)$/i)?.[1];
 if(!bearer){if(required)throw Object.assign(new Error('Sign in to continue.'),{status:401});return null;}
 if(!publicClient)throw Object.assign(new Error('Supabase is not configured.'),{status:503});
 const cached=sessions.get(bearer);if(cached&&Date.now()-cached.at<30000)return cached.user;
 const {data,error}=await publicClient.auth.getUser(bearer);if(error||!data.user)throw Object.assign(new Error('Your session expired. Sign in again.'),{status:401});
 if(sessions.size>200)sessions.clear();sessions.set(bearer,{user:data.user,at:Date.now()});return data.user;
}
const reminderSchema=z.object({jobId:z.string().uuid(),eventId:z.string().min(1).max(200),leadHours:z.coerce.number().int().refine(n=>[1,2,6,12,24,48,72,168].includes(n))});
export async function scheduleReminder(req,input,jobs){
 const user=await authenticate(req,true);if(process.env.REMINDER_WORKER_ENABLED!=='true')throw Object.assign(new Error('Email delivery is not configured yet. The project owner must configure the reminder worker and sender first.'),{status:503});
 const p=reminderSchema.safeParse(input);if(!p.success)throw Object.assign(new Error('Select a valid event and reminder lead time.'),{status:400});
 const job=jobs.get(p.data.jobId);if(!job||!job.done||job.ownerId&&job.ownerId!==user.id)throw Object.assign(new Error('Run a fresh discovery in this account before adding a reminder.'),{status:404});
 const event=job.events.find(e=>e.id===p.data.eventId);if(!event?.registration_deadline)throw Object.assign(new Error('The organiser has not published a supported registration deadline.'),{status:400});
 const deadline=+new Date(event.registration_deadline),scheduled=deadline-p.data.leadHours*3600000;
 if(scheduled<=Date.now())throw Object.assign(new Error('That reminder time has already passed. Choose a shorter lead time.'),{status:400});
 if(!user.email_confirmed_at)throw Object.assign(new Error('A verified email is required.'),{status:400});
 const bearer=req.headers.authorization.match(/^Bearer\s+(.+)$/i)[1];
 const ownerClient=createClient(url,key,{...options,global:{headers:{Authorization:'Bearer '+bearer}}});
 const {data,error}=await ownerClient.rpc('create_deadline_reminder',{p_event_key:event.id,p_event_name:event.event_name,p_official_url:event.registration_url||event.event_url,p_deadline_at:event.registration_deadline,p_source_url:event.event_url,p_checked_at:event.retrieved_at,p_lead_hours:p.data.leadHours});
 if(error)throw Object.assign(new Error(error.message),{status:400});return Array.isArray(data)?data[0]:data;

}
