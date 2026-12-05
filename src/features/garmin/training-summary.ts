// Presentation-only summaries. Child segments never add to independent-session totals.
export type TrainingRow = {parentId:string|null;duration:number|null;distance:number|null;groupKey:string|null};
export function trainingSummary(rows:TrainingRow[]) {
  const independent=rows.filter(r=>r.parentId===null);
  const sum=(values:(number|null)[])=>{const recorded=values.filter((v):v is number=>v!==null&&Number.isFinite(v)&&v>=0);return recorded.length?recorded.reduce((a,b)=>a+b,0):null;};
  return {count:independent.length,duration:sum(independent.map(r=>r.duration)),sports:[...new Set(independent.map(r=>r.groupKey??"other"))].map(group=>{const selected=independent.filter(r=>(r.groupKey??"other")===group);return {group,count:selected.length,duration:sum(selected.map(r=>r.duration)),distance:sum(selected.map(r=>r.distance))};})};
}
