import type {Point} from "./series";
export function Sparkline({points,label}:{points:Point[];label:string}){
  const present=points.flatMap(p=>p.y===null?[]:[p.y]);
  if(present.length<2)return null;
  const low=Math.min(...present),high=Math.max(...present);
  const path=points.map((p,i)=>p.y===null?"":`${i&&points[i-1].y!==null?"L":"M"}${4+i*152/(points.length-1)},${32-(p.y-low)*24/(high-low||1)}`).join(" ");
  return <svg viewBox="0 0 160 40" className="sparkline" role="img" aria-label={label+"؛ روند نسبی روزهای موجود، بدون اتصال روزهای فاقد داده"}><path d={path} fill="none" stroke="var(--accent)" strokeWidth="2"/></svg>;
}
