const clean=s=>String(s||'').replace(/\[([^\]]+)\]\([^)]+\)/g,'$1').replace(/[*#`]/g,'').replace(/\s+/g,' ').trim();
export function publishedLocation(page){
 const raw=String(page.text||'').split(/## (?:Related|Featured|You Might)/i)[0];
 const lines=raw.split('\n').map(clean).filter(Boolean);
 const reject=/^(?:not stated|tbd|to be (?:announced|decided|confirmed)|location.*revealed|venue.*announced|register|apply|share|when|contact|https?:|\d)/i;
 let venue=null,evidence=null;
 for(let i=0;i<lines.length;i++){
  const m=lines[i].match(/^(?:📍\s*)?(?:(?:final|event|hackathon)\s+)?(?:venue|location|where|address)\s*[:–-]?\s*(.*)$/i);
  if(!m)continue;
  let value=m[1]||lines[i+1]||'';
  if(reject.test(value)||value.length<3||/^(?:date|time|online|virtual)$/i.test(value))continue;
  const following=lines[i+2];
  if(!m[1]&&following&&/\b(?:road|street|nagar|district|campus|india|tamil nadu|karnataka|punjab)\b|\b\d{6}\b/i.test(following)&&following.length<180)value+=', '+following;
  venue=clean(value).slice(0,250);evidence=lines.slice(i,i+3).join(' ').slice(0,500);break;
 }
 if(!venue){const at=raw.slice(0,3000).match(/In.person\s*@\s*([^\n)]{4,200})/i);if(at){venue=clean(at[1].split(/\s[-–]\s*(?:Mon|Tue|Wed|Thu|Fri|Sat|Sun)/i)[0]);evidence=clean(at[0]);}}
 if(!venue){const m=raw.match(/(?:held|takes? place|hosted)\s+(?:at|in)\s+([^.!?\n]{4,180})/i);if(m&&!reject.test(clean(m[1]))){venue=clean(m[1]);evidence=clean(m[0]);}}
 const online=/\b(?:online event|virtual event|mode\s*:\s*online|happening\s+online)\b/i.test(raw);
 return {venue:venue||null,location_label:venue||(online?'Online · no physical venue':'Venue not published'),location_evidence:evidence,location_source:page.page_metadata?.canonical||page.url,location_checked_at:new Date().toISOString()};
}
