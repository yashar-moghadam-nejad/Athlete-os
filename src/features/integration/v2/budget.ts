import type {Prisma} from "@prisma/client";
import {db} from "../../../lib/db";
import {ApiError,limits} from "./contract";

type State={heavy:number;lightweight:number;window:number;admissions:number};
const host=globalThis as typeof globalThis & {athleteV2Admission?:State};
const state=host.athleteV2Admission??={heavy:0,lightweight:0,window:Date.now(),admissions:0};
export const rateLimited = () => new ApiError("rate_limited",429);

export function acquire(heavy:boolean) {
  const key=heavy?"heavy":"lightweight";
  const now=Date.now();
  if(now-state.window>=60_000) {
    state.window=now;
    state.admissions=0;
  }
  if(state[key]>=limits[key]||state.admissions>=120) throw rateLimited();
  state[key]++;
  state.admissions++;
  return ()=>{state[key]--;};
}

export function deadline(request:Request) {
  const started=performance.now();
  const signal=AbortSignal.any([request.signal,AbortSignal.timeout(limits.deadline_ms)]);
  const remaining=()=>limits.deadline_ms-(performance.now()-started);
  function check() {
    if(signal.aborted||remaining()<1) throw new ApiError("deadline_exceeded",503);
  }
  async function transaction<T>(work:(tx:Prisma.TransactionClient)=>Promise<T>) {
    check();
    const available=Math.floor(remaining());
    const maxWait=Math.min(450,Math.floor(available/4));
    const timeout=Math.min(2100,available-maxWait-25);
    if(maxWait<1||timeout<1) throw new ApiError("deadline_exceeded",503);
    return db.$transaction(async tx=>{
      check();
      const statement=Math.min(limits.statement_ms,timeout);
      await tx.$queryRaw`SELECT set_config('statement_timeout', ${String(statement)}, true),
                               set_config('lock_timeout', '300', true)`;
      check();
      const result=await work(tx);
      check();
      return result;
    },{maxWait,timeout});
  }
  return {signal,check,transaction};
}
export type Deadline = ReturnType<typeof deadline>;

export async function jsonBody(request:Request, budget:Deadline) {
  if(request.headers.get("content-type")?.split(";",1)[0].trim().toLowerCase()!=="application/json"||
    ![null,"identity"].includes(request.headers.get("content-encoding"))||!request.body) {
    throw new ApiError("invalid_query",400);
  }
  const length=request.headers.get("content-length");
  const tooLarge=()=>new ApiError("request_too_large",413);
  if(length&&(!/^\d+$/.test(length)||Number(length)>limits.body_bytes)) throw tooLarge();
  const reader=request.body.getReader();
  const chunks:Uint8Array[]=[];
  let bytes=0,done=false;
  const signal=AbortSignal.any([budget.signal,AbortSignal.timeout(1600)]);
  let abort=()=>{};
  const interrupted=new Promise<never>((_,reject)=>{
    abort=()=>reject(new ApiError("deadline_exceeded",503));
    if(signal.aborted) abort();
    else signal.addEventListener("abort",abort,{once:true});
  });
  try {
    for(;;) {
      const part=await Promise.race([reader.read(),interrupted]);
      if(part.done){done=true;break;}
      bytes+=part.value.byteLength;
      if(bytes>limits.body_bytes) throw tooLarge();
      chunks.push(part.value);
    }
    try{return JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(Buffer.concat(chunks))) as unknown;}
    catch{throw new ApiError("invalid_query",400);}
  } finally {
    signal.removeEventListener("abort",abort);
    if(!done) void reader.cancel().catch(()=>{});
    reader.releaseLock();
  }
}
