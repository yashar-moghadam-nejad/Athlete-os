import {PrismaClient} from '@prisma/client';
import {hash} from 'argon2';
import {randomBytes,randomUUID} from 'node:crypto';
import assert from 'node:assert/strict';
import {today,asDate,plus} from '../src/lib/dates.ts';
const {chromium}=await import(process.env.GARMIN_PLAYWRIGHT_MODULE);
assert.equal(new URL(process.env.DATABASE_URL??'').pathname,'/athlete_os_test');
if(process.env.ATHLETE_PERF_QUERY_COUNTS==='true')
 assert.ok(['127.0.0.1','localhost','[::1]'].includes(new URL(process.env.DATABASE_URL).hostname),'Query instrumentation requires a disposable loopback database');
const db=new PrismaClient(),password=randomBytes(24).toString('hex');
const user=await db.user.create({data:{email:randomUUID()+'@example.invalid',displayName:'Performance fixture',role:'ATHLETE',passwordHash:await hash(password),mustChangePassword:false,athleteProfile:{create:{}}},include:{athleteProfile:true}});
const athleteId=user.athleteProfile.id,now=today(),sourceHash=randomBytes(32).toString('hex');
let browser;
try{
 await db.garminConnection.create({data:{athleteId,validatedAt:new Date()}});
 await db.garminRecord.createMany({data:Array.from({length:400},(_,i)=>({athleteId,dataset:'hrv',sourceKey:plus(now,-i),date:asDate(plus(now,-i)),sourceHash,observedAt:new Date(),data:{hrvSummary:{lastNightAvg:i%17===0?null:50+i%10,weeklyAvg:54,baseline:{balancedLow:40,balancedUpper:70}}}}))});
 const sports=['running','cycling','swimming','gym'];
 // Exercise type discovery and range paging against five years of synthetic history.
 for(let start=0;start<7300;start+=1000) {
  await db.garminRecord.createMany({data:Array.from({length:Math.min(1000,7300-start)},(_,offset)=>{
   const i=start+offset, groupKey=sports[i%sports.length], day=asDate(plus(now,-Math.floor(i/4)));
   return {athleteId,dataset:'activity',sourceKey:String(1000+i),date:day,occurredAt:new Date(+day+i%4*3600000),
    groupKey,typeKey:groupKey,duration:1200+i%600,distance:2500+i%500,sourceHash,observedAt:day,
    data:{activityName:'Synthetic '+groupKey,averageSpeed:3+i%10/10}};
  })});
 }
 const plan=await db.$queryRaw`EXPLAIN (ANALYZE, BUFFERS) SELECT "typeKey" FROM garmin_records
  WHERE "athleteId" = ${athleteId}::uuid AND dataset = 'activity' AND "typeKey" IS NOT NULL GROUP BY "typeKey"`;
 console.log('Type discovery plan:',plan.map(row=>row['QUERY PLAN']).join('\n'));
 await db.garminRecord.create({data:{athleteId,dataset:'activity',sourceKey:'999',date:asDate(now),groupKey:'running',duration:20000,sourceHash,observedAt:new Date(),data:{activityName:'Long fixture'}}});
 await db.garminFile.create({data:{hash:sourceHash,bytes:Buffer.from('isolated fixture'),length:16}});
 await db.garminFileLink.create({data:{athleteId,activityId:'999',hash:sourceHash,status:'decoded',parserVersion:'fixture'}});
 await db.garminRecord.create({data:{athleteId,dataset:'fit',sourceKey:'999:'+sourceHash,sourceHash,observedAt:new Date(),data:{recordMesgs:Array.from({length:20000},(_,i)=>({timestamp:new Date(+asDate(now)+i*1000).toISOString(),heartRate:i%1000===0?null:130+i%20,speed:3+i%10/10}))}}});
 browser=await chromium.launch({executablePath:process.env.GARMIN_CHROMIUM_PATH,args:['--no-sandbox']});
 const page=await browser.newPage({viewport:{width:390,height:844}}),errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 const origin='http://localhost:3000';
 const csrf=await page.request.get(origin+'/api/auth/csrf').then(r=>r.json());
 const login = await page.request.post(origin+'/api/auth/callback/credentials',{form:{csrfToken:csrf.csrfToken,email:user.email,password,callbackUrl:origin+'/dashboard'},maxRedirects:0});
 assert.equal(new URL(login.headers().location, origin).pathname, '/dashboard', 'isolated performance account must sign in');
 const publicRequest=await browser.newContext();
 const routes=['/login','/dashboard','/activities?range=year','/activities/999',
  '/health','/recovery?tab=hrv&range=year','/body','/races','/activities/999?tab=samples'];
 const http=[];
 for(const path of routes){
  const times=[];
  let bytes=0;
  for(let i=0;i<6;i++){
   const start=performance.now(),response=await (path==='/login'?publicRequest.request:page.request).get(origin+path);
   assert.equal(response.status(),200,path);
   bytes=(await response.body()).length;
   if(i>0)times.push(performance.now()-start);
  }
  let statements;
  if(process.env.ATHLETE_PERF_QUERY_COUNTS==='true'){
   // The extension reset is only for an isolated benchmark server. Timing above excludes instrumentation.
   await db.$queryRaw`SELECT pg_stat_statements_reset()::text`;
   const response=await (path==='/login'?publicRequest.request:page.request).get(origin+path);
   assert.equal(response.status(),200,path);
   const [count]=await db.$queryRaw`SELECT COALESCE(SUM(calls),0)::int AS count FROM pg_stat_statements
     WHERE dbid = (SELECT oid FROM pg_database WHERE datname=current_database())
       AND query NOT ILIKE '%pg_stat_statements%'`;
   statements=count.count;
  }
  http.push({path,medianMs:Math.round(times.sort((a,b)=>a-b)[2]),decodedBytes:bytes,statements});
 }
 console.log('Warm HTTP medians:',JSON.stringify(http));
 await publicRequest.close();
 const measurements=[];
 for(const path of ['/recovery?tab=hrv&range=year','/activities/999?tab=charts']){
  const start=performance.now();await page.goto(origin+path);await page.locator('.garmin-series').first().waitFor();
  await page.locator('.garmin-series input[type=range]').first().fill('101');
  measurements.push({path,elapsedMs:Math.round(performance.now()-start),svgMarks:await page.locator('.garmin-series circle').count()});
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth+1));
 }
 assert.deepEqual(errors,[]);
 assert.ok(await page.locator('.garmin-series circle').count()<5000,'Visual samples must remain bounded');
 const series=page.locator('.garmin-series').first();
 await series.getByRole('link',{name:'تمام نمونه‌های اصلی'}).click();
 await page.getByRole('heading',{name:/تمام نمونه‌های اصلی/}).waitFor();
 assert.equal(await page.locator('tbody tr').count(),100);
 await page.getByRole('link',{name:'بعدی',exact:true}).click();
 await page.getByText('2 / 200',{exact:true}).waitFor();
 assert.match(await page.locator('main').innerText(),/2 \/ 200/);
 console.log('400-day history and 20,000 FIT samples render; original table pagination verified:',JSON.stringify(measurements));
}finally{
 await browser?.close();await db.garminConnection.delete({where:{athleteId}});await db.garminFile.deleteMany({where:{hash:sourceHash}});await db.athleteProfile.delete({where:{id:athleteId}});await db.user.delete({where:{id:user.id}});await db.$disconnect();
}
