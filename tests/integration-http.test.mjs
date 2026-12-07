import assert from "node:assert/strict";
import {randomBytes,randomUUID,createHash} from "node:crypto";
import {PrismaClient} from "@prisma/client";
import {hash} from "argon2";
assert.equal(new URL(process.env.DATABASE_URL??"").pathname,"/athlete_os_test");
const db=new PrismaClient();
const origin="http://localhost:3000",root="/api/integration/v1",date=new Date("2026-12-01T00:00:00Z");
const base={dataset:"activities",start_date:"2026-12-01",end_date:"2026-12-06"};
const password=randomBytes(24).toString("hex"),passwordHash=await hash(password);
const owners=[],users=[],credentials=[];
const makeToken=()=> "aos_v1_"+randomBytes(32).toString("base64url");
async function user(role){
 const u=await db.user.create({data:{email:randomUUID()+"@example.invalid",displayName:"Synthetic integration fixture",role,passwordHash,mustChangePassword:false,
  ...(role==="ATHLETE"?{athleteProfile:{create:{}}}:{})},include:{athleteProfile:true}});
 users.push(u);if(u.athleteProfile)owners.push(u.athleteProfile.id);return u;
}
async function credential(athleteId,overrides={}){
 const token=makeToken();
 const c=await db.integrationCredential.create({data:{athleteId,name:"Synthetic test connection",tokenHash:createHash("sha256").update(token).digest("hex"),
  mode:"synthetic",scopes:["activities"],expiresAt:new Date(Date.now()+3600000),...overrides},select:{id:true}});
 credentials.push(c.id);return {...c,token};
}
async function request(path,token,body,options={}){
 const headers=new Headers(options.headers);
 if(token)headers.set("authorization","Bearer "+token);
 if(body!==undefined)headers.set("content-type","application/json");
 const result=await fetch(origin+root+path,{...options,headers,cache:"no-store",redirect:"manual",
  ...(body!==undefined?{method:"POST",body:typeof body==="string"?body:JSON.stringify(body)}:{})});
 assert.match(result.headers.get("cache-control")??"",/no-store/);
 return result;
}
async function status(path,token,expected,body,options){
 const response=await request(path,token,body,options);
 assert.equal(response.status,expected,"HTTP status for "+path);
 const text=await response.text();
 // Compare only boolean; do not print credential material, even in a failing test.
 assert.equal(token?text.includes(token):false,false,"token leaked");
 return JSON.parse(text);
}
async function signIn(u){
 const jar=new Map();
 const call=async(path,options={})=>{
  const headers=new Headers(options.headers);
  if(jar.size)headers.set("cookie",[...jar].map(([k,v])=>k+"="+v).join("; "));
  if(options.method==="POST")headers.set("origin",origin);
  const r=await fetch(origin+path,{...options,headers,redirect:"manual",cache:"no-store"});
  for(const cookie of r.headers.getSetCookie()){
   const first=cookie.split(";")[0],i=first.indexOf("=");
   if(/max-age=0(?:;|$)/i.test(cookie)||!first.slice(i+1))jar.delete(first.slice(0,i));else jar.set(first.slice(0,i),first.slice(i+1));
  }return r;
 };
 const csrfToken=(await (await call("/api/auth/csrf")).json()).csrfToken;
 const r=await call("/api/auth/callback/credentials",{method:"POST",headers:{"content-type":"application/x-www-form-urlencoded"},body:new URLSearchParams({csrfToken,email:u.email,password,callbackUrl:origin+"/dashboard"})});
 assert.equal(new URL(r.headers.get("location"),origin).pathname,"/dashboard");
 return call;
}
try{
 const a=await user("ATHLETE"),b=await user("ATHLETE"),viewer=await user("VIEWER");
 const aid=a.athleteProfile.id,bid=b.athleteProfile.id;
 await db.viewerAssignment.create({data:{viewerUserId:viewer.id,athleteId:aid}});
 const demo=await credential(aid);
 await status("/status",undefined,401);await status("/status","invalid",401);
 await status("/status",makeToken(),401);
 const expired=await credential(aid,{expiresAt:new Date(Date.now()-1000)});
 const revoked=await credential(aid,{revokedAt:new Date()});
 await status("/status",expired.token,401);await status("/status",revoked.token,401);
 const disabled=await credential(aid,{mode:"live",scopes:[]});
 assert.deepEqual((await status("/datasets",disabled.token,200)).datasets,[]);
 await status("/query",disabled.token,403,base);
 assert.equal((await status("/status",demo.token,200)).source,"synthetic");
 assert.deepEqual((await status("/datasets",demo.token,200)).datasets.map(d=>d.dataset),["activities"]);
 assert.equal((await status("/datasets/activities",demo.token,200)).fields.length,6);
 await status("/datasets/users",demo.token,404);await status("/datasets/recovery",demo.token,403);
 await status("/query",demo.token,403,{...base,dataset:"recovery"});
 await status("/query",demo.token,400,{...base,fields:["data"]});
 await status("/query",demo.token,400,{...base,athleteId:bid});
 await status("/query",demo.token,400,{...base,start_date:"2026-02-31"});
 await status("/query",demo.token,400,{...base,filters:[{field:"distance_km",op:"eq",value:"0 OR 1=1"}]});
 await status("/query",demo.token,400,{...base,limit:51});
 await status("/query",demo.token,413,"x".repeat(17000));
 const q=await status("/query",demo.token,200,{...base,aggregations:[{op:"count"},{op:"sum",field:"distance_km"}],group_by:["sport"],limit:1});
 assert.deepEqual(q.rows,[{sport:"running",count:3,sum_distance_km:24}]);assert.equal(q.truncated,true);
 const injection=await status("/query",demo.token,200,{...base,filters:[{field:"sport",op:"eq",value:"' OR 1=1 --"}]});
 assert.equal(injection.matched,0);
 // Live-mode authorization and projection are exercised exclusively with disposable fictional records.
 const live=await credential(aid,{mode:"live",scopes:["activities","daily_health","recovery","body_composition","competitions"],garminConfirmedAt:new Date()});
 const marker="never-return-private-fixture";
 for(const id of [aid,bid])await db.garminConnection.create({data:{athleteId:id}});
 const common={date,observedAt:new Date(),sourceHash:"a".repeat(64)};
 await db.garminRecord.createMany({data:[
  {...common,athleteId:aid,dataset:"activity",sourceKey:"1",occurredAt:new Date("2026-11-30T21:00:00Z"),groupKey:"running",distance:8000,duration:3000,data:{averageHR:143,privateNote:marker,gpsTrack:[[1,2]]}},
  {...common,athleteId:aid,dataset:"activity",sourceKey:"2",parentId:"1",distance:99999,data:{}},
  {...common,athleteId:aid,dataset:"activity",sourceKey:"3",occurredAt:new Date("2026-12-01T21:00:00Z"),groupKey:"gym",typeKey:"strength_training",duration:1200,data:{}},
  {...common,athleteId:bid,dataset:"activity",sourceKey:"other-athlete",distance:99999,data:{}},
  {...common,athleteId:aid,dataset:"health",sourceKey:"2026-12-01",data:{totalSteps:0,activeKilocalories:500,bmrKilocalories:1800,totalKilocalories:2310,privateNote:marker}},
  {...common,athleteId:aid,dataset:"fitness",sourceKey:"generic:2026-12-01",data:{vo2MaxPreciseValue:44.2,vo2MaxValue:44}},
  {...common,athleteId:aid,dataset:"fitness",sourceKey:"cycling:2026-12-01",data:{vo2MaxValue:99}},
  {...common,athleteId:aid,dataset:"sleep",sourceKey:"55",data:{sleepTimeSeconds:27060}},
  {...common,athleteId:aid,dataset:"hrv",sourceKey:"2026-12-01",data:{hrvSummary:{lastNightAvg:47}}},
  {...common,athleteId:aid,dataset:"heart",sourceKey:"2026-12-01",data:{restingHeartRate:56}},
 ]});
 await db.bodyAnalysis.create({data:{athleteId:aid,testDate:date,device:"Synthetic BIA",values:{weight:80,pbf:20,slm:65,notes:marker},createdBy:a.id,updatedBy:a.id}});
 await db.bodyAnalysis.create({data:{athleteId:bid,testDate:date,device:"Synthetic BIA",values:{weight:999},createdBy:b.id,updatedBy:b.id}});
 await db.race.create({data:{athleteId:aid,name:"Synthetic 10K",raceType:"RUNNING",raceDate:date,distanceM:10000,notes:marker,createdBy:a.id,updatedBy:a.id}});
 const activities=await status("/query",live.token,200,base);
 assert.deepEqual(activities.rows,[
  {date:"2026-12-01",id:"1",sport:"running",distance_km:8,duration_min:50,avg_hr_bpm:143},
  {date:"2026-12-02",id:"3",sport:"strength",distance_km:null,duration_min:20,avg_hr_bpm:null}]);
 assert.equal(JSON.stringify(activities).includes(marker),false);
 assert.equal(activities.live,true);assert.ok(activities.freshness.latest_observed_at);
 const health=await status("/query",live.token,200,{...base,dataset:"daily_health"});
 assert.deepEqual(health.rows,[{date:"2026-12-01",steps:0,active_kcal:500,resting_kcal:1800,total_kcal:2310,running_vo2_max:44.2}]);
 const recovery=await status("/query",live.token,200,{...base,dataset:"recovery"});
 assert.deepEqual(recovery.rows,[{date:"2026-12-01",sleep_min:451,hrv_ms:47,resting_hr_bpm:56}]);
 const body=await status("/query",live.token,200,{...base,dataset:"body_composition"});
 assert.deepEqual(body.rows,[{date:"2026-12-01",weight_kg:80,body_fat_pct:20,skeletal_muscle_kg:null}]);
 const races=await status("/query",live.token,200,{...base,dataset:"competitions"});
 assert.deepEqual(races.rows,[{date:"2026-12-01",event:"Synthetic 10K",sport:"running",distance_km:10,status:"planned"}]);
 for(const x of [health,recovery,body,races])assert.equal(JSON.stringify(x).includes(marker),false);
 const other=await credential(bid,{mode:"live",scopes:["body_composition"]});
 assert.deepEqual((await status("/query",other.token,200,{...base,dataset:"body_composition"})).rows,[{date:"2026-12-01",weight_kg:999,body_fat_pct:null,skeletal_muscle_kg:null}]);
 await db.integrationCredential.update({where:{id:demo.id},data:{requests:60,windowStart:new Date()}});
 await status("/query",demo.token,429,base);
 await db.integrationCredential.update({where:{id:demo.id},data:{requests:60,windowStart:new Date(Date.now()-61000)}});
 await status("/query",demo.token,200,base);
 // Expensive ranges fail closed; aggregation must not quietly use a partial sample.
 await db.garminRecord.createMany({data:Array.from({length:4097},(_,i)=>({...common,athleteId:aid,dataset:"activity",sourceKey:"dense-"+i,date:new Date("2026-12-03T00:00:00Z"),data:{}}))});
 await status("/query",live.token,413,{...base,aggregations:[{op:"count"}]});
 await db.garminRecord.deleteMany({where:{athleteId:aid,sourceKey:{startsWith:"dense-"}}});
 await db.integrationCredential.update({where:{id:live.id},data:{revokedAt:new Date()}});
 await status("/query",live.token,401,base);
 const ownerRequest=await signIn(a),viewerRequest=await signIn(viewer);
 const ownerSettings=await ownerRequest("/settings"),viewerSettings=await viewerRequest("/settings");
 assert.equal(ownerSettings.status,200);assert.equal(viewerSettings.status,200);
 const ownerHtml=await ownerSettings.text(),viewerHtml=await viewerSettings.text();
 assert.equal(ownerHtml.includes("اتصال هوش مصنوعی"),true);assert.equal(viewerHtml.includes("اتصال هوش مصنوعی"),false);
 assert.equal(ownerHtml.includes(demo.token),false);
 assert.equal((await ownerRequest(root+"/status")).status,401);
 await db.user.update({where:{id:b.id},data:{isActive:false}});
 await status("/status",other.token,401);
 // Exercise owner issuance and emergency revocation in the actual hydrated UI.
 if(process.env.GARMIN_PLAYWRIGHT_MODULE&&process.env.GARMIN_CHROMIUM_PATH){
  const {chromium}=await import(process.env.GARMIN_PLAYWRIGHT_MODULE);
  const browser=await chromium.launch({executablePath:process.env.GARMIN_CHROMIUM_PATH,args:["--no-sandbox"]});
  try{
   const page=await browser.newPage();
   await page.goto(origin+"/login");
   await page.getByLabel("نام کاربری یا ایمیل").fill(a.email);
   await page.getByLabel("رمز عبور",{exact:true}).fill(password);
   await page.getByRole("button",{name:"ورود به حساب",exact:true}).click();
   await page.waitForURL(origin+"/dashboard");
   await page.goto(origin+"/settings");
   await page.locator("summary").filter({hasText:"اتصال هوش مصنوعی"}).click();
   await page.locator("summary").filter({hasText:"ایجاد اتصال جدید"}).click();
   const form=page.locator("form").filter({has:page.locator('select[name="mode"]')});
   await form.locator('input[name="name"]').fill("Synthetic UI fixture");
   await form.locator('input[name="activities"]').check();
   await form.getByRole("button",{name:"ایجاد کلید اتصال"}).click();
   const field=page.locator('section[aria-label="کلید اتصال"] input');
   await field.waitFor({state:"visible"});
   const issued=await field.inputValue();
   assert.equal(/^aos_v1_[A-Za-z0-9_-]{43}$/.test(issued),true);
   const saved=await db.integrationCredential.findFirst({where:{athleteId:aid,name:"Synthetic UI fixture"},select:{id:true,tokenHash:true,scopes:true,mode:true}});
   assert.ok(saved);credentials.push(saved.id);
   assert.equal(saved.tokenHash===createHash("sha256").update(issued).digest("hex"),true);
   assert.deepEqual(saved.scopes,["activities"]);assert.equal(saved.mode,"synthetic");
   await status("/status",issued,200);
   await page.reload();
   await page.locator("summary").filter({hasText:"اتصال هوش مصنوعی"}).click();
   await page.getByRole("button",{name:"قطع اضطراری همه اتصال‌ها",exact:true}).click();
   await page.getByRole("dialog").getByRole("button",{name:"قطع اضطراری همه اتصال‌ها",exact:true}).click();
   await page.waitForURL(u=>u.pathname==="/settings"&&u.searchParams.get("result")==="ok");
   await status("/status",issued,401);await status("/status",demo.token,401);
  }finally{await browser.close();}
 }
 const events=await db.integrationAccessEvent.findMany({where:{credentialId:{in:credentials}},select:{operation:true,outcome:true,dataset:true}});
 assert.ok(events.some(e=>e.outcome==="denied"));assert.ok(events.some(e=>e.outcome==="invalid"));assert.ok(events.some(e=>e.operation==="query"&&e.outcome==="ok"));
 const audit=JSON.stringify(events);assert.equal(audit.includes(marker),false);assert.equal(audit.includes(demo.token),false);
 console.log("Synthetic integration HTTP authorization, projection, audit, null semantics, isolation and budgets passed");
}finally{
 await db.integrationAccessEvent.deleteMany({where:{credentialId:{in:credentials}}});
 await db.integrationCredential.deleteMany({where:{id:{in:credentials}}});
 await db.viewerAssignment.deleteMany({where:{athleteId:{in:owners}}});
 await db.garminRecord.deleteMany({where:{athleteId:{in:owners}}});
 await db.garminConnection.deleteMany({where:{athleteId:{in:owners}}});
 await db.bodyAnalysis.deleteMany({where:{athleteId:{in:owners}}});
 await db.race.deleteMany({where:{athleteId:{in:owners}}});
 await db.athleteProfile.deleteMany({where:{id:{in:owners}}});
 await db.user.deleteMany({where:{id:{in:users.map(u=>u.id)}}});
 await db.$disconnect();
}
