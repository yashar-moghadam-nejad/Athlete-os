import {activityKey,seal,type Position} from "./cursors";
import type {RecordQuery} from "./contract";
import type {Reading} from "./pages";
import type {Dataset} from "./scopes";

const date="2026-12-01";
const records:Record<Dataset,ReadonlyArray<{key:string;values:Record<string,unknown>;parent?:string}>>={
  activity:[
    {key:"100",values:{activity_type:"triathlon",activity_family:"multisport",duration:4500,distance:25000}},
    {key:"101",parent:"100",values:{activity_type:"open_water",activity_family:"swimming",duration:1200,distance:1000}},
    {key:"102",parent:"100",values:{activity_type:"road_biking",activity_family:"cycling",duration:3300,distance:24000}},
  ],
  detail:[{key:"100",values:{activity_type:"triathlon",activity_family:"multisport",duration:4500,distance:25000}}],
  catalog:[
    {key:"open_water",values:{activity_type:"open_water",activity_family:"swimming",parent_type:"swimming"}},
    {key:"road_biking",values:{activity_type:"road_biking",activity_family:"cycling",parent_type:"cycling"}},
    {key:"triathlon",values:{activity_type:"triathlon",activity_family:"multisport",parent_type:"multisport"}},
  ],
  health:[{key:date,values:{totalSteps:0,activeKilocalories:250,bmrKilocalories:1700,totalKilocalories:1950}}],
  heart:[{key:date,values:{restingHeartRate:55,maxHeartRate:164}}],
  hrv:[{key:date,values:{lastNightAvg:47,weeklyAvg:50,balancedLow:42,balancedUpper:60,status:"BALANCED"}}],
  fitness:[{key:"generic:"+date,values:{sport_code:"generic",vo2MaxPreciseValue:42.5,vo2_max:42.5}}],
  sleep:[{key:"100",values:{sleepTimeSeconds:26160,deepSleepSeconds:4800,overall_score:82}}],
  sleep_context:[{key:date,values:{target_date:"2026-12-02",nextSleepNeed_actual_min:470,nap_seconds:1000,nap_count:1}}],
  fit:[],
  body:[{key:"100",values:{weight:80,mbf:16,pbf:20,ffm:64}}],
  races:[{key:"100",values:{race_type:"TRIATHLON",race_status:"PLANNED",distance_m:25750,is_primary:true}}],
};

export function demoRecords(athleteId:string,dataset:Dataset,position:Position,count:number,query?:RecordQuery) {
  const subject=query?.activity_ref?activityKey(athleteId,query.activity_ref):null;
  const parent=query?.parent_ref?activityKey(athleteId,query.parent_ref):null;
  if(query&&(date<query.start_date||date>query.end_date)) return [];
  return records[dataset].filter(row=>(!position.key||row.key>position.key)&&(!subject||row.key===subject)&&(!parent||row.parent===parent))
    .slice(0,count).map(row=>({
      position:{key:row.key,...(dataset==="catalog"?{}:{date})},
      values:{...row.values,...(dataset==="catalog"?{}:{date}),...((dataset==="activity"||dataset==="detail")?{
        activity_ref:seal(athleteId,"activity",row.key),parent_ref:row.parent?seal(athleteId,"activity",row.parent):null,
      }:{})},
    }));
}

export const demoHash="f".repeat(64);
export function demoSamples(dataset:Dataset,series:string,position:Position,count:number):Reading[] {
  const source:Partial<Record<Dataset,Record<string,Record<string,unknown>[]>>> = {
    fit:{
      sessionMesgs:[{sport:"swimming",totalTimerTime:1200,firstLapIndex:0},{sport:"cycling",totalTimerTime:3300,firstLapIndex:1}],
      recordMesgs:[{heartRate:134,power:145,elapsed_ms:0},{heartRate:137,power:165,elapsed_ms:1000}],
    },
    heart:{heartRate:[{bpm:55,timestamp:1796083200000},{bpm:0,timestamp:1796083260000}]},
    hrv:{hrv:[{hrv_ms:47,timestamp:1796083200000}]},
    sleep_context:{nap:[{duration:1000,source_code:0}]},
    detail:{split:[{duration:1200,distance:1000}]},
  };
  return (source[dataset]?.[series]??[]).map((values,ordinal)=>({position:{ordinal},values}))
    .filter(row=>row.position.ordinal>(position.ordinal??-1)).slice(0,count);
}
