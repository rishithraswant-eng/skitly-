export const SOURCE_DEFS = [
  {id:'devfolio',name:'Devfolio',domain:'devfolio.co',url:'https://devfolio.co/hackathons',short:'D',color:'#4777e9'},
  {id:'unstop',name:'Unstop',domain:'unstop.com',url:'https://unstop.com/hackathons',short:'U',color:'#6960cf'},
  {id:'luma',name:'Luma',domain:'lu.ma,luma.com',url:'https://lu.ma/discover',short:'L',color:'#e8799b'},
  {id:'mlh',name:'Major League Hacking',domain:'mlh.io',url:'https://mlh.io/seasons/2027/events',short:'M',color:'#bf8b42'},
  {id:'gdg',name:'Google Developer Groups',domain:'gdg.community.dev',url:'https://gdg.community.dev/events/',short:'G',color:'#5a9a83'},
  {id:'shaastra',name:'Shaastra · IIT Madras',domain:'shaastra.org',url:'https://shaastra.org/',short:'S',color:'#9e5f7e'}
];
export const INTERESTS=['AI & ML','Web development','Web3','Cybersecurity','Design','Hardware','Open innovation'];
export const ALIASES={'AI & ML':['artificial intelligence','machine learning',' ai ',' ml ','llm','generative','agent'], 'Web development':['web','software','full stack','full-stack','coding'],Web3:['web3','blockchain','ethereum','crypto'],Cybersecurity:['security','cyber','ctf'],Design:['design','ux','ui/ux'],Hardware:['hardware','iot','robot','embedded'],'Open innovation':['open innovation','innovation','hackathon']};
export function safeUrl(value){try{const u=new URL(value);if(u.protocol!=='https:'&&u.protocol!=='http:')return null;const h=u.hostname.toLowerCase();if(h==='localhost'||h.endsWith('.local')||h==='::1'||/^\d+(\.\d+){3}$/.test(h))return null;return u.href;}catch{return null;}}
export function isoDate(value){if(typeof value!=='string'||!/^\d{4}-\d{2}-\d{2}(?:T.*)?$/.test(value))return null;const v=value.length===10?value+'T00:00:00+05:30':/[zZ]|[+-]\d{2}:?\d{2}$/.test(value)?value:value+'+05:30';const n=new Date(v);return Number.isNaN(+n)?null:n.toISOString();}
export function dayKey(value){if(!value)return '';return new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Kolkata',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(value));}
export function endOfDay(value){if(!value)return null;return value.length===10?isoDate(value+'T23:59:59+05:30'):isoDate(value);}
export function eligibility(event,profile){
  const c=event.constraints||{},text=(event.eligibility_text||'').toLowerCase();const reasons=[];
  const inst=String(profile.institution||'').toLowerCase();const year=Number(profile.year),team=Number(profile.teamSize);
  if(c.team_min&&team<c.team_min)reasons.push(`Requires at least ${c.team_min} teammates; your team has ${team}.`);
  if(c.team_max&&team>c.team_max)reasons.push(`Allows at most ${c.team_max} teammates; your team has ${team}.`);
  if(Array.isArray(c.years)&&c.years.length&&!c.years.includes(year))reasons.push(`Open to year ${c.years.join(', ')}; you selected year ${year}.`);
  const institutions=(c.institutions||[]).map(x=>x.toLowerCase());
  if(institutions.length&&!institutions.some(x=>inst.includes(x)||x.includes(inst)||(x.includes('vellore institute')&&inst.includes('vit'))))reasons.push('The stated institution restriction does not include your institution.');
  if(reasons.length)return {label:'not eligible',reason:reasons.join(' ')};
  if(!text||text==='not stated')return {label:'unclear',reason:'The source does not publish enough eligibility information.'};
  if(c.other_restrictions||/women.only|female.only|invite.only|invitation.only|citizens|residents.only|graduates.only|postgraduate.only|final.year.only|only.{0,20}year|institution.only|age.limit/i.test(text))return {label:'unclear',reason:'Additional restrictions need your confirmation: '+(c.other_restrictions||event.eligibility_text)};
  if(c.open_to_all||/open to (all|everyone)|anyone can|all (students|college|university)|students (from|of) (all|any)/i.test(text))return {label:'eligible',reason:`The published rules allow your profile${c.team_max?` and a team of ${team}`:''}. Confirm all rules on the organiser's page.`};
  if(/student|undergraduate|college|university/i.test(text))return {label:'likely eligible',reason:'The event accepts students and no extracted restriction conflicts with your profile. Check the complete rules.'};
  return {label:'unclear',reason:'The published wording does not establish eligibility for your full profile.'};
}
export function rankEvent(event,profile,now=Date.now()){
  const effectiveEnd=event.end_date||(event.start_date?new Date(+new Date(event.start_date)+86400000).toISOString():null);
  if((event.registration_deadline&&new Date(event.registration_deadline)<now)||(effectiveEnd&&new Date(effectiveEnd)<now))event={...event,status:'closed'};
  const text=(' '+[event.event_name,...(event.themes||[]),event.description||''].join(' ')+' ').toLowerCase();
  const matched=(profile.interests||[]).filter(t=>(ALIASES[t]||[t.toLowerCase()]).some(x=>text.includes(x)));
  const e=eligibility(event,profile),days=event.registration_deadline?Math.ceil((new Date(event.registration_deadline)-now)/86400000):null;
  const interest=Math.round(35*matched.length/Math.max(1,(profile.interests||[]).length));
  const elig={eligible:25,'likely eligible':15,unclear:5,'not eligible':0}[e.label];
  const mode=profile.mode==='any'||profile.mode===event.mode?10:0;
  const urgency=days!==null&&days>=0?Math.max(0,10-Math.floor(days/7)):0;
  const trust=event.status==='open'?10:0;
  const amount=Number(String(event.prize_pool||'').replace(/,/g,'').match(/\d+(?:\.\d+)?/)?.[0]||0),prizes=amount>0?Math.min(5,Math.max(1,Math.floor(Math.log10(amount)))):0;
  const effort=(event.mode==='online'?3:0)+(/\bfree\b|^nada[.!]?$|^0$|no (?:entry |registration )?fee/i.test(event.fee||'')?2:0);
  return {...event,eligibility_label:e.label,eligibility_reason:e.reason,match_score:interest+elig+mode+urgency+trust+prizes+effort,matched_interests:matched,days_remaining:days,score_breakdown:{interest,eligibility:elig,mode,urgency,verification:trust,prizes,effort},match_rationale:[matched.length?`Matches ${matched.join(', ')}`:'No direct theme match',e.label,mode?'fits your mode preference':'different event mode',days!==null&&days>=0?`${days} days to register`:'registration deadline not confirmed'].join(' · ')};
}
export function canonicalName(s){return String(s||'').toLowerCase().replace(/\b(20\d{2}|edition|hackathon|the)\b/g,'').replace(/[^a-z0-9]/g,'');}
export function deduplicate(events){const out=[];for(const e of events){const found=out.find(x=>x.event_url===e.event_url||sameEvent(x,e));if(found){found.sources=[...new Set([...found.sources,...e.sources])];found.source_urls=[...new Set([...(found.source_urls||[]),...(e.source_urls||[])])];if(found.start_date!==e.start_date){found.conflicts=[...(found.conflicts||[]),'Sources publish different start times. Confirm with the organiser.'];found.status='unverified';}if(found.registration_deadline&&e.registration_deadline&&found.registration_deadline!==e.registration_deadline){found.conflicts=[...(found.conflicts||[]),'Sources publish conflicting registration deadlines. Confirm with the organiser.'];found.status='unverified';}}else out.push({...e});}return out;}
function sameEvent(a,b){if(!a.start_date||!b.start_date||Math.abs(new Date(a.start_date)-new Date(b.start_date))>86400000*2)return false;if(canonicalName(a.event_name)===canonicalName(b.event_name))return true;const tokens=s=>new Set(String(s).toLowerCase().replace(/[^a-z0-9 ]/g,' ').split(/\s+/).filter(x=>x.length>2&&!['hackathon','the','edition'].includes(x)));const x=tokens(a.event_name),y=tokens(b.event_name);const common=[...x].filter(t=>y.has(t)).length;return Boolean(a.organiser&&b.organiser&&canonicalName(a.organiser)===canonicalName(b.organiser)&&common/Math.max(x.size,y.size)>.75);}
export function normalizeEvent(raw,source,now=Date.now()){
  const url=safeUrl(raw.event_url);if(!url||!raw.event_name)return null;
  const start=isoDate(raw.start_date),end=endOfDay(raw.end_date),deadline=endOfDay(raw.registration_deadline);
  const status=['closed','cancelled','postponed'].includes(raw.status)?raw.status:'unverified';
  return {...raw,id:hash(url),event_url:url,registration_url:safeUrl(raw.registration_url),start_date:start,end_date:end,registration_deadline:deadline,mode:['online','onsite','hybrid'].includes(raw.mode)?raw.mode:'not stated',status:((end||start)&&new Date(end||start)<now)||(deadline&&new Date(deadline)<now)?'closed':status,source_status:raw.status||'unverified',sources:[source.name],source_urls:[...new Set([url,...(raw.source_urls||[]).map(safeUrl).filter(Boolean)])],retrieved_at:new Date(now).toISOString(),themes:Array.isArray(raw.themes)?raw.themes:[],fee:raw.fee||'Not stated',prize_pool:raw.prize_pool||'Not stated',eligibility_text:raw.eligibility_text||'Not stated',constraints:raw.constraints||{},verification:null};
}
function hash(s){let h=2166136261;for(const c of s){h^=c.charCodeAt(0);h=Math.imul(h,16777619);}return 'evt-'+(h>>>0).toString(36);}
export function ics(events){const escape=s=>String(s||'').replace(/\\/g,'\\\\').replace(/\n/g,'\\n').replace(/,/g,'\\,').replace(/;/g,'\\;');const stamp=d=>new Date(d).toISOString().replace(/[-:]/g,'').replace(/\.\d{3}/,'');const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//SKITLY//Hackathon Radar//EN','CALSCALE:GREGORIAN'];for(const e of events.filter(x=>x.start_date)){lines.push('BEGIN:VEVENT',`UID:${e.id}@skitly.local`,`DTSTAMP:${stamp(new Date())}`,`DTSTART:${stamp(e.start_date)}`,`DTEND:${stamp(e.end_date||new Date(+new Date(e.start_date)+3600000))}`,`SUMMARY:${escape(e.event_name)}`,`DESCRIPTION:${escape((e.eligibility_reason||'')+'\n'+(e.registration_url||e.event_url))}`,`LOCATION:${escape(e.mode==='online'?'Online':e.venue||e.region)}`,`URL:${e.registration_url||e.event_url}`,'END:VEVENT');}lines.push('END:VCALENDAR');return lines.map(line=>{const parts=[];let s='';let bytes=0;for(const c of line){const n=new TextEncoder().encode(c).length;if(bytes+n>73){parts.push(s);s=' '+c;bytes=1+n;}else{s+=c;bytes+=n;}}parts.push(s);return parts.join('\r\n');}).join('\r\n')+'\r\n';}
export function csv(events){const fields=['event_name','organiser','type','start_date','end_date','registration_deadline','mode','venue','region','eligibility_text','eligibility_label','eligibility_reason','team_size','fee','prize_pool','themes','event_url','registration_url','sources','retrieved_at','status','match_score'];const quote=v=>'"'+String(Array.isArray(v)?v.join('; '):v??'').replace(/"/g,'""').replace(/^([=+@-])/,'\t$1')+'"';return '\uFEFF'+[fields.map(quote).join(','),...events.map(e=>fields.map(f=>quote(e[f])).join(','))].join('\r\n');}
