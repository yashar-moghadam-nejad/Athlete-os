"use client";
import { useActionState,useState,type ReactNode } from "react";
import { saveBody } from "../../app/(workspace)/body/actions";
import { Submit } from "../../components/mvp-forms";
import { jalali,parseCalendar } from "../../lib/dates";
import { allFields,specs,segments,frequencies,refKeys,type Values } from "./fields";
import type { Entry } from "./analytics";

const errors:Record<string,string>={invalid:"مقادیر واردشده، تاریخ یا محدوده‌های مرجع را بررسی کنید. وزن و مدل دستگاه الزامی هستند.",conflict:"این آنالیز تغییر کرده است؛ صفحه را بازخوانی کنید.",missing:"آنالیز پیدا نشد.",failure:"ثبت انجام نشد. دوباره تلاش کنید."};
function Section({title,children}:{title:string;children:ReactNode}){return <section className="paper-section"><h3>{title}</h3>{children}</section>;}
export function PaperForm({row,previous,now}:{row?:Entry;previous?:Entry;now:string}){
  const [values,setValues]=useState<Record<string,string>>(()=>Object.fromEntries(allFields.map(f=>[f.key,String(row?.values[f.key]??(!row&&["personName","height","gender","clinic","deviceUnit"].includes(f.key)?previous?.values[f.key]??"":""))])));
  const [device,setDevice]=useState(row?.device??previous?.device??"X-CONTACT 356");
  const [calendar,setCalendar]=useState("gregorian");
  const [date,setDate]=useState(row?.testDate??now);
  const [time,setTime]=useState(row?.testTime??"");
  const [state,action]=useActionState(saveBody,{error:null});
  const set=(key:string,value:string)=>setValues(old=>({...old,[key]:value}));
  function input(key:string,required=false){
    const f=specs.get(key)!;
    const common={name:key,value:values[key]??"",onChange:(e:React.ChangeEvent<HTMLInputElement|HTMLSelectElement>)=>set(key,e.target.value),"aria-label":f.label+" "+(f.unit??""),required};
    if(f.kind==="select")return <select {...common}><option value="">—</option>{f.choices?.map(v=><option key={v}>{v}</option>)}</select>;
    return <input {...common} type={f.kind==="date"?"date":"text"} inputMode={f.kind==="number"?"decimal":undefined} maxLength={f.kind==="number"?18:key==="notes"?4000:200} placeholder="—"/>;
  }
  function field(key:string){const f=specs.get(key)!;return <label key={key} className="paper-field"><span>{f.label}{f.unit&&<small> {f.unit}</small>}</span>{input(key,key==="weight")}</label>;}
  function mirror(key:string){return <output className="paper-output">{values[key]||"—"}</output>;}
  function refs(key:string){return <><td>{input(key+"Min")}</td><td>{input(key+"Max")}</td><td>{input(key+"Status")}</td></>;}
  function segmentTable(type:"slm"|"mbf"){return <table className="paper-table"><thead><tr><th>Segment</th><th>kg</th><th>Min</th><th>Max</th><th>Status</th></tr></thead><tbody>{segments.map(([key,label])=><tr key={key}><th>{label}</th><td>{input(type+"_"+key)}</td>{refs(type+"_"+key)}</tr>)}</tbody></table>;}
  return <form action={action} className="paper-wrap">
    <input type="hidden" name="operation" value={row?"edit":"create"}/>{row&&<><input type="hidden" name="id" value={row.id}/><input type="hidden" name="version" value={row.version}/></>}
    {state.error&&<p className="feedback error" role="alert">{Object.hasOwn(errors,state.error)?errors[state.error]:errors.failure}</p>}
    <div className="paper" dir="ltr">
      <div className="paper-header"><div className="paper-id">{field("reportId")}<label className="paper-field"><span>Date *</span><div className="paper-date"><select aria-label="Calendar" name="calendar" value={calendar} onChange={e=>{const parsed=parseCalendar(date,calendar);setCalendar(e.target.value);setDate(parsed?(e.target.value==="persian"?jalali(parsed):parsed):"");}}><option value="gregorian">Gregorian</option><option value="persian">Persian</option></select><input name="testDate" required value={date} onChange={e=>setDate(e.target.value)} aria-label="Test date" placeholder="YYYY-MM-DD" maxLength={10}/></div></label><label className="paper-field"><span>Time (24h)</span><input name="testTime" value={time} onChange={e=>setTime(e.target.value)} placeholder="HH:mm:ss" maxLength={8}/></label></div><div>{field("personName")}<div className="paper-demographics">{field("height")}<label className="paper-field"><span>Weight kg</span>{mirror("weight")}</label>{field("age")}{field("gender")}</div>{field("clinic")}</div></div>
      <label className="paper-device"><input name="device" required maxLength={100} value={device} onChange={e=>setDevice(e.target.value)} aria-label="Device model"/></label>
      <div className="paper-columns"><div className="paper-column">
        <Section title="Body Composition (kg)"><div className="composition-stack">
          <div className="comp-row c1"><div>{field("weight")}</div><div>{field("stdWeight")}</div></div>
          <div className="comp-row c2"><div>{field("lbm")}</div><div>{field("mbf")}</div></div>
          <div className="comp-row c3">{["slm","smm","mineral"].map(field)}</div>
          <div className="comp-row c4">{["tbw","protein"].map(field)}</div>
        </div><details><summary>Reference ranges &amp; status</summary><table className="paper-table"><thead><tr><th>Metric</th><th>Min</th><th>Max</th><th>Status</th></tr></thead><tbody>{refKeys.map(k=><tr key={k}><th>{specs.get(k)?.label??k}</th>{refs(k)}</tr>)}</tbody></table></details></Section>
        <Section title="Body Status"><table className="paper-table body-status"><thead><tr><th>Metric</th><th>Under</th><th>Optimal</th><th>Over</th><th>Value</th></tr></thead><tbody>{["weight","bmi","pbf","slm","smm"].map(k=><tr key={k}><th>{specs.get(k)?.label}</th><td colSpan={3}><div className="status-scale"><i/><i/><i/></div></td><td>{["weight","slm","smm"].includes(k)?mirror(k):input(k)}</td></tr>)}</tbody></table>{field("slmPct")}</Section>
        <Section title="Abdominal Analysis">{["vfl","vfa","whr","ac"].map(k=><div key={k} className="abdomen-line">{field(k)}{field(k+"Ref")}</div>)}</Section>
        <Section title="Control Guide"><table className="paper-table control-table"><thead><tr><th>Metric</th><th>Measured data</th><th>Control</th><th>Goal to Control</th></tr></thead><tbody>{[["mbf","mbfControl","goalControl"],["slm","slmControl","controlWeek"],["weight","weightControl","controlDuration"]].map(([k,c,g])=><tr key={k}><th>{specs.get(k)?.label}</th><td>{mirror(k)}</td><td>{input(c)}</td><td>{field(g)}</td></tr>)}</tbody></table><div className="paper-calories">{field("calorieControl")}<label className="paper-field"><span>from T.E.E (kcal)</span>{mirror("tee")}</label>{["dietReduce","dietPrescription","exerciseConsume","exercisePrescription"].map(field)}</div></Section>
        <Section title="Body Composition Change"><table className="paper-table"><thead><tr><th>Date</th><th>Weight kg</th><th>P.B.F %</th><th>S.L.M kg</th></tr></thead><tbody><tr>{["prevDate","prevWeight","prevPbf","prevSlm"].map(k=><td key={k}>{input(k)}</td>)}</tr></tbody></table><p className="paper-caption">Previous results printed on the paper; not added as a separate test.</p></Section>
      </div><div className="paper-column">
        <Section title="Body Type"><div className="body-matrix">{Array.from({length:9},(_,i)=>{const r=String(Math.floor(i/3)+1),c=String(i%3+1),active=values.bodyTypeRow===r&&values.bodyTypeCol===c;return <button key={i} type="button" aria-label={"Body type row "+r+" column "+c} aria-pressed={active} className={active?"selected":""} onClick={()=>setValues(old=>({...old,bodyTypeRow:r,bodyTypeCol:c}))}>{active?values.bodyType||"✓":""}</button>;})}</div><input type="hidden" name="bodyTypeRow" value={values.bodyTypeRow}/><input type="hidden" name="bodyTypeCol" value={values.bodyTypeCol}/><button className="paper-clear" type="button" onClick={()=>setValues(old=>({...old,bodyTypeRow:"",bodyTypeCol:""}))}>Clear matrix</button>{field("bodyType")}<div className="paper-demographics"><label>P.B.F {mirror("pbf")}</label><label>B.M.I {mirror("bmi")}</label></div></Section>
        <Section title="Segmental S.L.M">{segmentTable("slm")}</Section>
        <Section title="Segmental M.B.F">{segmentTable("mbf")}</Section>
        <Section title="Balance">{["upperLower","leftRight","ecwRatio","ecwStatus","bcm","bmr","tee","amb","score"].map(field)}</Section>
        <Section title="Study Impedance (Ω)">{field("totalImpedance")}<table className="paper-table"><thead><tr><th>Freq.</th>{frequencies.map(f=><th key={f}>{f}K</th>)}</tr></thead><tbody>{[segments[1],segments[0],segments[4],segments[3],segments[2]].map(([k,label])=><tr key={k}><th>{label}</th>{frequencies.map(f=><td key={f}>{input("imp_"+k+"_"+f)}</td>)}</tr>)}</tbody></table><div className="paper-demographics">{["systolic","diastolic","pulse"].map(field)}</div></Section>
      </div></div>
      <details className="paper-context"><summary>Measurement conditions (optional)</summary><div className="paper-demographics">{["deviceUnit","fasted","hoursAfterMeal","hoursAfterExercise","hydration","notes"].map(field)}</div></details>
    </div><div className="paper-save"><p className="muted">فقط وزن، تاریخ و مدل دستگاه الزامی است. موارد ثبت‌نشده خالی بمانند.</p><Submit>ذخیره آنالیز</Submit></div>
  </form>;
}
