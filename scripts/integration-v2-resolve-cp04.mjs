import {createHash, createHmac} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';

const digest = 'd7e7a5ab4d0d8026efa7576875d14cffb4a37a0e9dbd76215fa3b662b9f9bf8b';
const revision = 'ad8a6eeaf7ed9458fed5694f7cdff54cd0996eaa';
const token = s => s === '[]' ? -1 : /^\[\d+\]$/.test(s) ? Number(s.slice(1,-1)) : s;
const label = parts => parts.map(s => s === -1 ? '[]' : typeof s === 'number' ? '['+s+']' : s).join('.');
const idFor = (key,dataset,parts) => createHmac('sha256',key).update(JSON.stringify(['path',dataset,parts])).digest('hex');
const check = ok => {if (!ok) throw Error('resolution_validation_failed');};

// Only already-disclosed schema names, their structural prefixes/array items,
// and bounded numeric FIT field identifiers may leave the trusted host.
export function resolveFingerprints(report, review, key) {
  check(key.length === 32);
  const candidates = new Map(), pending = new Map();
  const add = (dataset,parts) => candidates.set(JSON.stringify([dataset,parts]),parts);
  for (const group of report.groups) {
    for (const entry of group.paths) {
      if (entry.path_id) {
        const item = pending.get(entry.path_id) ?? {dataset:group.dataset,series:new Set(),count:0};
        check(item.dataset === group.dataset);
        if (group.series !== undefined) item.series.add(group.series);
        item.count++;
        pending.set(entry.path_id,item);
      } else if (typeof entry.path === 'string' && entry.path !== '$') {
        const parts = entry.path.split('.').map(token);
        for (let n=1;n<=parts.length;n++) add(group.dataset,parts.slice(0,n));
        if (entry.types.array>0) add(group.dataset,[...parts,-1]);
      }
    }
  }
  check([...pending.values()].reduce((n,x)=>n+x.count,0)===report.unclassified_paths);
  const decisions=[];
  for (const [id,item] of pending) {
    check(Object.hasOwn(review,id));
    const local=review[id];
    check(local.dataset===item.dataset && Array.isArray(local.segments));
    const parts=local.segments;
    check(idFor(key,item.dataset,parts)===id);
    const candidate=candidates.get(JSON.stringify([item.dataset,parts]));
    const numeric=item.dataset==='fit' && item.series.has(parts[0]) && parts[1]===-1 &&
      typeof parts[2]==='string' && /^(?:0|[1-9]\d{0,2})$/.test(parts[2]) && Number(parts[2])<=255 &&
      (parts.length===3 || (parts.length===4 && parts[3]===-1));
    decisions.push({path_id:id,dataset:item.dataset,observations:item.count,
      safe_path:candidate?label(candidate):numeric?label(parts):null,
      kind:candidate?'known_schema_structure':numeric?'numeric_fit_field':'fingerprint_only',publication:'withheld'});
  }
  return decisions;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    const dir=process.argv[2];
    check(Boolean(dir) && process.argv.length===3);
    const bytes=readFileSync(join(dir,'inventory.json'));
    check(bytes.length===477314 && createHash('sha256').update(bytes).digest('hex')===digest);
    const report=JSON.parse(bytes);
    check(report.registry_revision===revision && report.complete===true && report.section==='all');
    const review=JSON.parse(readFileSync(join(dir,'private-review-map.json'),'utf8'));
    const key=readFileSync(join(dir,'shape.key'));
    const decisions=resolveFingerprints(report,review,key);
    check(decisions.length===15 && report.unclassified_paths===30);
    console.log('CP04_RESOLUTION_BEGIN');
    console.log(JSON.stringify({report_sha256:digest,unique:decisions.length,decisions},null,2));
    console.log('CP04_RESOLUTION_END');
  } catch {
    console.error('CP04_RESOLUTION_FAILED: check the original report directory and retained local files; no private data printed.');
    process.exitCode=2;
  }
}
