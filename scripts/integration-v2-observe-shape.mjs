import {createHmac,randomBytes} from "node:crypto";
import {fieldMatrix} from "./integration-v2-coverage.mjs";

// Takes one bounded local JSON envelope {dataset, payload}. It has no database
// credentials or transport. Keep the optional fingerprint key within the trusted system.
const maxBytes=2*1024*1024, maxNodes=40_000, maxDepth=24;
const chunks=[];
let bytes=0;
try {
  for await (const chunk of process.stdin) {
    bytes+=chunk.length;
    if(bytes>maxBytes) throw Error();
    chunks.push(chunk);
  }
  const input=JSON.parse(Buffer.concat(chunks).toString("utf8"));
  const matrix=fieldMatrix();
  if(!Object.hasOwn(matrix,input.dataset)||input.dataset==="relational") throw Error();
  const known=new Map(matrix[input.dataset].map(row=>[row.path,row.classification]));
  const key=process.env.AOS_V2_SHAPE_FINGERPRINT_KEY || randomBytes(32);
  const knownPaths=new Map(),unknown=new Map();
  let visited=0;
  function walk(value,path,depth) {
    if(++visited>maxNodes || depth>maxDepth) throw Error();
    const type=value===null?"null":Array.isArray(value)?"array":typeof value;
    if(path.length) {
      const field=path.join(".");
      const classification=known.get(field);
      if(classification) knownPaths.set(field,{path:field,classification});
      else {
        const fingerprint=createHmac("sha256",key).update(JSON.stringify(path)).digest("hex");
        unknown.set(fingerprint,{fingerprint,type});
      }
    }
    if(type==="array") for(const item of value) walk(item,[...path,"[]"],depth+1);
    else if(type==="object") for(const [segment,child] of Object.entries(value)) walk(child,[...path,segment],depth+1);
  }
  walk(input.payload,[],0);
  process.stdout.write(JSON.stringify({dataset:input.dataset,complete:true,known:[...knownPaths.values()],unclassified:[...unknown.values()]})+"\n");
  if(unknown.size) process.exitCode=2;
} catch {
  process.stderr.write("Invalid or oversized local shape input. No payload was emitted.\n");
  process.exitCode=1;
}
