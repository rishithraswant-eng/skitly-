let ready;
export async function enhancementFetch(endpoint,data){
 ready ||= fetch('/enhancement-config.json',{cache:'no-store'}).then(async r=>{if(!r.ok)throw new Error('Start the venue/transit service with npm run enhancements.');const c=await r.json();if(!Number.isInteger(c.port)||c.port<1024||c.port>65535)throw new Error('Invalid local service configuration');return c;}).catch(e=>{ready=null;throw e;});
 const c=await ready,r=await fetch(`http://${location.hostname}:${c.port}${endpoint}`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});const result=await r.json();if(!r.ok)throw new Error(result.error||'The source lookup failed');return result;
}
