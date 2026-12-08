// Generate the checked-in OpenAPI contract from the exact runtime registry.
import {registry} from "../src/features/integration/v2/registry.ts";
import {writeFileSync} from "node:fs";
import {pathToFileURL} from "node:url";
export function buildOpenApi(registry){
 const ds=Object.keys(registry), fieldNames=d=>registry[d].fields.map(f=>f.id).sort();
 const sleepEnums=registry.sleep.fields.filter(f=>f.type==="enum"&&f.id.startsWith("sleepScores.")&&f.id.endsWith(".qualifierKey"));
 const sleepEnumFilters=sleepEnums.map(f=>({if:{properties:{field:{const:f.id}},required:["field"]},then:{properties:{op:{enum:["eq","ne"]},value:{enum:f.choices}}}}));
 const sleepEnumAggregations=sleepEnums.map(f=>({if:{properties:{field:{const:f.id}},required:["field"]},then:{properties:{op:{const:"count"}}}}));
 const scalar={type:["string","number","boolean","null"]};
 const ref=n=>({$ref:"#/components/schemas/"+n});
 const obj=(properties,required=Object.keys(properties))=>({type:"object",properties,required,additionalProperties:false});
 const arr=(items,maxItems)=>({type:"array",items,...(maxItems===undefined?{}:{maxItems})});
 const str={type:"string"},integer={type:"integer"};
 const response=(name,description)=>({description,content:{"application/json":{schema:ref(name)}}});
 const errors=Object.fromEntries([400,401,403,404,413,429,503].map(n=>[n,response("Error",String(n)+" error")]));
 const op=(id,description,schema)=>({operationId:id,description,security:[{bearerAuth:[]}],responses:{200:response(schema,"Success"),...errors}});
 const queryFields={dataset:ref("Dataset"),start_date:{type:"string",format:"date"},end_date:{type:"string",format:"date"},fields:{...arr(str,32),minItems:1,uniqueItems:true},filters:arr(obj({field:str,op:{enum:["eq","ne","lt","lte","gt","gte"]},value:{type:["string","number","boolean"]}}),8),aggregations:{...arr(obj({op:{enum:["count","sum","avg","min","max"]},field:str},["op"]),6),minItems:1},group_by:{...arr(str,2),uniqueItems:true},limit:{type:"integer",minimum:1,maximum:100,default:20},cursor:{type:"string",maxLength:120}};
 const meta={version:{const:"2.0.0"},mode:{enum:["synthetic","live"]},live:{type:"boolean"},read_only:{const:true},timezone:{const:"Asia/Tehran"}};
 const datasetItem=obj({dataset:ref("Dataset"),scope:str,provider:{type:"boolean"},live_available:{type:"boolean"}});
 return {openapi:"3.1.0",info:{title:"Athlete OS V6 Integration API",version:"2.0.0",description:"Read-only preview. Owner-scoped V2 keys; provider datasets synthetic only. No raw archives, location coordinates, arbitrary paths or database access."},servers:[{url:"/api/integration/v2"}],paths:{
  "/status":{get:op("getStatus","Connection mode and scope-filtered datasets","Status")},
  "/datasets":{get:op("listDatasets","Scope-filtered discovery","Datasets")},
  "/datasets/{dataset}":{get:{...op("describeDataset","Typed field dictionary, units and allowed operations","Description"),parameters:[{name:"dataset",in:"path",required:true,schema:ref("Dataset")}]}},
  "/query":{post:{...op("queryDataset","Bounded inclusive date range; AND filters; typed projection or aggregation, stable cursor, null-preserving units and coverage.","QueryResult"),requestBody:{required:true,content:{"application/json":{schema:ref("Query")}}}}}
 },components:{securitySchemes:{bearerAuth:{type:"http",scheme:"bearer",bearerFormat:"aos_v2_<43 base64url characters>"}},schemas:{
 Dataset:{type:"string",enum:ds},Error:obj({error:obj({code:str})}),
 Status:obj({...meta,status:{const:"ok"},datasets:arr(ref("Dataset"))}),
 Datasets:obj({...meta,datasets:arr(datasetItem)}),
 Field:obj({id:str,type:{enum:["number","integer","string","boolean","date","timestamp","enum"]},unit:{type:["string","null"]},definition:str,source:str,nullable:{type:"boolean"},classification:{enum:["athlete","sensitive"]},choices:arr(str),filter_ops:arr(str),aggregation_ops:arr(str)},["id","type","unit","definition","source","nullable","classification","filter_ops","aggregation_ops"]),
 Description:obj({...meta,dataset:ref("Dataset"),scope:str,provider:{type:"boolean"},live_available:{type:"boolean"},limits:{type:"object",additionalProperties:integer},fields:arr(ref("Field"))}),
 Query:{...obj(queryFields,["dataset","start_date","end_date"]),allOf:ds.map(d=>({if:{properties:{dataset:{const:d}},required:["dataset"]},then:{properties:{fields:{items:{enum:fieldNames(d)}},filters:{items:{properties:{field:{enum:fieldNames(d)}},...(d==="sleep"?{allOf:sleepEnumFilters}:{})}},aggregations:{items:{properties:{field:{enum:fieldNames(d)}},...(d==="sleep"?{allOf:sleepEnumAggregations}:{})}},group_by:{items:{enum:fieldNames(d)}}}}}))},
 QueryResult:obj({...meta,provenance:str,dataset:ref("Dataset"),matched:integer,total_results:integer,returned:integer,rows:arr({type:"object",additionalProperties:scalar},100),units:{type:"object",additionalProperties:{type:["string","null"]}},next_cursor:{type:["string","null"]},coverage:obj({requested_days:integer,source_rows:integer,first_date:{type:["string","null"]},last_date:{type:["string","null"]},matched_dates:integer,non_null_by_field:{type:"object",additionalProperties:integer}}),freshness:obj({latest_observed_at:{type:["string","null"]},scope:str})})
 }}, "x-dataset-scopes":Object.fromEntries(ds.map(d=>[d,{scope:registry[d].scope,provider:registry[d].provider,live_available:!registry[d].provider}])),"x-limits":{days:90,fields:32,filters:8,aggregations:6,group_by:2,page:100,scan:20000,response_bytes:65536}};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)writeFileSync(new URL("../docs/integrations/openapi-v2.json",import.meta.url),JSON.stringify(buildOpenApi(registry),null,2)+"\n");
