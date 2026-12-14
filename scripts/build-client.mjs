import {build} from 'esbuild';
import fs from 'node:fs/promises';
async function save(file,bytes){const current=await fs.readFile(file).catch(()=>null);if(current?.equals(Buffer.from(bytes)))return;const temporary=file+'.build-tmp';await fs.writeFile(temporary,bytes);await fs.rename(temporary,file);}
async function copy(source,target){await save(target,await fs.readFile(source));}
const browser=await build({stdin:{contents:"export {createClient} from '@supabase/supabase-js';",resolveDir:process.cwd()},bundle:true,write:false,format:'esm',platform:'browser',target:'es2022',minify:true,outfile:'dist/vendor/supabase.js',define:{'process.env.NODE_ENV':'"production"'}});
await save('dist/vendor/supabase.js',browser.outputFiles[0].contents);
await copy('node_modules/@supabase/supabase-js/LICENSE','dist/vendor/SUPABASE-LICENSE.txt');
console.log('Built local Supabase browser client.');

const parser=await build({stdin:{contents:"export {extractEvent} from './extract.mjs';",resolveDir:process.cwd()},bundle:true,write:false,format:'esm',platform:'neutral',target:'es2022',outfile:'supabase/functions/deadline-mailer/source-parser.js'});
await save('supabase/functions/deadline-mailer/source-parser.js',parser.outputFiles[0].contents);

await fs.mkdir('dist/vendor/maplibre',{recursive:true});
for(const name of ['maplibre-gl.mjs','maplibre-gl-worker.mjs','maplibre-gl-shared.mjs','maplibre-gl.css'])await copy('node_modules/maplibre-gl/dist/'+name,'dist/vendor/maplibre/'+name);
await copy('node_modules/maplibre-gl/LICENSE.txt','dist/vendor/maplibre/LICENSE.txt');
