import assert from "node:assert/strict";
import { randomUUID,randomBytes } from "node:crypto";
import { PrismaClient } from "@prisma/client";
import { argon2id,hash } from "argon2";
import { today,weekStart,plus,jalali } from "../src/lib/dates.ts";
const db=new PrismaClient(),origin="http://localhost:3000";
assert.equal(new URL(process.env.DATABASE_URL??"").pathname,"/athlete_os_test");
function browser(){
  const jar=new Map();
  return async (path,options={})=>{
    const headers=new Headers(options.headers);
    if(jar.size)headers.set("cookie",[...jar].map(([k,v])=>k+"="+v).join("; "));
    if(options.method==="POST")headers.set("origin",origin);
    const r=await fetch(origin+path,{...options,headers,redirect:"manual",cache:"no-store"});
    for(const c of r.headers.getSetCookie()){const p=c.split(";")[0],i=p.indexOf("="),k=p.slice(0,i),v=p.slice(i+1);if(!v||/max-age=0(?:;|$)/i.test(c))jar.delete(k);else jar.set(k,v);}
    return r;
  };
}
async function login(request,email,password){
  const csrf=(await (await request("/api/auth/csrf")).json()).csrfToken;
  const r=await request("/api/auth/callback/credentials",{method:"POST",headers:{"content-type":"application/x-www-form-urlencoded"},body:new URLSearchParams({csrfToken:csrf,email,password,callbackUrl:origin+"/dashboard"})});
  assert.equal(new URL(r.headers.get("location"),origin).pathname,"/dashboard");
}
function actionId(html,marker){
  const forms=[...html.matchAll(/<form\b[^>]*>[\s\S]*?<\/form>/g)];
  const found=forms.find(x=>x[0].includes(marker));
  assert.ok(found,"form missing: "+marker);
  const id=found[0].match(/name="(\$ACTION_ID_[a-f0-9]+)"/)?.[1];
  assert.ok(id,"missing action id");return id;
}
async function loadAction(request,path,marker){
  const r=await request(path);assert.equal(r.status,200,"GET "+path);
  return actionId(await r.text(),marker);
}
async function submit(request,path,id,fields){
  const f=new FormData();f.set(id,"");for(const [k,v] of Object.entries(fields))f.set(k,String(v));
  const r=await request(path,{method:"POST",body:f});
  assert.ok([302,303,307,308].includes(r.status),"POST "+path+" status "+r.status);
  return new URL(r.headers.get("location"),origin);
}
function result(url,expected){assert.equal(url.searchParams.get("result"),expected);}
try {
  const password=randomBytes(24).toString("hex"),passwordHash=await hash(password,{type:argon2id,memoryCost:19456,timeCost:2,parallelism:1});
  const athlete=await db.user.create({data:{email:"mvp-a-"+randomUUID()+"@example.invalid",displayName:"Test athlete",role:"ATHLETE",passwordHash,mustChangePassword:false,athleteProfile:{create:{}}},include:{athleteProfile:true}});
  const coach=await db.user.create({data:{email:"mvp-c-"+randomUUID()+"@example.invalid",displayName:"Test coach",role:"COACH",passwordHash,mustChangePassword:false}});
  const aid=athlete.athleteProfile.id;
  await db.coachAssignment.create({data:{athleteId:aid,coachUserId:coach.id}});
  const a=browser(),c=browser();await login(a,athlete.email,password);await login(c,coach.email,password);
  const now=today(),week=weekStart(now),next=plus(week,7),past=plus(week,-7);
  const training="/training?week="+week,races="/races";
  const ta=await loadAction(a,training,'name="operation" value="create"');
  const tc=await loadAction(c,training,'name="operation" value="create"');
  const create={operation:"create",week,date:jalali(now),calendar:"persian",slot:"AM",sport:"RUNNING",trainingType:"Synthetic run",unit:"km",duration:"40",distance:"5.5",notes:"Synthetic full detail note",intensity:"Synthetic target intensity"};
  result(await submit(a,training,ta,{...create,sport:""}),"invalid");
  for(const oldSport of ["REST","OTHER","MOBILITY","RECOVERY"])result(await submit(a,training,ta,{...create,sport:oldSport}),"invalid");
  result(await submit(a,training,ta,create),"ok");result(await submit(c,training,tc,{...create,trainingType:"Coach second run"}),"ok");
  const trainingHtml=await (await a(training)).text();assert.ok(!trainingHtml.includes('name="title"'));
  const cards=[...trainingHtml.matchAll(/<button\b[^>]*class="session-card session-card-trigger"[^>]*>[\s\S]*?<\/button>/g)].map(m=>m[0]);
  assert.equal(cards.length,2);assert.ok(cards.every(card=>card.includes('aria-haspopup="dialog"')&&!card.includes("Synthetic full detail note")&&!card.includes("Synthetic target intensity")));
  const rows=await db.trainingSession.findMany({where:{athleteId:aid},orderBy:{trainingType:"asc"}});
  assert.equal(rows.length,2);assert.ok(rows.every(x=>x.targetDistanceM===5500));
  assert.ok(rows.every(x=>x.title==="دویدن"));
  const one=rows[0];
  // Coach writes one structured running plan; athlete can read but cannot modify it.
  const coachTrainingHtml=await (await c(training)).text();
  const workoutId=actionId(coachTrainingHtml,'name="operation" value="saveWorkout"');
  const runningPlan={sport:"RUNNING",blocks:[
    {name:"Warm-up",durationMin:10,speedKph:7,repeatCount:1,restSeconds:null,intensity:"Zone 2"},
    {name:"Intervals",durationMin:4,speedKph:12,repeatCount:4,restSeconds:120,intensity:"Zone 4"},
    {name:"Cool-down",durationMin:5,speedKph:6,repeatCount:1,restSeconds:null,intensity:null}
  ]};
  const planFields={operation:"saveWorkout",week,sessionId:one.id,version:"",content:JSON.stringify(runningPlan),notes:"Synthetic coach instructions"};
  result(await submit(c,training,workoutId,planFields),"ok");
  const savedPlan=await db.workoutPlan.findUniqueOrThrow({where:{trainingSessionId:one.id}});
  assert.equal(savedPlan.version,0);assert.equal(savedPlan.content.blocks[1].speedKph,12);
  assert.equal(savedPlan.content.blocks[1].repeatCount,4);
  const planPage=await (await a(training)).text();
  assert.ok(planPage.includes("برنامه مربی ثبت شده")&&planPage.includes("Synthetic coach instructions")&&planPage.includes("Warm-up")&&planPage.includes("Pace"));
  const deniedPlan=await submit(a,training,workoutId,planFields);
  assert.equal(deniedPlan.pathname,"/settings");assert.equal(deniedPlan.searchParams.get("access"),"denied");
  result(await submit(c,training,workoutId,{...planFields,version:"0",content:JSON.stringify({...runningPlan,blocks:[{...runningPlan.blocks[0],speedKph:0}]})}),"invalid");
  const updatedRunningPlan={...runningPlan,blocks:[{...runningPlan.blocks[0],speedKph:8}]};
  result(await submit(c,training,workoutId,{...planFields,version:"0",content:JSON.stringify(updatedRunningPlan)}),"ok");
  const updatedPlan=await db.workoutPlan.findUniqueOrThrow({where:{trainingSessionId:one.id}});
  assert.equal(updatedPlan.version,1);assert.deepEqual(updatedPlan.content,updatedRunningPlan);
  result(await submit(c,training,workoutId,{...planFields,version:"0"}),"conflict");
  // Copying a session also creates an independent copy of its coach plan.
  const copiedDate=plus(next,14);
  result(await submit(a,training,ta,{operation:"copy",week,id:one.id,version:one.version,destination:jalali(copiedDate),calendar:"persian",slot:"PM"}),"ok");
  const copiedSession=await db.trainingSession.findFirstOrThrow({where:{athleteId:aid,trainingDate:new Date(copiedDate+"T00:00:00Z")}});
  const copiedPlan=await db.workoutPlan.findUniqueOrThrow({where:{trainingSessionId:copiedSession.id}});
  assert.notEqual(copiedPlan.id,savedPlan.id);assert.equal(copiedPlan.version,0);assert.deepEqual(copiedPlan.content,updatedRunningPlan);assert.equal(copiedPlan.notes,updatedPlan.notes);
  result(await submit(a,training,ta,{operation:"delete",week,id:copiedSession.id,version:copiedSession.version,confirmed:"yes"}),"ok");
  assert.equal(await db.workoutPlan.count({where:{trainingSessionId:copiedSession.id}}),0);
  // A session with a plan cannot silently change sport and orphan mismatched instructions.
  result(await submit(a,training,ta,{...create,operation:"edit",id:one.id,version:one.version,sport:"CYCLING"}),"planExists");
  // Test discipline-specific fields without affecting the main week-copy fixture.
  for(const [discipline,unit,distance,expected,content] of [
    ["SWIMMING","km","500",500,{sport:"SWIMMING",blocks:[{name:"Freestyle",repeatCount:8,distanceM:100,restSeconds:30,stroke:"Freestyle"}]}],
    ["CYCLING","m","20",20000,{sport:"CYCLING",blocks:[{name:"Endurance",durationMin:60,speedKph:25,repeatCount:1,restSeconds:null,intensity:"Zone 2"}]}],
    ["STRENGTH","km","999",null,{sport:"STRENGTH",groups:[{sets:3,restSeconds:60,exercises:[{name:"Squat",reps:"10"},{name:"RDL",reps:"12"},{name:"Calf Raise",reps:"15"}]}]}]
  ]){
    result(await submit(a,training,ta,{...create,sport:discipline,date:jalali(next),unit,distance}),"ok");
    const extra=await db.trainingSession.findFirstOrThrow({where:{athleteId:aid,sport:discipline}});
    assert.equal(extra.targetDistanceM,expected);
    result(await submit(c,training,workoutId,{operation:"saveWorkout",week,sessionId:extra.id,version:"",content:JSON.stringify(content),notes:"Discipline test"}),"ok");
    const extraPlan=await db.workoutPlan.findUniqueOrThrow({where:{trainingSessionId:extra.id}});
    assert.equal(extraPlan.content.sport,discipline);
    if(discipline==="STRENGTH")assert.equal(extraPlan.content.groups[0].exercises.length,3);
    result(await submit(a,training,ta,{operation:"delete",week,id:extra.id,version:extra.version,confirmed:"yes"}),"ok");
    assert.equal(await db.workoutPlan.count({where:{trainingSessionId:extra.id}}),0);
  }
  result(await submit(a,training,ta,{...create,operation:"edit",id:one.id,version:one.version,trainingType:"Edited",slot:"PM"}),"ok");
  assert.equal((await db.trainingSession.findUniqueOrThrow({where:{id:one.id}})).title,one.title);
  result(await submit(c,training,tc,{...create,operation:"edit",id:one.id,version:one.version,trainingType:"Stale"}),"conflict");
  result(await submit(a,training,ta,{...create,date:jalali(past)}),"past");
  const pastRow=await db.trainingSession.create({data:{athleteId:aid,trainingDate:new Date(past+"T00:00:00Z"),slot:"AM",sport:"REST",title:"Past rest",createdBy:athlete.id,updatedBy:athlete.id}});
  result(await submit(a,training,ta,{...create,operation:"delete",id:pastRow.id,version:0,confirmed:"yes"}),"past");
  result(await submit(a,training,ta,{operation:"copy",week,id:pastRow.id,version:0,destination:jalali(now),calendar:"persian",slot:"PM"}),"ok");
  const weekCopy={operation:"copyWeek",week,source:week,destination:jalali(next),calendar:"persian"};
  const outcomes=await Promise.all([submit(a,training,ta,weekCopy),submit(c,training,tc,weekCopy)]);
  assert.deepEqual(outcomes.map(x=>x.searchParams.get("result")).sort(),["nonempty","ok"]);
  assert.equal(await db.trainingSession.count({where:{athleteId:aid,trainingDate:{gte:new Date(next+"T00:00:00Z"),lte:new Date(plus(next,6)+"T00:00:00Z")}}}),3);
  const copiedWeekPlans=await db.workoutPlan.findMany({where:{trainingSession:{athleteId:aid,trainingDate:{gte:new Date(next+"T00:00:00Z"),lte:new Date(plus(next,6)+"T00:00:00Z")}}}});assert.equal(copiedWeekPlans.length,1);assert.notEqual(copiedWeekPlans[0].id,savedPlan.id);assert.equal(copiedWeekPlans[0].version,0);assert.deepEqual(copiedWeekPlans[0].content,updatedRunningPlan);assert.equal(copiedWeekPlans[0].notes,updatedPlan.notes);
  const ra=await loadAction(a,races,'name="operation" value="create"'),rc=await loadAction(c,races,'name="operation" value="create"');
  const race={operation:"create",name:"Synthetic race A",type:"RUNNING",date:jalali(next),calendar:"persian",registration:"REGISTERED",status:"PLANNED",unit:"km",distance:"21",target:"02:00:00"};
  result(await submit(a,races,ra,race),"ok");result(await submit(c,races,rc,{...race,name:"Synthetic race B",date:plus(next,1),calendar:"gregorian"}),"ok");
  const rr=await db.race.findMany({where:{athleteId:aid},orderBy:{name:"asc"}});assert.equal(rr.length,2);
  const goals=await Promise.all([submit(a,races,ra,{operation:"primary",id:rr[0].id,version:0}),submit(c,races,rc,{operation:"primary",id:rr[1].id,version:0})]);
  assert.equal(goals.filter(x=>x.searchParams.get("result")==="ok").length,2);
  const primary=await db.race.findFirstOrThrow({where:{athleteId:aid,isPrimary:true}});
  assert.equal(await db.race.count({where:{athleteId:aid,isPrimary:true}}),1);
  result(await submit(a,races,ra,{...race,operation:"edit",id:primary.id,version:primary.version,name:primary.name,status:"COMPLETED",actual:"01:55:00"}),"ok");
  assert.equal(await db.race.count({where:{athleteId:aid,isPrimary:true}}),0);
  assert.equal((await db.race.findUniqueOrThrow({where:{id:primary.id}})).actualFinishSeconds,6900);
  const dashboard=await c("/dashboard");assert.equal(dashboard.status,200);const html=await dashboard.text();assert.ok(html.includes("Synthetic race")&&html.includes("Edited"));assert.ok(html.includes("برنامه مربی ثبت شده"));
  // Closed native dialogs are rendered in SSR for form discovery, but are not visible.
  const dashboardCards=[...html.matchAll(/<button\b[^>]*class="session-card session-card-trigger"[^>]*>[\s\S]*?<\/button>/g)].map(m=>m[0]);
  assert.ok(dashboardCards.length>0);
  assert.ok(dashboardCards.every(card=>!card.includes("Synthetic full detail note")&&!card.includes("Synthetic target intensity")));
  const dashboardDialogs=[...html.matchAll(/<dialog\b([^>]*)>([\s\S]*?)<\/dialog>/g)];
  const detailDialogs=dashboardDialogs.filter(m=>m[2].includes("Synthetic full detail note</p>"));
  assert.ok(detailDialogs.length>0,"activity notes must remain available in details");
  assert.ok(detailDialogs.every(m=>!/(?:^|\s)open(?:\s|=|$)/i.test(m[1])),"activity details must be closed initially");
  assert.ok(!html.replace(/<dialog\b[^>]*>[\s\S]*?<\/dialog>/g,"").split("<script")[0].includes("Synthetic full detail note"),"notes must not appear outside dialogs");
  const settings="/settings",coachAction=await loadAction(a,settings,'name="operation" value="revoke"');
  const coachProfile=await loadAction(c,settings,'name="previousName"');
  result(await submit(c,settings,coachProfile,{previousName:coach.displayName,displayName:"Coach updated"}),"ok");
  result(await submit(a,settings,coachAction,{operation:"revoke",coachId:coach.id,previousCoach:coach.id}),"ok");
  for(const path of ["/dashboard","/training","/races"]){const r=await c(path);assert.equal(new URL(r.headers.get("location"),origin).pathname,"/settings");}
  const denied=await submit(c,training,tc,{...create,trainingType:"Unauthorized"});assert.equal(denied.pathname,"/settings");assert.equal(denied.searchParams.get("access"),"denied");
  assert.equal(await db.trainingSession.count({where:{athleteId:aid,title:"Unauthorized"}}),0);
  const forged=await submit(c,settings,coachAction,{operation:"grant",coachId:coach.id,previousCoach:""});assert.equal(forged.searchParams.get("access"),"denied");
  result(await submit(a,settings,coachAction,{operation:"grant",coachId:coach.id,previousCoach:""}),"ok");assert.equal((await c("/races")).status,200);

  // Body analysis: authenticated paper entry, report reads, and protected delete.
  const bodyPath="/body?tab=new";
  const bodyPage=await a(bodyPath);assert.equal(bodyPage.status,200);
  const paper=await bodyPage.text();
  assert.ok(paper.includes("Segmental S.L.M")&&paper.includes("Study Impedance"));
  const paperForm=[...paper.matchAll(/<form\b[^>]*>[\s\S]*?<\/form>/g)].find(m=>m[0].includes('name="operation" value="create"'))?.[0];
  assert.ok(paperForm);
  const decode=s=>s.replace(/&quot;/g,'"').replace(/&#x27;/g,"'").replace(/&lt;/g,"<").replace(/&gt;/g,">").replace(/&amp;/g,"&");
  const actionFields=new Map();
  for(const tag of paperForm.matchAll(/<input\b[^>]*>/g)){
    const name=tag[0].match(/\bname="([^"]*)"/)?.[1];
    const value=tag[0].match(/\bvalue="([^"]*)"/)?.[1]??"";
    if(name?.startsWith("$ACTION_"))actionFields.set(decode(name),decode(value));
  }
  assert.ok([...actionFields.keys()].some(k=>k.startsWith("$ACTION_REF_")||k.startsWith("$ACTION_ID_")));
  async function savePaper(browser,fields){
    const form=new FormData();for(const [k,v] of actionFields)form.set(k,v);
    for(const [k,v] of Object.entries(fields))form.set(k,String(v));
    return browser(bodyPath,{method:"POST",body:form});
  }
  const testBody={operation:"create",calendar:"gregorian",testDate:now,testTime:"08:30",device:"Synthetic BIA",weight:"80",mbf:"20",pbf:"25",smm:"32",mbfControl:"-5",slm_la:"3.2",slm_laMin:"2.5",slm_laMax:"3.8",slm_laStatus:"Well",imp_ra_250:"125"};
  const created=await savePaper(a,testBody);
  assert.ok([302,303,307,308].includes(created.status),"body create status "+created.status);
  const body=await db.bodyAnalysis.findFirstOrThrow({where:{athleteId:aid}});
  assert.equal(body.values.mbfControl,-5);assert.equal(body.values.imp_ra_250,125);assert.equal(body.values.slm_laStatus,"Well");assert.equal(body.values.bmr,undefined);
  assert.equal(body.testTime,"08:30:00");
  const invalid=await savePaper(a,{...testBody,pbf:"101"});assert.equal(invalid.status,200);
  assert.equal(await db.bodyAnalysis.count({where:{athleteId:aid}}),1);
  const coachWrite=await savePaper(c,{...testBody,weight:"81"});assert.equal(new URL(coachWrite.headers.get("location"),origin).searchParams.get("access"),"denied");
  const older=await db.bodyAnalysis.create({data:{athleteId:aid,testDate:new Date(plus(now,-28)+"T00:00:00Z"),device:"Synthetic BIA",values:{weight:84,mbf:23,pbf:27.38,smm:32},createdBy:athlete.id,updatedBy:athlete.id}});
  for(const tab of ["overview","history","trends","compare"]){const r=await c("/body?tab="+tab);assert.equal(r.status,200);assert.ok((await r.text()).includes("Synthetic BIA"));}
  result(await submit(a,settings,coachAction,{operation:"revoke",coachId:coach.id,previousCoach:coach.id}),"ok");
  const bodyDenied=await c("/body");assert.equal(new URL(bodyDenied.headers.get("location"),origin).searchParams.get("access"),"denied");
  const deleteAction=await loadAction(a,"/body?tab=history",'name="operation" value="delete"');
  result(await submit(a,"/body?tab=history",deleteAction,{operation:"delete",id:older.id,version:0,confirmed:"yes"}),"ok");
  assert.equal(await db.bodyAnalysis.count({where:{athleteId:aid}}),1);
  console.log("MVP and body analysis HTTP integration checks passed.");
} finally {await db.$disconnect();}
