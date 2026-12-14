import {fetchPages} from './tinyfish.mjs';
import {safeUrl} from './dist/domain.js';
const cache=new Map();
function excerpt(text,patterns,max=700){for(const p of patterns){const m=text.match(p);if(m){const value=(m[1]||m[0]).trim();if(value)return value.slice(0,max);}}return null;}
export function extractDossier(page){
 const raw=String(page.text||'').split(/## (?:Featured Opportunities|Related Opportunities|You Might Also Like)/i)[0],text=raw.replace(/\*\*/g,'');
 const section=names=>excerpt(text,[new RegExp('(?:^|\\n)#{1,4}\\s*(?:'+names+')[:?]?\\s*\\n([\\s\\S]*?)(?=\\n#{1,4}\\s|$)','im'),new RegExp('(?:^|\\n)(?:'+names+')[:?]?\\s*\\n([\\s\\S]{10,800}?)(?=\\n\\n\\n|$)','im')],1200);
 const accommodation=excerpt(text,[/[^\n.]{0,90}(?:accommodation|lodging|hostel|overnight stay)[^\n.]{0,300}[.]?/i]);
 let stay='not_stated';if(accommodation){if(/not (?:be )?provid|no (?:accommodation|lodging|hostel)|arrange (?:your|their) own/i.test(accommodation))stay='not_provided';else if(/paid|charges?|\bINR\b|₹|\bRs\.?|\$\d/i.test(accommodation))stay='paid';else if(/provid|available|included|free|complimentary/i.test(accommodation)&&!/to be announced|will (?:announce|share)|not (?:yet )?confirm/i.test(accommodation))stay='provided';}
 const meals=excerpt(text,[/[^\n.]{0,80}(?:meals?|food|breakfast|lunch|dinner)[^\n.]{0,220}[.]?/i]);
 const fields={
  eligibility:section('Eligibility|Who can (?:apply|participate)|Participation criteria'),
  team_rules:excerpt(text,[/[^\n]{0,60}(?:team size|cross.college|inter.college|individual participation|solo participation)[\s\S]{0,220}/i]),
  registration:section('Registration|How to (?:register|apply)|Application process|Important dates.*'),
  submissions:section('What to Submit|Submission Requirements|Deliverables|Submission Guidelines|Submission.*'),
  rounds:section('How It Works|Rounds|Stages and Timelines|Event Stages|Schedule|Timeline'),
  judging:section('Judging Criteria|Evaluation Criteria|Judging|Evaluation'),
  tracks:section('Tracks|Innovation Tracks|Themes.*|Problem Statements.*'),
  rules:section('Rules.*|Code of Conduct|Guidelines|Terms.*'),
  intellectual_property:excerpt(text,[/[^\n.]{0,90}(?:intellectual property|IP ownership|ownership of (?:your|the) (?:code|project)|retain.{0,30}(?:rights|ownership))[^\n.]{0,300}[.]?/i]),
  allowed_tools:excerpt(text,[/[^\n.]{0,80}(?:AI tools|pre.built|prebuilt|open.source|permitted tools|allowed tools)[^\n.]{0,300}[.]?/i]),
  submission_deadline:excerpt(text,[/[^\n]{0,50}(?:submission deadline|submit (?:by|before)|submission closes|project submission)[^\n]{0,180}/i]),
  check_in:excerpt(text,[/[^\n]{0,50}(?:check.in|reporting time|gates open)[^\n]{0,180}/i]),
  fees:excerpt(text,[/[^\n]{0,50}(?:registration fee|entry fee|registration costs|no registration fees|free registration)[\s\S]{0,150}/i]),
  deposit_refunds:excerpt(text,[/[^\n.]{0,80}(?:refundable|refund policy|security deposit|registration deposit)[^\n.]{0,280}[.]?/i]),
  prizes:section('Prizes.*|Rewards.*|Prize Pool|What Awaits You.*'),
  travel_reimbursement:excerpt(text,[/[^\n.]{0,80}(?:travel reimburse|travel allowance|travel (?:is |will be )?(?:covered|sponsored))[^\n.]{0,260}[.]?/i]),
  accommodation:{status:stay,evidence:accommodation},meals,
  organiser_contact:section('Contact.*|Get in Touch|Contact the Organizers|Contact the organisers')
 };
 const links=(page.links||[]).map(safeUrl).filter(Boolean);return {fields,document_links:links.filter(u=>/docs\.google|drive\.google|\.pdf(?:\?|$)|notion\.|slides|template|problem.statement/i.test(u)).slice(0,12),source_url:safeUrl(page.page_metadata?.canonical||page.final_url||page.url),retrieved_at:new Date().toISOString(),coverage:'Published text only. Missing details are not stated; follow the organiser’s page for final rules.'};
}
export async function enrichEvent(url){const safe=safeUrl(url);if(!safe)throw Object.assign(new Error('Choose a valid public event URL.'),{status:400});const found=cache.get(safe);if(found&&Date.now()-found.time<600000)return {...found.data,cached:true};const data=await fetchPages([safe],AbortSignal.timeout(40000));const page=data.results?.[0];if(!page)throw new Error('The event page could not be read: '+(data.errors?.[0]?.error||'unavailable'));const dossier=extractDossier(page);cache.set(safe,{time:Date.now(),data:dossier});return dossier;}
