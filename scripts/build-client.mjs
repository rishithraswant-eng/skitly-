import {build} from 'esbuild';
import fs from 'node:fs/promises';
await build({stdin:{contents:"export {createClient} from '@supabase/supabase-js';",resolveDir:process.cwd()},bundle:true,format:'esm',platform:'browser',target:'es2022',minify:true,outfile:'dist/vendor/supabase.js',define:{'process.env.NODE_ENV':'"production"'}});
await fs.copyFile('node_modules/@supabase/supabase-js/LICENSE','dist/vendor/SUPABASE-LICENSE.txt');
console.log('Built local Supabase browser client.');

await build({stdin:{contents:"export {extractEvent} from './extract.mjs';",resolveDir:process.cwd()},bundle:true,format:'esm',platform:'neutral',target:'es2022',outfile:'supabase/functions/deadline-mailer/source-parser.js'});

await fs.mkdir('dist/vendor/maplibre',{recursive:true});
for(const name of ['maplibre-gl.mjs','maplibre-gl-worker.mjs','maplibre-gl-shared.mjs','maplibre-gl.css'])await fs.copyFile('node_modules/maplibre-gl/dist/'+name,'dist/vendor/maplibre/'+name);
await fs.copyFile('node_modules/maplibre-gl/LICENSE.txt','dist/vendor/maplibre/LICENSE.txt');
