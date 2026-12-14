import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
try{process.loadEnvFile(new URL('./.env.local',import.meta.url));}catch{}
// Read the user's existing CLI credential only into the server environment.
// Never send it to the browser or write it into project files.
if(!process.env.TINYFISH_API_KEY){try{const config=JSON.parse(fs.readFileSync(path.join(os.homedir(),'.tinyfish','config.json'),'utf8'));if(typeof config.api_key==='string')process.env.TINYFISH_API_KEY=config.api_key;}catch{}}
await import('./server.mjs');

await import('./enhancement-server.mjs');
