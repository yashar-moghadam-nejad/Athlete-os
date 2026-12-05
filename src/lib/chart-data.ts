export type Sample = {x:number;label:string;y:number|null};
// Bounded visual sampling only. Preserve extrema and conservatively break paths in buckets containing gaps.
// Callers must provide an explicit route to the complete, paginated original samples.
export function visualSamples<T extends Pick<Sample, "x" | "y">>(points:T[],limit=1000):T[]{
 if(points.length<=limit)return points;
 const size=Math.ceil(points.length/Math.max(1,Math.floor(limit/6))),out:T[]=[];
 for(let i=0;i<points.length;i+=size){
  const bucket=points.slice(i,i+size),valid=bucket.filter(p=>p.y!==null),gap=bucket.find(p=>p.y===null);
  if(!valid.length){out.push(bucket[0]);continue;}
  const low=valid.reduce((a,b)=>a.y!<b.y!?a:b),high=valid.reduce((a,b)=>a.y!>b.y!?a:b);
  const selected=[...new Set([valid[0],low,high,valid.at(-1)!])].sort((a,b)=>a.x-b.x);
  if(gap){for(const p of selected){out.push({...p,y:null},p,{...p,y:null});}}
  else out.push(...selected);
 }
 return out;
}
