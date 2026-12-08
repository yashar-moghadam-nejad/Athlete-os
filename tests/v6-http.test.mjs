import assert from "node:assert/strict";
import {randomBytes,randomUUID,createHash} from "node:crypto";
import {PrismaClient} from "@prisma/client";
import {datasetNames,registry} from "../src/features/integration/v2/registry.ts";
const db=new PrismaClient();const url=new URL(process.env.DATABASE_URL??"");assert.equal(url.pathname,"/athlete_os_test");assert.ok(["localhost","127.0.0.1","[::1]"].includes(url.hostname));
const origin="http://localhost:3000/api/integration/",users=[],athletes=[],credentials=[];
async function owner(){const u=await db.user.create({data:{email:randomUUID()+"@example.invalid",displayName:"Synthetic V2 HTTP fixture",role:"ATHLETE",passwordHash:"fixture",mustChangePassword:false,athleteProfile:{create:{}}},include:{athleteProfile:true}});users.push(u.id);athletes.push(u.athleteProfile.id);return u;}
async function credential(athleteId,scopes,version="v2",mode="synthetic",overrides={}){
 const token="aos_"+version+"_"+randomBytes(32).toString("base64url");
 const c=await db.integrationCredential.create({data:{athleteId,name:"Synthetic V2 HTTP fixture",tokenHash:createHash("sha256").update(token).digest("hex"),mode,scopes,expiresAt:new Date(Date.now()+3600000),...overrides}});credentials.push(c.id);return {token,id:c.id};
}
async function request(path,token,expected,body){const r=await fetch(origin+path,{method:body===undefined?"GET":"POST",headers:{...(token?{authorization:"Bearer "+token}:{}),...(body===undefined?{}:{"content-type":"application/json"})},body:body===undefined?undefined:JSON.stringify(body),redirect:"manual"});assert.equal(r.status,expected,path);assert.match(r.headers.get("cache-control")??"",/no-store/);const text=await r.text();assert.equal(token?text.includes(token):false,false);return JSON.parse(text);}
const q={dataset:"fit_samples",start_date:"2026-12-01",end_date:"2026-12-01",fields:["ordinal","heartRate"],limit:100};
try{
 const a=await owner(),b=await owner(),aid=a.athleteProfile.id,bid=b.athleteProfile.id;
 const v1=await credential(aid,["activities"],"v1"),v2=await credential(aid,datasetNames.map(d=>registry[d].scope)),limited=await credential(aid,[registry.body_composition.scope]),live=await credential(aid,[registry.body_composition.scope],"v2","live");
 await request("v2/status",null,401);await request("v2/status",v1.token,401);await request("v1/status",v2.token,401);
 const status=await request("v2/status",v2.token,200);assert.equal(status.datasets.length,datasetNames.length);assert.equal(status.live,false);
 const discovery=await request("v2/datasets",limited.token,200);assert.deepEqual(discovery.datasets.map(d=>d.dataset),["body_composition"]);
 await request("v2/datasets/fit_samples",limited.token,403);await request("v2/query",limited.token,403,q);
 const first=await request("v2/query",v2.token,200,q);assert.equal(first.total_results,20000);assert.equal(first.rows[0].ordinal,0);
 const next=await request("v2/query",v2.token,200,{...q,cursor:first.next_cursor});assert.equal(next.rows[0].ordinal,100);
 await request("v2/query",v2.token,400,{...q,fields:["positionLat"]});await request("v2/query",v2.token,400,{...q,athleteId:bid});
 for(let i=0;i<datasetNames.length;i+=40){const descToken=await credential(aid,datasetNames.map(d=>registry[d].scope));for(const d of datasetNames.slice(i,i+40)){const desc=await request("v2/datasets/"+d,descToken.token,200);assert.equal(desc.scope,registry[d].scope);assert.deepEqual(desc.fields.map(f=>f.id),registry[d].fields.map(f=>f.id));}}
 const longDataset="activity_exercise_summaries";
 assert.ok(longDataset.length>24);
 const audit=await db.integrationAccessEvent.findFirst({where:{credentialId:{in:credentials},dataset:longDataset}});
 assert.ok(audit,"Full long dataset name must be persisted in integration access audit");
 await db.bodyAnalysis.createMany({data:[{athleteId:aid,testDate:new Date("2026-12-01"),device:"A",values:{weight:80,notes:"hidden"},createdBy:a.id,updatedBy:a.id},{athleteId:bid,testDate:new Date("2026-12-01"),device:"B",values:{weight:99},createdBy:b.id,updatedBy:b.id}]});
 const manual=await request("v2/query",live.token,200,{...q,dataset:"body_composition",fields:["weight"]});assert.deepEqual(manual.rows,[{weight:80}]);await request("v2/query",live.token,403,q);
 await db.integrationCredential.update({where:{id:v2.id},data:{revokedAt:new Date()}});await request("v2/status",v2.token,401);
 console.log("V6 HTTP: version isolation, scopes, discovery, FIT pagination, privacy, owner isolation and revocation passed");
}finally{
 await db.integrationAccessEvent.deleteMany({where:{credentialId:{in:credentials}}});await db.integrationCredential.deleteMany({where:{id:{in:credentials}}});await db.bodyAnalysis.deleteMany({where:{athleteId:{in:athletes}}});await db.athleteProfile.deleteMany({where:{id:{in:athletes}}});await db.user.deleteMany({where:{id:{in:users}}});await db.$disconnect();
}
