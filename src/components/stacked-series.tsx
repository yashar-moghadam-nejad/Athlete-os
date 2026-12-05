"use client";
import {useState} from "react";
import type {Metric} from "../features/garmin/metrics";
import type {Point} from "./series";
import {duration} from "../features/garmin/format";
export function StackedSeries({title,series}:{title:string;series:{metric:Metric;points:Point[]}[]}){
  const [selected,setSelected]=useState(0),[page,setPage]=useState(0);
  const count=series[0]?.points.length??0;
  if(!count||!series.some(s=>s.points.some(p=>p.y!==null)))return null;
  const palette=["#8ca8e5","#d7ad64","#6cb9cd","#ab95cf","#96dbb4","#edc783"];
  const colors=series.map(({metric},i)=>({running:"#8ca8e5",cycling:"#d7ad64",swimming:"#6cb9cd",gym:"#ab95cf"} as Record<string,string>)[metric[1]]??palette[i%palette.length]);
  const totals=Array.from({length:count},(_,i)=>series.reduce((n,s)=>n+(s.points[i]?.y??0),0));
  const max=Math.max(1,...totals),width=Math.max(560,count*8),stride=(width-64)/count;
  const unit=series[0].metric[3],display=(v:number|null)=>v===null?"ثبت نشده":unit==="s"?duration(v):v.toLocaleString("fa-IR",{maximumFractionDigits:1});
  const index=Math.min(selected,count-1);
  return <section className="panel"><h3>{title}</h3><p className="metric-note">{unit==="s"?"محور زمان: دقیقه":"واحد: "+unit} · ارتفاع هر ستون مجموع اجزای موجود است؛ اجزای غایب صفر فرض نمی‌شوند.</p><ul className="garmin-legend">{series.map(({metric},i)=><li key={metric[1]}><span style={{background:colors[i]}}/>{metric[0]}</li>)}</ul>
    <div className="garmin-table" dir="ltr" tabIndex={0} role="region" aria-label={title}><svg viewBox={`0 0 ${width} 220`} style={{display:"block",marginInline:"auto",width:count<=30?"100%":Math.max(width,560),maxHeight:count<=30?230:undefined}} role="img" aria-label={title} onPointerDown={e=>{const r=e.currentTarget.getBoundingClientRect();setSelected(Math.max(0,Math.min(count-1,Math.floor(((e.clientX-r.left)/r.width*width-56)/stride))));}}>
      {[0,.5,1].map(t=><g key={t}><line x1="56" x2={width} y1={180-t*150} y2={180-t*150} stroke="var(--chart-grid)"/><text x="48" y={184-t*150} textAnchor="end" fontSize="11" fill="var(--muted)">{Math.round(max*t/(unit==="s"?60:1))}</text></g>)}
      {totals.map((_,day)=>{let bottom=180;return <g key={day}>{series.map(({metric,points},i)=>{const value=points[day]?.y;if(value===null||value===undefined)return null;const height=150*value/max;bottom-=height;return <rect key={metric[1]} x={56+day*stride} y={bottom} width={stride*.75} height={height} fill={colors[i]}><title>{points[day].label} · {metric[0]} · {display(value)}</title></rect>;})}{(count<=7||day%Math.ceil(count/5)===0)&&<text x={56+day*stride} y="204" textAnchor="start" fontSize="9" fill="var(--muted)">{series[0].points[day].label}</text>}</g>;})}
    </svg></div>
    <label className="field">بررسی روز<input type="range" min={0} max={count-1} value={index} onChange={e=>setSelected(+e.target.value)} dir="ltr"/></label><p role="status" className="metric-note">{series[0].points[index].label} · {series.map(s=>s.metric[0]+": "+display(s.points[index]?.y??null)).join(" · ")}</p>
    <details><summary>جدول روزها</summary><div className="garmin-table" tabIndex={0} role="region" aria-label="جدول داده‌ها"><table><thead><tr><th>روز</th>{series.map(s=><th key={s.metric[1]}>{s.metric[0]}</th>)}</tr></thead><tbody>{series[0].points.slice(page*100,(page+1)*100).map((p,i)=><tr key={i}><td>{p.label}</td>{series.map(s=><td key={s.metric[1]}><bdi>{display(s.points[page*100+i]?.y??null)}</bdi></td>)}</tr>)}</tbody></table></div><div className="toolbar"><button className="button" disabled={!page} onClick={()=>setPage(page-1)}>قبلی</button><button className="button" disabled={(page+1)*100>=count} onClick={()=>setPage(page+1)}>بعدی</button></div></details>
  </section>;
}
