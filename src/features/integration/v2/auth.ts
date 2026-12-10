import {createHash} from "node:crypto";
import type {Prisma} from "@prisma/client";
import {countSecurityDenial} from "../../../lib/security-events";
import {liveV2Enabled} from "./activation";
import {limits,ApiError} from "./contract";
import {rateLimited,type Deadline} from "./budget";
import {isGarmin,v2Scope,type Dataset} from "./scopes";

type Grant = {
  id:string;athleteId:string;mode:"synthetic"|"live";scopes:string[];
  garminConfirmedAt:Date|null;windowStart:Date;requests:number;
};
export function tokenHash(request:Request) {
  const match=request.headers.get("authorization")?.match(/^Bearer (aos_v2_[A-Za-z0-9_-]{43})$/i);
  if(!match||!match[1].startsWith("aos_v2_")) {
    countSecurityDenial("integration_denied");
    throw new ApiError("unauthorized",401);
  }
  return createHash("sha256").update(match[1]).digest("hex");
}

async function current(tx:Prisma.TransactionClient,hash:string) {
  const [grant]=await tx.$queryRaw<Grant[]>`
    SELECT c.id,c.athlete_id AS "athleteId",c.mode,c.scopes,c.garmin_confirmed_at AS "garminConfirmedAt",
      c.window_start AS "windowStart",c.requests
    FROM integration_credentials c
    JOIN athlete_profiles a ON a.id=c.athlete_id JOIN users u ON u.id=a.user_id
    WHERE c.token_hash=${hash}::char(64) AND c.version=2
      AND c.revoked_at IS NULL AND c.expires_at>clock_timestamp()
      AND u.role='ATHLETE' AND u.is_active AND NOT u.must_change_password
    FOR UPDATE OF c`;
  if(!grant) {
    countSecurityDenial("integration_denied");
    throw new ApiError("unauthorized",401);
  }
  return grant;
}

export async function charge(budget:Deadline,hash:string) {
  await budget.transaction(async tx=>{
    const grant=await current(tx,hash);
    const now=new Date();
    const reset=+now-+grant.windowStart>=60_000;
    if(!reset&&grant.requests>=limits.rate_per_minute) throw rateLimited();
    await tx.integrationCredential.update({
      where:{id:grant.id},
      data:{lastAccessAt:now,windowStart:reset?now:grant.windowStart,requests:reset?1:{increment:1}},
      select:{id:true},
    });
  });
}

export const hasScope = (grant:Grant,dataset:Dataset) => grant.scopes.includes(v2Scope(dataset))&&
  (grant.mode==="synthetic"||grant.mode==="live"&&(!isGarmin(dataset)||grant.garminConfirmedAt!==null));
export type Authorized=Grant;
type Result={body:unknown;dataset?:Dataset};
export async function authorized(budget:Deadline,hash:string,operation:string,
  run:(tx:Prisma.TransactionClient,grant:Grant)=>Promise<Result>) {
  return budget.transaction(async tx=>{
    const grant=await current(tx,hash);
    let response:Result;
    let error:ApiError|undefined;
    try {
      if(grant.mode==="live"&&!liveV2Enabled()) throw new ApiError("live_disabled",403);
      response=await run(tx,grant);
    } catch (caught) {
      if(!(caught instanceof ApiError)||caught.status>=500) throw caught;
      error=caught;
      response={body:{error:{code:caught.code}}};
    }
    await tx.integrationAccessEvent.create({
      data:{credentialId:grant.id,operation:"v2."+operation,outcome:error?.code.slice(0,24)??"ok",
        dataset:response.dataset??null},select:{id:true},
    });
    return {body:response.body,status:error?.status??200};
  });
}
