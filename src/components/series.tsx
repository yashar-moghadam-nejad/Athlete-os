"use client";
import { useState } from "react";
import Link from "next/link";
import type { Metric } from "../features/garmin/metrics";
import { duration } from "../features/garmin/format";
export type Point = { x: number; label: string; y: number | null };
type Overlay = { weekly: Point[]; lower: Point[]; upper: Point[] };
const format = (v: number | null, unit: string) => v === null ? "ثبت نشده" : unit === "s" ? duration(v) : v.toLocaleString("fa-IR", { maximumFractionDigits: 2 });
export function Series({ metric, points, bars = false, area = false, overlay, sourceHref }: { metric: Metric; points: Point[]; bars?: boolean; area?: boolean; sourceHref?:string; overlay?: Overlay }) {
  const [selected, setSelected] = useState<number | null>(null);
  const [page, setPage] = useState(0);
  const present = [...points, ...(overlay ? [...overlay.weekly,...overlay.lower,...overlay.upper] : [])].filter(p=>p.y!==null && Number.isFinite(p.y));
  if (!present.length || !points.length) return null;
  const min = present.reduce((n,p)=>Math.min(n,p.y!),0), max = present.reduce((n,p)=>Math.max(n,p.y!),1)*1.05;
  const start = points[0].x, end = points.at(-1)!.x;
  const x = (p:Point) => 64 + 512*(p.x-start)/(end-start||1);
  const y = (v:number) => 190 - 164*(v-min)/(max-min||1);
  // Render bounded buckets; keep extrema AND explicit gaps, original samples remain in the table.
  const sampled = (input:Point[]) => {
    if(input.length<=600) return input;
    const buckets=new Map<number,Point[]>();
    for(const p of input){const key=Math.floor(x(p));const values=buckets.get(key)??[];values.push(p);buckets.set(key,values);}
    return [...buckets.values()].flatMap(values=>{
      const valid=values.filter(p=>p.y!==null);
      return [...new Set([values[0],values.at(-1)!,...values.filter(p=>p.y===null).slice(0,1),...(valid.length?[valid.reduce((a,b)=>a.y!<b.y!?a:b),valid.reduce((a,b)=>a.y!>b.y!?a:b)]:[])])].sort((a,b)=>a.x-b.x);
    });
  };
  const samples=sampled(points);
  const path=(values:Point[])=>sampled(values).map((p,i,a)=>p.y===null?"":`${i && a[i-1].y!==null?"L":"M"}${x(p)},${y(p.y)}`).join(" ");
  const point=selected===null?null:points[Math.min(selected,points.length-1)];
  const inspect=(clientX:number, left:number,width:number)=>{const target=start+Math.max(0,Math.min(1,((clientX-left)/width*600-64)/512))*(end-start);let lo=0,hi=points.length-1;while(lo<hi){const mid=Math.floor((lo+hi)/2);if(points[mid].x<target)lo=mid+1;else hi=mid;}setSelected(lo>0&&Math.abs(points[lo-1].x-target)<Math.abs(points[lo].x-target)?lo-1:lo);};
  const unit=metric[3]==="s"?"hh:mm:ss":metric[3];
  return <section className="panel garmin-series"><h3>{metric[0]}</h3><p className="metric-note">{unit} · مقادیر ثبت‌شده، فاصله‌های خالی بدون داده</p>
    <svg viewBox="0 0 600 230" role="img" aria-label={`${metric[0]}، ${points.length} نمونه؛ برای بررسی از کنترل زیر استفاده کنید.`} onPointerMove={e=>{const r=e.currentTarget.getBoundingClientRect();inspect(e.clientX,r.left,r.width);}} onPointerDown={e=>{const r=e.currentTarget.getBoundingClientRect();inspect(e.clientX,r.left,r.width);}}>
      {[0,.25,.5,.75,1].map(t=>{const value=min+(max-min)*t;return <g key={t}><line x1="64" x2="576" y1={y(value)} y2={y(value)} stroke="var(--chart-grid)" strokeDasharray="3 4"/><text x="56" y={y(value)+4} textAnchor="end" fontSize="11" fill="var(--muted)">{metric[3]==="s"?duration(value):Number(value.toFixed(1))}</text></g>;})}
      {overlay?.lower.map((low,i)=>{const next=overlay.lower[i+1],high=overlay.upper[i],nextHigh=overlay.upper[i+1];return next&&high&&nextHigh&&low.y!==null&&next.y!==null&&high.y!==null&&nextHigh.y!==null&&low.y<=high.y&&next.y<=nextHigh.y?<polygon key={i} fill="#96dbb433" points={[[x(low),y(low.y)],[x(next),y(next.y)],[x(nextHigh),y(nextHigh.y)],[x(high),y(high.y)]].map(p=>p.join(",")).join(" ")}/>:null;})}
      {overlay&&<path d={path(overlay.weekly)} fill="none" stroke="var(--info)" strokeWidth="2" strokeDasharray="5 4"/>}
      {area && (()=>{const segments:Point[][]=[];let segment:Point[]=[];for(const p of samples){if(p.y===null){if(segment.length)segments.push(segment);segment=[];}else segment.push(p);}if(segment.length)segments.push(segment);return segments.map((part,i)=><path key={i} d={path(part)+` L${x(part.at(-1)!)},${y(min)} L${x(part[0])},${y(min)} Z`} fill="var(--accent)" opacity=".1"/>);})()}
      {!bars&&<path d={path(points)} fill="none" stroke="var(--accent)" strokeWidth="2"/>}
      {samples.map((p,i)=>p.y===null?null:bars?<rect key={i} x={x(p)-2} y={y(p.y)} width="4" height={Math.max(0,y(0)-y(p.y))}/>:<circle key={i} cx={x(p)} cy={y(p.y)} r={points.length>300?1:3}/>)}
      {point&&<line x1={x(point)} x2={x(point)} y1="20" y2="195" stroke="var(--text)" strokeDasharray="3 3"/>}
      <text x="64" y="218" textAnchor="start" fontSize="10" fill="var(--muted)">{points[0].label}</text><text x="576" y="218" textAnchor="end" fontSize="10" fill="var(--muted)">{points.at(-1)!.label}</text>
    </svg>
    <label className="field">بررسی نقطه<input aria-label={"بررسی نقاط " + metric[0]} type="range" min={0} max={points.length-1} value={selected??0} onChange={e=>setSelected(+e.target.value)} dir="ltr"/></label>
    <p role="status" className="metric-note">{point?`${point.label} · ${format(point.y,metric[3])} ${unit}`:"برای مشاهده مقدار، نمودار را لمس کنید یا از کنترل نقطه استفاده کنید."}</p>
    {overlay&&<p className="metric-note">پیوسته: شبانه · خط‌چین: میانگین هفت‌روزه · نوار: محدوده پایه شخصی گارمین</p>}
    {sourceHref&&<p className="notice">نمودار برای نمایش نمونه‌برداری شده است. <Link className="button" href={sourceHref}>تمام نمونه‌های اصلی</Link></p>}
    <details><summary>{sourceHref?"نمونه‌های نمایشی و توضیح شاخص":"داده‌های اصلی و توضیح شاخص"}</summary><p className="muted">{metric[2]}</p><div className="garmin-table" tabIndex={0} role="region" aria-label="جدول داده‌ها"><table><thead><tr><th>زمان</th><th>{metric[0]} ({unit})</th>{overlay&&<><th>میانگین هفت‌روزه</th><th>حد پایین</th><th>حد بالا</th></>}</tr></thead><tbody>{points.slice(page*100,(page+1)*100).map((p,i)=><tr key={i}><td>{p.label}</td><td><bdi>{format(p.y,metric[3])}</bdi></td>{overlay&&[overlay.weekly,overlay.lower,overlay.upper].map((s,k)=><td key={k}>{format(s[page*100+i]?.y??null,metric[3])}</td>)}</tr>)}</tbody></table></div><div className="toolbar"><button className="button" disabled={page===0} onClick={()=>setPage(page-1)}>قبلی</button><span>{page+1} / {Math.ceil(points.length/100)}</span><button className="button" disabled={(page+1)*100>=points.length} onClick={()=>setPage(page+1)}>بعدی</button></div></details>
  </section>;
}
