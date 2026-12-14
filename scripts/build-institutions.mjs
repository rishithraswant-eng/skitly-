// Builds dist/data/institutions-india.json from AISHE directory exports.
// Usage: node scripts/build-institutions.mjs <colleges.json> [universities.json ...]
// Output: a compact JSON array of [name, "District, State"], deduplicated and sorted.
import fs from 'node:fs';
import path from 'node:path';

const files = process.argv.slice(2);
if (!files.length) {
  console.error('Usage: node scripts/build-institutions.mjs <aishe-export.json> [...]');
  process.exit(1);
}

const pick = (obj, keys) => {
  for (const k of keys) {
    const hit = Object.keys(obj).find(x => x.toLowerCase() === k.toLowerCase());
    if (hit && obj[hit] != null && String(obj[hit]).trim()) return String(obj[hit]).trim();
  }
  return '';
};
const titleCase = s => s.toLowerCase().replace(/\b([a-z])/g, c => c.toUpperCase())
  .replace(/\b(Of|And|The|For|In|At)\b/g, w => w.toLowerCase())
  .replace(/\b(Iit|Nit|Iiit|Iim|Aiims|Bits|Vit|Srm|Kiit|Pg|Bba|Bca|Mba|Mca|Ug|Dr|Ltd)\b/gi, w => w.length <= 3 && w !== 'Dr' ? w.toUpperCase() : w)
  .replace(/^./, c => c.toUpperCase());
const clean = s => s.replace(/^[^A-Za-z0-9(]+|[^A-Za-z0-9)]+$/g, '').replace(/\s+/g, ' ').replace(/\s*,\s*/g, ', ').replace(/^[\d\s.-]+(?=[A-Za-z])/, '').trim();

function rows(data) {
  if (Array.isArray(data)) return data;
  for (const v of Object.values(data || {})) if (Array.isArray(v)) return v;
  return [];
}

const seen = new Map();
for (const file of files) {
  const list = rows(JSON.parse(fs.readFileSync(file, 'utf8')));
  for (const r of list) {
    if (!r || typeof r !== 'object') continue;
    const rawName = pick(r, ['name', 'instituteName', 'institutionName', 'collegeName', 'universityName']);
    if (!rawName) continue;
    const name = clean(rawName === rawName.toUpperCase() ? titleCase(rawName) : rawName);
    const district = pick(r, ['districtName', 'district', 'distName']);
    const state = pick(r, ['stateName', 'state']);
    const place = [district, state].filter(Boolean).map(x => titleCase(x)).join(', ');
    const key = `${name.toLowerCase()}|${place.toLowerCase()}`;
    if (name.length > 2 && !seen.has(key)) seen.set(key, [name, place]);
    // Colleges name their affiliating university: collect those too.
    const uni = pick(r, ['universityName']);
    if (uni) {
      const uName = clean(uni === uni.toUpperCase() ? titleCase(uni) : uni);
      const uKey = `${uName.toLowerCase()}|${state.toLowerCase()}`;
      if (uName.length > 2 && !seen.has(uKey)) seen.set(uKey, [uName, titleCase(state)]);
    }
  }
}

const out = [...seen.values()].sort((a, b) => a[0].localeCompare(b[0]));
const dest = path.join(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '..', 'dist', 'data', 'institutions-india.json');
fs.mkdirSync(path.dirname(dest), { recursive: true });
fs.writeFileSync(dest, '[\n' + out.map(r => JSON.stringify(r)).join(',\n') + '\n]\n');
console.log(`Wrote ${out.length} institutions to ${dest} (${Math.round(fs.statSync(dest).size / 1024)} KB)`);
