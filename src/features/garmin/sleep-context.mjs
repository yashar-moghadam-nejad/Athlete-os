import {asObject,date,numeric,shift} from "./adapters.mjs";

const minute=(value,min,max)=>Number.isInteger(value)&&value>=min&&value<=max?value:undefined;
const pickMinutes=(source,specs)=>Object.fromEntries(specs.flatMap(([name,min,max])=>{
  const value=minute(source[name],min,max);
  return value===undefined?[]:[[name,value]];
}));
const needFields=[["baseline",0,1440],["actual",0,1440],
  ["recommendedBedtimeStartMins",0,1440],["recommendedBedtimeEndMins",0,1440]];
const alignmentFields=[["sleepNeedBaselineMins",0,1440],["optimalSleepWindowStartMins",-1440,1440],
  ["optimalSleepWindowEndMins",-1440,1440],["optimalSleepWindowMidpointMins",-1440,1440],
  ["lastSleepMidpointMins",-1440,1440]];
const alignStatus=new Set(["ALIGNED","AHEAD","BEHIND","ON_TRACK","UNKNOWN","UNAVAILABLE"]);

function capture(data,input,name,day,fields,requireDay=false) {
  const part=asObject(input[name]);
  if(!Object.keys(part).length||((requireDay||part.calendarDate!=null)&&part.calendarDate!==day)) return;
  const values=pickMinutes(part,fields);
  if(name==="sleepAlignment"&&alignStatus.has(part.status)) values.status=part.status;
  if(!Object.keys(values).length) return;
  data[name+"_available"]=true;
  data[name]={...values,...(part.calendarDate===day?{calendarDate:day}:{})};
}

export function sleepContext(day,payload) {
  const local=date(day),input=asObject(payload);
  if(!local||input.calendarDate!=null&&input.calendarDate!==day) return null;
  const data={};
  capture(data,input,"sleepNeed",day,needFields);
  capture(data,input,"nextSleepNeed",shift(day,1),needFields,true);
  capture(data,input,"sleepAlignment",day,alignmentFields);
  const duration=numeric(input.napTimeSeconds);
  if(duration!==null&&duration<=86_400) data.napTimeSeconds=duration;
  if(Array.isArray(input.dailyNapDTOS)) {
    if(input.dailyNapDTOS.length>64) data.napDetailOverBudget=true;
    else {
      const details=input.dailyNapDTOS.map(entry=>{
        const nap=asObject(entry),seconds=numeric(nap.napTimeSec);
        if(nap.calendarDate!=null&&nap.calendarDate!==day||seconds===null||seconds>86_400) return null;
        const source=minute(nap.napSource,0,2);
        return {napTimeSec:seconds,...(source!==undefined?{napSource:source}:{})};
      });
      // Keep positional gaps so Samples preserve provider ordinals.
      if(details.length===0||details.some(Boolean)) {
        data.napCount=details.filter(Boolean).length;
        if(details.length) data.napDetails=details;
      }
    }
  }
  return Object.keys(data).length ? {sourceKey:day,date:local,data} : null;
}
