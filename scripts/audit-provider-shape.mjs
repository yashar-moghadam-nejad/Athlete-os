// Owner/operator only; no HTTP route. Read normalized payloads inside a local
// read-only transaction and write field paths/types/counts, never payload values.
import pg from "pg";
import {writeFileSync,readFileSync} from "node:fs";
import {createHash} from "node:crypto";
import {pathToFileURL} from "node:url";
import {classifyCollectedShapes} from "../src/features/garmin/provider-shape.mjs";
import {collectStoredShapes} from "./provider-shape-collect.mjs";
function classifyReport(collection){
 const report=classifyCollectedShapes(collection);
 const contract=readFileSync(new URL("../src/features/garmin/provider-shape-contract.mjs",import.meta.url));
 return {...report,contract_git_blob:createHash("sha1").update("blob "+contract.length+"\0").update(contract).digest("hex")};
}
export async function auditStoredShapes(client,athleteId,options){return classifyReport(await collectStoredShapes(client,athleteId,options));}
async function main(){
 if(process.argv.length===4&&process.argv[2]==="--classify"){
  try{const bytes=readFileSync(process.argv[3]);if(bytes.length>33554432)throw Error("report too large");const report=classifyReport(JSON.parse(bytes));const output=process.argv[3]+".classified.json",serialized=JSON.stringify(report,null,2)+"\n";writeFileSync(output,serialized,{flag:"wx",mode:0o600});console.log(JSON.stringify({event:"local_provider_shape_audit",output,report_sha256:createHash("sha256").update(serialized).digest("hex"),contract_git_blob:report.contract_git_blob,audited_at:report.audited_at,complete:report.complete,review_required:report.review_required,rows_scanned:report.rows_scanned,fit_sample_coverage_mismatches:report.fit_sample_coverage_mismatches,...report.summary}));if(report.review_required)process.exitCode=2;}catch{console.error("Local classification failed; no path or value logged.");process.exitCode=1;}
  return;
 }
 if(process.getuid?.()!==0||process.argv.length!==3||process.argv[2]!=="--confirm-local-audit"){console.error("Root operator only; explicit local audit confirmation required.");process.exitCode=1;return;}
 const client=new pg.Client({connectionString:process.env.DATABASE_URL,connectionTimeoutMillis:5000});
 try{
  await client.connect();
  const result=await client.query("SELECT a.id FROM athlete_profiles a JOIN users u ON a.user_id=u.id WHERE u.role='ATHLETE' AND u.is_active LIMIT 2");
  if(result.rows.length!==1)throw Error("single athlete required");
  const report=await auditStoredShapes(client,result.rows[0].id);
  const output="/tmp/athlete-v6-provider-shape-"+Date.now()+".json";
  const serialized=JSON.stringify(report,null,2)+"\n";
  writeFileSync(output,serialized,{flag:"wx",mode:0o600});
  console.log(JSON.stringify({event:"local_provider_shape_audit",output,report_sha256:createHash("sha256").update(serialized).digest("hex"),contract_git_blob:report.contract_git_blob,audited_at:report.audited_at,complete:report.complete,review_required:report.review_required,rows_scanned:report.rows_scanned,fit_sample_coverage_mismatches:report.fit_sample_coverage_mismatches,...report.summary}));
  if(report.review_required)process.exitCode=2;
 }catch{console.error("Local provider shape audit failed; no payload or credentials logged.");process.exitCode=1;}
 finally{await client.end();}
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)await main();
