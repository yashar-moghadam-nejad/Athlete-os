// Ensure portable operator artifact stays consistent with authoritative contract and classifier.
import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {createHash} from "node:crypto";
import {sourceShapeContract as original} from "../src/features/garmin/provider-shape-contract.mjs";
import {classifyCollectedShapes as classifyOriginal} from "../src/features/garmin/provider-shape.mjs";
import {sourceShapeContract as portable,classifyCollectedShapes as classifyPortable,contractGitBlob} from "./provider-shape-classify-portable.mjs";
test("portable audit contract preserves every authoritative type and status",()=>{
 const b=readFileSync(new URL("../src/features/garmin/provider-shape-contract.mjs",import.meta.url));
 assert.equal(contractGitBlob,createHash("sha1").update("blob "+b.length+"\0").update(b).digest("hex"));
 const compact=a=>a.map(([d,p,k,s])=>[d,p,[...k].sort(),s]);
 assert.deepEqual(compact(portable),compact(original));
 const report={version:1,audited_at:"2026-12-07T00:00:00Z",complete:true,rows_scanned:original.length,fit_sample_coverage_mismatches:0,findings:original.map(([dataset,path,types])=>({dataset,path,types,occurrences:1}))};
 assert.deepEqual(classifyPortable(report),classifyOriginal(report));
});
