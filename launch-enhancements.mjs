import fs from 'node:fs';import os from 'node:os';import path from 'node:path';
try{process.loadEnvFile(new URL('./.env.local',import.meta.url));}catch{}
if(!process.env.TINYFISH_API_KEY){try{process.env.TINYFISH_API_KEY=JSON.parse(fs.readFileSync(path.join(os.homedir(),'.tinyfish/config.json'),'utf8')).api_key;}catch{}}
await import('./enhancement-server.mjs');
