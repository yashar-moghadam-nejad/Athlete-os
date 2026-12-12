import test from 'node:test';
import assert from 'node:assert/strict';
import {createHmac} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {resolveFingerprints} from '../scripts/integration-v2-resolve-cp04.mjs';

test('CP-04 resolver only emits reviewed schema candidates and bounded FIT identifiers', () => {
  const key=Buffer.alloc(32,42), review={};
  const entry=(dataset,segments)=>{
    const path_id=createHmac('sha256',key).update(JSON.stringify(['path',dataset,segments])).digest('hex');
    review[path_id]={dataset,segments};
    return {path_id,types:{number:1}};
  };
  const secret=entry('fit',['recordMesgs',-1,'secret-private-key-name']);
  const numeric=entry('fit',['recordMesgs',-1,'143']);
  const item=entry('fit',['timeInZoneMesgs',-1,'timeInHrZone',-1]);
  const parent=entry('sleep',['sleepScores','overall']);
  const large=entry('fit',['recordMesgs',-1,'123456789']);
  const report={unclassified_paths:6,groups:[
    {dataset:'fit',series:'recordMesgs',paths:[secret,numeric,large]},
    {dataset:'fit',series:'timeInZoneMesgs',paths:[{path:'timeInZoneMesgs.[].timeInHrZone',types:{array:1}},item]},
    {dataset:'fit',paths:[secret]},
    {dataset:'sleep',paths:[{path:'sleepScores.overall.value',types:{number:1}},parent]},
  ]};
  const result=resolveFingerprints(report,review,key);
  const byId=new Map(result.map(row=>[row.path_id,row]));
  assert.equal(result.length,5);
  assert.equal(byId.get(secret.path_id).observations,2);
  assert.equal(byId.get(secret.path_id).safe_path,null);
  assert.equal(byId.get(large.path_id).safe_path,null);
  assert.equal(byId.get(numeric.path_id).safe_path,'recordMesgs.[].143');
  assert.equal(byId.get(item.path_id).safe_path,'timeInZoneMesgs.[].timeInHrZone.[]');
  assert.equal(byId.get(parent.path_id).safe_path,'sleepScores.overall');
  assert.ok(result.every(row=>row.publication==='withheld'));
  assert.ok(!JSON.stringify(result).includes('secret-private-key-name'));
  assert.ok(!JSON.stringify(result).includes('123456789'));
  assert.throws(()=>resolveFingerprints(report,review,Buffer.alloc(32,43)));
  assert.throws(()=>resolveFingerprints(report,{},key));
});

test('CP-04 evidence manifest accounts for all observations without private schema or values', () => {
  const m=JSON.parse(readFileSync(new URL('../docs/v6-integration-api-v2/production-reconciliation.json',import.meta.url),'utf8'));
  const r=m.report;
  assert.equal(r.integrity_verified,true);
  assert.equal(r.path_observations,Object.values(m.observation_classifications).reduce((a,b)=>a+b,0));
  assert.equal(r.unique_unclassified_fingerprints,new Set(m.fingerprint_decisions.map(d=>d.path_id)).size);
  assert.equal(r.unclassified_observations,m.fingerprint_decisions.reduce((n,d)=>n+d.observations.length,0));
  assert.ok(m.fingerprint_decisions.every(d=>/^[a-f0-9]{64}$/.test(d.path_id) && d.publication==='withheld' && d.observations.length===2));
  assert.equal(r.projection_type_conflicts,m.type_conflicts.reduce((n,d)=>n+d.surfaces.length,0));
  assert.equal(m.surface_counts.records+m.surface_counts.fit_records,Object.values(m.canonical_counts).reduce((a,b)=>a+b,0));
  const {fit,heart,hrv,detail}=m.sample_counts;
  assert.equal(m.surface_counts.samples,fit+heart+hrv+detail);
});


test('all CP-04 fingerprints map to stable non-public registry entries', async () => {
  const {fieldMatrix}=await import('../scripts/integration-v2-coverage.mjs');
  const matrix=fieldMatrix();
  const m=JSON.parse(readFileSync(new URL('../docs/v6-integration-api-v2/production-reconciliation.json',import.meta.url),'utf8'));
  const source=JSON.parse(readFileSync(new URL('../docs/v6-integration-api-v2/production-paths.json',import.meta.url),'utf8'));
  assert.equal(m.resolved_counts.unresolved_path_identities,0);
  assert.equal(Object.values(source.datasets).flat().length,15);
  for(const d of m.fingerprint_decisions) {
    assert.equal(d.resolution,'operator_hmac_verified');
    assert.ok(['internal','private','unverified'].includes(d.classification));
    const matches=matrix[d.dataset].filter(row=>row.path===d.safe_path);
    assert.deepEqual(matches,[{path:d.safe_path,classification:d.classification,reason:d.reason}]);
  }
});
