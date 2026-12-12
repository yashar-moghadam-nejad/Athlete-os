import {Prisma} from "@prisma/client";
import {today} from "../../../lib/dates";
import {countSecurityDenial} from "../../../lib/security-events";
import coverageSnapshot from "../../../../docs/v6-integration-api-v2/coverage-baseline.json";
import {authorized,charge,hasScope,tokenHash,type Authorized} from "./auth";
import {acquire,deadline,jsonBody} from "./budget";
import {ApiError,asInput,invalid,limits,opaque,recordInput,seriesInput,requiresClosedDate,
  type RecordQuery,type SeriesQuery,statisticName} from "./contract";
import {activityKey,cursorPosition,fileKey,nextCursor,queryIdentity,seal,type Position} from "./cursors";
import {demoHash,demoRecords,demoSamples} from "./demo";
import {definitions,field,recordFields,type Field} from "./fields";
import {aggregates,byteBudgetRows,page,plannedFields,select,type Reading} from "./pages";
import {findActivitySource,findDaySource,findFitSource,fitFiles,readCatalog,readRecords,readSamples} from "./read";
import {datasets,type Dataset} from "./scopes";
import {seriesFields} from "./series-fields";

export type Operation = "status"|"datasets"|"describe"|"coverage"|"query"|"series"|"catalog";
const standardHeaders={
  "Cache-Control":"private, no-store, max-age=0",Pragma:"no-cache",Vary:"Authorization",
  "X-Content-Type-Options":"nosniff","Referrer-Policy":"no-referrer","Content-Type":"application/json; charset=utf-8",
};
const fileFields=[
  field("file_ref","reference","Opaque reference to a file linked to the requested activity.",null,"file_ref","derived"),
  field("available","boolean","Whether a decoded canonical source exists.",null,"available","derived"),
];
const seriesOf = (dataset:Dataset) => {
  const registered=seriesFields[dataset]??{};
  return dataset==="fit"?{...registered,files:fileFields}:registered;
};
function meta(grant:Authorized) {
  return {version:"2.0.0",mode:grant.mode,source:grant.mode==="synthetic"?"synthetic":"athlete_os",timezone:"Asia/Tehran"};
}
function response(data:unknown,status=200):Response {
  const body=JSON.stringify(data);
  if(Buffer.byteLength(body,"utf8")>limits.response_bytes) {
    return response({error:{code:"response_too_large"}},413);
  }
  return new Response(body,{status,headers:{
    ...standardHeaders,
    ...(status===401?{"WWW-Authenticate":"Bearer"}:{}),
    ...(status===429?{"Retry-After":"60"}:{}),
  }});
}
const permitted = (grant:Authorized,dataset:Dataset) => {
  if(!hasScope(grant,dataset)) throw new ApiError("dataset_denied",403);
};
function dateGuard(dataset:Dataset,date:string) {
  if(requiresClosedDate(dataset)&&date>today()) throw new ApiError("future_data_unavailable",422);
}
function reqParams(request:Request,allowed:string[]) {
  const given=new URL(request.url).searchParams;
  for(const name of given.keys()) if(!allowed.includes(name)||given.getAll(name).length!==1) throw invalid();
  return given;
}
function metadata(fields:readonly Field[]) {
  return {
    units:Object.fromEntries(fields.map(f=>[f.name,f.unit])),
    provenance:Object.fromEntries(fields.map(f=>[f.name,{path:f.type==="reference"?"opaque_reference":f.sourcePath,method:f.retrieval}])),
  };
}
const referenceOwner = (grant:Authorized) => grant.mode==="synthetic"?grant.athleteId+":synthetic":grant.athleteId;
function paginate<T extends {position:Position|undefined}>(result:T,grant:Authorized,identity:string) {
  const {position,...publicPage}=result;
  return {...publicPage,next_cursor:position?nextCursor(referenceOwner(grant),identity,position):null};
}
function summaryFields(fields:readonly Field[],query:RecordQuery) {
  const source=new Map(fields.map(f=>[f.name,f]));
  const units=Object.fromEntries((query.aggregations??[]).map(a=>[
    statisticName(a),a.op==="count"?"records":source.get(a.field!)?.unit??null,
  ]));
  const provenance=Object.fromEntries((query.aggregations??[]).map(a=>[
    statisticName(a),{aggregate:a.op,field:a.field??null},
  ]));
  return {units,provenance};
}

async function records(tx:Prisma.TransactionClient,grant:Authorized,query:RecordQuery) {
  permitted(grant,query.dataset);
  dateGuard(query.dataset,query.end_date);
  const localToday=today();
  const identity=queryIdentity(query,"query");
  const position=cursorPosition(referenceOwner(grant),identity,query.cursor);
  const all=recordFields[query.dataset];
  const fields=plannedFields(all,query);
  const requestedScan=query.aggregations?limits.aggregate_candidates:query.limit;
  const scan=byteBudgetRows(fields,requestedScan);
  const rows=grant.mode==="synthetic"?demoRecords(referenceOwner(grant),query.dataset,position,scan+1,query):
    await readRecords(tx,grant.athleteId,query,fields,position,scan+1);
  const header={...meta(grant),dataset:query.dataset,start_date:query.start_date,end_date:query.end_date,
    date_status:query.dataset==="races"?"scheduled_and_recorded":query.end_date===localToday?"includes_provisional_today":"past_dates",
    availability:query.dataset==="sleep_context"?"normalized_since_sync_or_repair":"as_recorded"};
  if(query.aggregations) {
    if(rows.length>scan) throw new ApiError("range_too_dense",413);
    return {...header,...summaryFields(fields,query),...aggregates(rows,fields,query),next_cursor:null};
  }
  const picked=select(all,query.fields!);
  return {...header,...metadata(picked),...paginate(page(rows,picked,scan,{
    all:fields,filters:query.filters,provisional:query.dataset==="races"?undefined:localToday,
  }),grant,identity)};
}

async function samples(tx:Prisma.TransactionClient,grant:Authorized,query:SeriesQuery) {
  permitted(grant,query.dataset);
  if(query.date) dateGuard(query.dataset,query.date);
  const get=seriesOf(query.dataset);
  const identity=queryIdentity(query,"series");
  const position=cursorPosition(referenceOwner(grant),identity,query.cursor);
  const localToday=today();
  const header={...meta(grant),dataset:query.dataset,series:query.series,...(query.date?{date:query.date}:{}),
    date_status:query.date===localToday?"provisional":"as_recorded"};
  if(query.dataset==="fit"&&query.series==="files") {
    const scan=Math.min(query.limit,limits.record_page);
    const rows=grant.mode==="synthetic"
      ? activityKey(referenceOwner(grant),query.activity_ref!)==="100"&&!position.key?[
        {position:{key:demoHash},values:{file_ref:seal(referenceOwner(grant),"fit_file",["100",demoHash]),available:true}},
      ]:[]
      :await fitFiles(tx,grant.athleteId,query.activity_ref!,localToday,position,scan+1);
    return {...header,...metadata(fileFields),...paginate(page(rows,fileFields,scan),grant,identity),
      availability:rows.length?"available":"no_linked_files"};
  }
  const fields=select(get[query.series],query.fields!);
  const scan=byteBudgetRows(fields,query.limit);
  let rows:Reading[]=[];
  let found=false;
  if(grant.mode==="synthetic") {
    const correctSource=query.dataset==="fit"?fileKey(referenceOwner(grant),query.file_ref!).join(":")==="100:"+demoHash:
      query.dataset==="detail"?activityKey(referenceOwner(grant),query.activity_ref!)==="100":query.date==="2026-12-01";
    if(correctSource) rows=demoSamples(query.dataset,query.series,position,scan+1);
    found=correctSource;
  } else {
    const source=query.dataset==="fit"?await findFitSource(tx,grant.athleteId,query.file_ref!,localToday):
      query.dataset==="detail"?await findActivitySource(tx,grant.athleteId,query.activity_ref!,localToday):
      await findDaySource(tx,grant.athleteId,query.dataset,query.date!);
    if(source) rows=await readSamples(tx,grant.athleteId,query.dataset,source,query.series,fields,position,scan+1);
    found=source!==null;
  }
  return {...header,...metadata(fields),...paginate(page(rows,fields,scan),grant,identity),
    availability:found?rows.length?"available":"no_samples":"source_unavailable"};
}

async function catalog(tx:Prisma.TransactionClient,grant:Authorized,token:string|null) {
  permitted(grant,"catalog");
  const identity="catalog";
  const position=cursorPosition(referenceOwner(grant),identity,token?asInput(opaque,token):undefined);
  const fields=recordFields.catalog,scan=limits.record_page;
  const rows=grant.mode==="synthetic"?demoRecords(referenceOwner(grant),"catalog",position,scan+1):
    await readCatalog(tx,grant.athleteId,fields,position,scan+1);
  return {...meta(grant),dataset:"catalog",...metadata(fields),...paginate(page(rows,fields,scan),grant,identity)};
}

function describeFields(fields:readonly Field[]) {
  return fields.map(({sourcePath,values,...spec})=>({
    ...spec,source_path:spec.type==="reference"?"opaque_reference":sourcePath,
    ...(values?.length&&values.length<=24?{allowed_values:values}:{}),
  }));
}
function discover(grant:Authorized,operation:Operation,requestedDataset?:string,requestedSeries?:string) {
  const allowed=datasets.filter(d=>hasScope(grant,d));
  const header=meta(grant);
  if(operation==="status") return {...header,status:"ok",read_only:true,datasets:allowed,limits};
  if(operation==="datasets") return {...header,datasets:allowed.map(d=>({
    dataset:d,definition:definitions[d],record_fields:recordFields[d].length,series:Object.keys(seriesOf(d)),
  }))};
  if(operation==="coverage") return {...header,basis:"reviewed source inventory",production_verified:false,
    datasets:allowed.map(d=>{
      const summary=coverageSnapshot.datasets[d];
      return {dataset:d,total:summary.total,exposed:summary.exposed,derived:summary.derived,alias:summary.alias,
        internal:summary.internal,private:summary.private,unverified:summary.unverified,unavailable:summary.unavailable,
        record_projections:summary.record_projections,series_projections:summary.series_projections};
    })};
  const dataset=datasets.find(d=>d===requestedDataset);
  if(!dataset) throw new ApiError("unknown_dataset",404);
  permitted(grant,dataset);
  const series=seriesOf(dataset);
  if(requestedSeries&&!Object.hasOwn(series,requestedSeries)) throw new ApiError("unknown_series",404);
  return {...header,dataset,definition:definitions[dataset],
    fields:describeFields(requestedSeries?series[requestedSeries]:recordFields[dataset]),
    series:requestedSeries??Object.keys(series),limits};
}

export async function handle(request:Request,operation:Operation,dataset?:string) {
  const budget=deadline(request);
  let release:(()=>void)|undefined;
  try {
    const hash=tokenHash(request);
    release=acquire(["query","series","catalog"].includes(operation));
    await charge(budget,hash);
    let query:unknown,params:URLSearchParams|undefined,failure:ApiError|undefined;
    try {
      params=reqParams(request,operation==="catalog"?["cursor"]:operation==="describe"?["series"]:[]);
      if(operation==="query"||operation==="series") query=await jsonBody(request,budget);
    } catch (error) {
      if(!(error instanceof ApiError)||error.status>=500) throw error;
      failure=error;
    }
    const result=await authorized(budget,hash,operation,async(tx,grant)=>{
      if(failure) throw failure;
      if(operation==="query") {
        const input=asInput(recordInput,query);
        return {dataset:input.dataset,body:await records(tx,grant,input)};
      }
      if(operation==="series") {
        const input=asInput(seriesInput,query);
        return {dataset:input.dataset,body:await samples(tx,grant,input)};
      }
      if(operation==="catalog") return {dataset:"catalog",body:await catalog(tx,grant,params!.get("cursor"))};
      return {body:discover(grant,operation,dataset,params!.get("series")??undefined)};
    });
    return response(result.body,result.status);
  } catch (error) {
    if(error instanceof ApiError) {
      if(error.status===429) countSecurityDenial("integration_limit");
      return response({error:{code:error.code}},error.status);
    }
    countSecurityDenial("integration_failure");
    const dbTimedOut=error instanceof Prisma.PrismaClientKnownRequestError&&
      (["P2024","P2028"].includes(error.code)||error.meta?.code==="57014"||error.meta?.code==="55P03");
    return response({error:{code:budget.signal.aborted?"deadline_exceeded":dbTimedOut?"query_timeout":"temporarily_unavailable"}},503);
  } finally {release?.();}
}
