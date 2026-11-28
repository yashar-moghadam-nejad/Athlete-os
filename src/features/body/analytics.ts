import { metric,numeric,type Values } from "./fields.ts";
export type Entry={id:string;testDate:string;testTime:string|null;device:string;values:Values;version:number};
export function deviceKey(row:Entry){return row.device.trim().toLowerCase()+"|"+String(row.values.deviceUnit??"").trim().toLowerCase();}
export function change(a:number|null,b:number|null){return a===null||b===null?null:b-a;}
export function percent(a:number|null,b:number|null){return a===null||b===null||a===0?null:(b-a)/a*100;}
export function compareMetric(a:Entry,b:Entry,key:string){
  const x=metric(a.values,key),y=metric(b.values,key);
  const comparable=deviceKey(a)===deviceKey(b);
  return {a:x,b:y,delta:comparable?change(x,y):null,pct:comparable?percent(x,y):null,comparable};
}
export function quality(a:Entry,b:Entry){
  if(deviceKey(a)!==deviceKey(b))return null;
  const aw=metric(a.values,"weight"),bw=metric(b.values,"weight"),af=metric(a.values,"mbf"),bf=metric(b.values,"mbf"),am=metric(a.values,"smm"),bm=metric(b.values,"smm");
  const w=change(bw,aw),f=change(bf,af),lean=change(metric(a.values,"ffm"),metric(b.values,"ffm"));
  const days=(Date.parse(b.testDate+"T00:00:00Z")-Date.parse(a.testDate+"T00:00:00Z"))/86400000;
  return {weightLoss:w,fatLoss:f,leanChange:lean,fatShare:w!==null&&w>0&&f!==null?f/w*100:null,muscleRetention:am!==null&&am>0&&bm!==null?bm/am*100:null,weightPerWeek:w!==null&&days>0?w*7/days:null,fatPerWeek:f!==null&&days>0?f*7/days:null,weightLossPct:aw!==null&&aw>0&&w!==null?w/aw*100:null,fatLossPct:af!==null&&af>0&&f!==null?f/af*100:null};
}
export function asymmetry(v:Values,type:"slm"|"mbf",part:"arm"|"leg"){
  const left=numeric(v,type+"_"+(part==="arm"?"la":"ll")),right=numeric(v,type+"_"+(part==="arm"?"ra":"rl"));
  return left===null||right===null?null:Math.abs(left-right);
}
