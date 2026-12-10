import {PrismaClient,Prisma} from "@prisma/client";
import {pathToFileURL} from "node:url";
import {date,shift,tehranDay} from "../src/features/garmin/adapters.mjs";
import {sleepContext} from "../src/features/garmin/sleep-context.mjs";
import {persistSleepContext} from "../src/features/garmin/worker.mjs";

export async function recoverSleepContext(db,{athleteId,from,to,apply=false}) {
  if(!/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(athleteId)||
    !date(from)||!date(to)||from>to||to>tehranDay()||+date(to)-+date(from)>6*86400000) {
    throw Error("Invalid bounds");
  }
  const counts={days:0,recoverable:0,oversized:0,no_context:0,inserted:0,updated:0,unchanged:0};
  for(let day=from;day<=to;day=shift(day,1)) {
    counts.days++;
    await db.$transaction(async tx=>{
      await tx.$executeRaw`SET LOCAL statement_timeout = '1500ms'`;
      await tx.$executeRaw`SET LOCAL lock_timeout = '500ms'`;
      if(apply) {
        const [connection]=await tx.$queryRaw`
          SELECT 1 FROM garmin_connections WHERE "athleteId"=${athleteId}::uuid FOR UPDATE`;
        if(!connection) throw Error("Unknown athlete connection");
      }
      const [row]=await tx.$queryRaw`
        SELECT a.hash,a."fetchedAt",
          CASE WHEN octet_length(a.payload::text) <= 524288 THEN a.payload END AS payload
        FROM garmin_archives a
        WHERE a."athleteId"=${athleteId}::uuid AND a.dataset='sleep' AND a."sourceKey"=${day}
          AND a.payload IS NOT NULL AND jsonb_typeof(a.payload)='object'
        ORDER BY a."fetchedAt" DESC,a.hash DESC LIMIT 1`;
      if(row&&row.payload===null) {counts.oversized++;return;}
      const context=sleepContext(day,row?.payload);
      if(!context) {counts.no_context++;return;}
      counts.recoverable++;
      if(!apply) return;
      const previous=await tx.garminRecord.findUnique({
        where:{athleteId_dataset_sourceKey:{athleteId,dataset:"sleep_context",sourceKey:day}},
        select:{observedAt:true,sourceHash:true},
      });
      if(previous&&(previous.observedAt>=row.fetchedAt||previous.sourceHash===row.hash)) {counts.unchanged++;return;}
      counts[await persistSleepContext(tx,athleteId,context,row.hash,row.fetchedAt)]++;
    },{isolationLevel:Prisma.TransactionIsolationLevel.ReadCommitted,maxWait:500,timeout:3500});
  }
  return counts;
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url) {
  const [athleteId,from,to,mode,...extra]=process.argv.slice(2);
  const url=process.env.OPERATOR_DATABASE_URL;
  if(!url||!athleteId||!from||!to||extra.length||![undefined,"--apply"].includes(mode)) {
    console.error("Supply OPERATOR_DATABASE_URL and ATHLETE_UUID FROM TO [--apply]. Default is dry run.");
    process.exitCode=1;
  } else {
    const db=new PrismaClient({datasourceUrl:url});
    try {
      console.log(JSON.stringify({mode:mode==="--apply"?"apply":"dry_run",
        ...(await recoverSleepContext(db,{athleteId,from,to,apply:mode==="--apply"}))}));
    } catch {console.error("Backfill stopped. Previously committed days are safe to retry.");process.exitCode=1;}
    finally {await db.$disconnect();}
  }
}
