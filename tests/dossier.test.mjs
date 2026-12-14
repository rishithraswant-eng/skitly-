import test from 'node:test';
import assert from 'node:assert/strict';
import {extractDossier} from '../enrichment.mjs';
const page=text=>({url:'https://example.org/event',text,links:[]});
test('accommodation distinguishes explicit absence, charges and missing information',()=>{
 assert.equal(extractDossier(page('Accommodation is not provided.')).fields.accommodation.status,'not_provided');
 assert.equal(extractDossier(page('Accommodation is provided for INR 500 per night.')).fields.accommodation.status,'paid');
 assert.equal(extractDossier(page('Free accommodation is provided.')).fields.accommodation.status,'provided');
 assert.equal(extractDossier(page('Build something useful.')).fields.accommodation.status,'not_stated');
 assert.equal(extractDossier(page('Accommodation will be announced later.')).fields.accommodation.status,'not_stated');
});
test('dossier keeps published requirements and excludes related event facts',()=>{
 const d=extractDossier(page('# Example\n## Submission Requirements\nSubmit your repository and a three-minute demo.\n## Eligibility\nStudents only.\n## Related Opportunities\nFree accommodation is provided.'));
 assert.match(d.fields.submissions,/three-minute demo/);
 assert.match(d.fields.eligibility,/Students only/);
 assert.equal(d.fields.accommodation.status,'not_stated');
 assert.equal(d.fields.judging,null);
 assert.equal(d.source_url,'https://example.org/event');
});
