"use client";
import {useActionState,useCallback,useEffect,useRef,useState,type FormEvent,type KeyboardEvent} from "react";
import {saveBody} from "../../app/(workspace)/body/actions";
import {jalali,parseCalendar} from "../../lib/dates";
import {allFields,specs,segments,frequencies,refKeys,control,context,previous,balance,bodyType,vitals,abdomenRefs} from "./fields";
import {validateBody,type FieldErrors} from "./entry-validation";
import type {Entry} from "./analytics";

const titles=["مشخصات آزمون","ترکیب بدنی","شاخص‌های بدنی","آنالیز سگمنتال","امپدانس"];
const descriptions=["مدل دستگاه و زمان ثبت‌شده روی برگه را وارد کنید.","مقادیر اصلی ترکیب بدن را از روی گزارش وارد کنید.","شاخص‌های گزارش‌شده توسط دستگاه را وارد کنید.","مقادیر هر اندام را بر اساس سمت بدن خود ورزشکار وارد کنید.","فرکانس‌های درج‌شده روی برگه را انتخاب کنید."];
const devices=["InBody 120","X-CONTACT 356","Mediana i35"];
const parts={ra:"بازوی راست",la:"بازوی چپ",tr:"تنه",rl:"پای راست",ll:"پای چپ"} as const;
const order=["ra","la","tr","rl","ll"] as const;
const compositionKeys=["weight","smm","mbf","pbf","tbw","protein","mineral","lbm","slm"];
const indexKeys=["bmi","bmr","tee","vfl","vfa","score"];
const primaryKeys=new Set(["clinic",...compositionKeys,...indexKeys,...segments.flatMap(([k])=>["slm_"+k,"mbf_"+k,"totalImpedance",...frequencies.map(f=>"imp_"+k+"_"+f)])]);
const labels:Record<string,string>={weight:"وزن بدن",smm:"عضله اسکلتی",mbf:"توده چربی",pbf:"درصد چربی",tbw:"آب کل بدن",protein:"پروتئین",mineral:"مواد معدنی",lbm:"توده بدون چربی گزارش‌شده",slm:"توده نرم بدون چربی",bmi:"شاخص توده بدن",bmr:"متابولیسم پایه",tee:"مصرف انرژی کل",vfl:"سطح چربی احشایی",vfa:"مساحت چربی احشایی",score:"امتیاز دستگاه",clinic:"مرکز آنالیز",totalImpedance:"امپدانس کل",personName:"نام",height:"قد",gender:"جنسیت",age:"سن",reportId:"شناسه گزارش",stdWeight:"وزن استاندارد",notes:"یادداشت",deviceUnit:"شناسه یا سریال دستگاه"};
const optionalGroups=[
  {title:"مشخصات تکمیلی و شرایط آزمون",keys:["reportId","personName","height","age","gender",...context.map(f=>f.key)]},
  {title:"شاخص‌ها و توصیه‌های دستگاه",keys:["stdWeight","slmPct","whr","ac",...abdomenRefs.map(f=>f.key),"ecwRatio","ecwStatus","bcm","amb",...balance.map(f=>f.key),...bodyType.map(f=>f.key),...control.map(f=>f.key),...vitals.map(f=>f.key)]},
  {title:"محدوده‌های مرجع و وضعیت",keys:[...refKeys,...segments.flatMap(([k])=>["slm_"+k,"mbf_"+k])].flatMap(k=>[k+"Min",k+"Max",k+"Status"])},
  {title:"آزمون قبلی درج‌شده روی برگه",keys:previous.map(f=>f.key)}
];
const optionalKeys=allFields.filter(f=>!primaryKeys.has(f.key)).map(f=>f.key);
const groupedKeys=new Set(optionalGroups.flatMap(g=>g.keys));
const remaining=optionalKeys.filter(k=>!groupedKeys.has(k));
if(remaining.length)optionalGroups.push({title:"سایر اطلاعات گزارش",keys:remaining});
function stageOf(key:string){
  if(["device","calendar","testDate","testTime","clinic"].includes(key))return 0;
  if(compositionKeys.includes(key))return 1;
  if(indexKeys.includes(key))return 2;
  if(/^(slm|mbf)_(ra|la|tr|rl|ll)$/.test(key))return 3;
  return 4;
}
function fieldLabel(key:string){
  if(labels[key])return labels[key];
  const ref=/^(.*)(Min|Max|Status)$/.exec(key);
  if(ref){const m=/^(slm|mbf)_(ra|la|tr|rl|ll)$/.exec(ref[1]);const name=m?parts[m[2] as keyof typeof parts]+" "+m[1].toUpperCase():labels[ref[1]]??specs.get(ref[1])?.label??ref[1];return name+" — "+({Min:"حداقل",Max:"حداکثر",Status:"وضعیت"}[ref[2] as "Min"|"Max"|"Status"]??"");}
  return specs.get(key)?.label??key;
}
export function PaperForm({row,previous:latest,now}:{row?:Entry;previous?:Entry;now:string}){
  const initialDevice=row?.device??latest?.device??"";
  const [values,setValues]=useState<Record<string,string>>(()=>Object.fromEntries(allFields.map(f=>[f.key,String(row?.values[f.key]??(!row&&["personName","height","gender","clinic","deviceUnit"].includes(f.key)?latest?.values[f.key]??"":""))])));
  const [device,setDevice]=useState(initialDevice);
  const [custom,setCustom]=useState(!!initialDevice&&!devices.includes(initialDevice));
  const [calendar,setCalendar]=useState("persian");
  const [date,setDate]=useState(jalali(row?.testDate??now));
  const [time,setTime]=useState(row?.testTime??"");
  const [step,setStep]=useState(0);
  const [freq,setFreq]=useState<string[]>(()=>frequencies.filter(f=>["5","50","250"].includes(f)||order.some(k=>row?.values["imp_"+k+"_"+f]!==undefined)));
  const [errors,setErrors]=useState<FieldErrors>({});
  const [openGroups,setOpenGroups]=useState<string[]>([]);
  const formRef=useRef<HTMLFormElement>(null);
  const heading=useRef<HTMLHeadingElement>(null);
  const reveal=useCallback((next:number,key?:string)=>{
    setStep(next);
    if(key){
      const group=optionalGroups.find(g=>g.keys.includes(key));
      if(group)setOpenGroups(old=>old.includes(group.title)?old:[...old,group.title]);
      const frequency=/^imp_.*_(\d+)$/.exec(key)?.[1];
      if(frequency)setFreq(old=>old.includes(frequency)?old:[...old,frequency]);
    }
    requestAnimationFrame(()=>{
      if(key){const target=formRef.current?.querySelector<HTMLElement>('[id="body-'+key+'"]');if(target){target.focus();target.scrollIntoView({block:"center"});return;}}
      heading.current?.focus();heading.current?.scrollIntoView({block:"nearest"});
    });
  },[]);
  const showErrors=useCallback((next:FieldErrors)=>{
    setErrors(next);
    const key=Object.keys(next).sort((a,b)=>stageOf(a)-stageOf(b))[0];
    if(key)reveal(stageOf(key),key);
  },[reveal]);
  const [state,action,pending]=useActionState(saveBody,{error:null});
  useEffect(()=>{
    if(!state.fields)return;
    const fields=state.fields;
    const frame=requestAnimationFrame(()=>showErrors(fields));
    return ()=>cancelAnimationFrame(frame);
  },[state.fields,showErrors]);
  const set=(key:string,value:string)=>{setValues(old=>({...old,[key]:value}));clear(key);};
  function clear(key:string){setErrors(old=>{const next={...old};delete next[key];if(key.endsWith("Min"))delete next[key.slice(0,-3)+"Max"];return next;});}
  function validate(){return formRef.current?validateBody(new FormData(formRef.current),now).errors:{};}
  function advance(){
    const next=Object.fromEntries(Object.entries(validate()).filter(([k])=>stageOf(k)===step));
    if(Object.keys(next).length){showErrors(next);return;}
    reveal(Math.min(4,step+1));
  }
  function submit(e:FormEvent<HTMLFormElement>){
    if(step!==4){e.preventDefault();advance();return;}
    const next=validate();
    if(Object.keys(next).length){e.preventDefault();showErrors(next);}
  }
  function enter(e:KeyboardEvent<HTMLFormElement>){
    if(e.key!=="Enter"||!(e.target instanceof HTMLInputElement)||e.target.type==="hidden")return;
    e.preventDefault();
    const inputs=[...e.currentTarget.querySelectorAll<HTMLElement>("input:not([type=hidden]),select,textarea")].filter(el=>el.getClientRects().length&&!el.matches(":disabled"));
    const next=inputs[inputs.indexOf(e.target)+1];
    if(next)next.focus();else if(step<4)advance();
  }
  function message(key:string){return errors[key]?<span className="field-error" id={"body-error-"+key}>{errors[key]}</span>:null;}
  function attrs(key:string){return {id:"body-"+key,"aria-invalid":!!errors[key],"aria-describedby":errors[key]?"body-error-"+key:undefined};}
  function input(key:string,compact=false){
    const f=specs.get(key)!;
    const common={...attrs(key),name:key,value:values[key]??"","aria-label":compact?key.startsWith("imp_")?parts[key.split("_")[1] as keyof typeof parts]+" "+key.split("_")[2]+" kHz":parts[key.split("_")[1] as keyof typeof parts]+" "+key.split("_")[0].toUpperCase():fieldLabel(key),onChange:(e:React.ChangeEvent<HTMLInputElement|HTMLSelectElement|HTMLTextAreaElement>)=>set(key,e.target.value)};
    return <>{f.kind==="select"?<select {...common}><option value="">—</option>{f.choices?.map(v=><option key={v}>{v}</option>)}</select>:key==="notes"?<textarea {...common} rows={3} maxLength={4000}/>:<input {...common} type="text" dir={f.kind==="number"||f.kind==="date"?"ltr":undefined} inputMode={f.kind==="number"?"decimal":undefined} maxLength={f.kind==="number"?18:f.kind==="date"?10:200} placeholder={f.kind==="date"?"YYYY-MM-DD":"—"} required={key==="weight"}/>}{message(key)}</>;
  }
  function field(key:string){const f=specs.get(key)!;return <label className="entry-field" key={key} htmlFor={"body-"+key}><span>{fieldLabel(key)}{key==="weight"?" *":""}</span><small dir="ltr">{f.label}{f.unit?" · "+f.unit:""}</small>{input(key)}</label>;}
  return <form ref={formRef} action={action} onSubmit={submit} onKeyDown={enter} noValidate className="body-entry" aria-busy={pending}>
    <input type="hidden" name="operation" value={row?"edit":"create"}/>{row&&<><input type="hidden" name="id" value={row.id}/><input type="hidden" name="version" value={row.version}/></>}
    <fieldset disabled={pending} className="entry-fieldset">
      <nav className="entry-steps" aria-label="مراحل ثبت">{titles.map((title,i)=><button type="button" key={title} aria-current={i===step?"step":undefined} onClick={()=>reveal(i)}><span>{i+1}</span><small>{title}</small></button>)}</nav>
      <section className="entry-panel">
        <p className="entry-progress">مرحله {step+1} از ۵</p>
        <h2 tabIndex={-1} ref={heading}>{titles[step]}</h2><p className="muted">{descriptions[step]}</p>
        {state.error&&state.error!=="invalid"&&<p role="alert" className="feedback error">{state.error==="conflict"?"این آنالیز تغییر کرده است؛ قبل از تلاش دوباره صفحه را بازخوانی کنید.":state.error==="missing"?"آنالیز پیدا نشد.":"ثبت انجام نشد. دوباره تلاش کنید."}</p>}
        {(Object.keys(errors).length>0||state.error==="invalid"&&!state.fields)&&<p role="alert" className="feedback error">فیلدهای مشخص‌شده را بررسی کنید.</p>}
        <section hidden={step!==0} className="entry-grid">
          <div className="entry-field entry-wide"><label htmlFor={custom?"body-device-select":"body-device"}>مدل دستگاه *</label><select aria-label="انتخاب مدل دستگاه" id={custom?"body-device-select":"body-device"} aria-invalid={!!errors.device} aria-describedby={errors.device?"body-error-device":undefined} value={custom?"other":device} onChange={e=>{setCustom(e.target.value==="other");setDevice(e.target.value==="other"?"":e.target.value);clear("device");}}><option value="">انتخاب دستگاه</option>{devices.map(d=><option key={d}>{d}</option>)}<option value="other">سایر دستگاه‌ها</option></select>{custom?<input {...attrs("device")} name="device" value={device} onChange={e=>{setDevice(e.target.value);clear("device");}} placeholder="نام مدل دستگاه" required maxLength={100}/>:<input type="hidden" name="device" value={device}/>}{message("device")}</div>
          <label className="entry-field">تقویم<select name="calendar" value={calendar} onChange={e=>{const iso=parseCalendar(date,calendar);setCalendar(e.target.value);setDate(iso?(e.target.value==="persian"?jalali(iso):iso):"");clear("testDate");}}><option value="persian">شمسی</option><option value="gregorian">میلادی</option></select></label>
          <label className="entry-field">تاریخ آزمون *<input {...attrs("testDate")} name="testDate" dir="ltr" value={date} onChange={e=>{setDate(e.target.value);clear("testDate");}} required placeholder="YYYY-MM-DD" maxLength={10}/>{message("testDate")}</label>
          <label className="entry-field">ساعت آزمون<input {...attrs("testTime")} name="testTime" dir="ltr" value={time} onChange={e=>{setTime(e.target.value);clear("testTime");}} placeholder="HH:mm" maxLength={8}/>{message("testTime")}</label>
          {field("clinic")}
        </section>
        <section hidden={step!==1} className="entry-grid">{compositionKeys.map(field)}</section>
        <section hidden={step!==2} className="entry-grid">{indexKeys.map(field)}</section>
        <section hidden={step!==3} className="entry-content"><p className="muted">SLM توده نرم بدون چربی است؛ مقدار عضله اسکلتی خالص نیست. MBF توده چربی است.</p><table className="entry-table"><thead><tr><th>اندام</th><th>SLM (kg)</th><th>MBF (kg)</th></tr></thead><tbody>{order.map(k=><tr key={k}><th scope="row">{parts[k]}</th><td>{input("slm_"+k,true)}</td><td>{input("mbf_"+k,true)}</td></tr>)}</tbody></table></section>
        <section hidden={step!==4} className="entry-content">
          {field("totalImpedance")}
          <div className="entry-chips" aria-label="فرکانس‌ها">{frequencies.map(f=><button type="button" key={f} aria-pressed={freq.includes(f)} onClick={()=>setFreq(old=>old.includes(f)?old.filter(v=>v!==f):[...old,f])}>{f} kHz</button>)}</div>
          <p className="muted">با پنهان‌کردن فرکانس، مقدار واردشده حذف نمی‌شود. برای حذف، فیلد را خالی کنید.</p>
          <div className="entry-scroll" tabIndex={0} role="region" aria-label="جدول امپدانس"><table className="entry-table entry-imp"><thead><tr><th>اندام</th>{frequencies.map(f=><th key={f} hidden={!freq.includes(f)}>{f} kHz<br/>Ω</th>)}</tr></thead><tbody>{order.map(k=><tr key={k}><th scope="row">{parts[k]}</th>{frequencies.map(f=><td key={f} hidden={!freq.includes(f)}>{input("imp_"+k+"_"+f,true)}</td>)}</tr>)}</tbody></table></div>
          <h3>اطلاعات تکمیلی (اختیاری)</h3>
          {optionalGroups.map(group=><details key={group.title} open={openGroups.includes(group.title)} onToggle={e=>{const open=e.currentTarget.open;setOpenGroups(old=>open?old.includes(group.title)?old:[...old,group.title]:old.filter(t=>t!==group.title));}}><summary>{group.title}</summary><div className="entry-grid">{group.keys.map(field)}</div></details>)}
        </section>
      </section>
      <footer className="entry-footer"><small>فقط دستگاه، تاریخ و وزن الزامی هستند.</small><div><button type="button" className="button" disabled={step===0||pending} onClick={()=>reveal(step-1)}>قبلی</button>{step<4?<button type="button" className="button primary" onClick={advance}>مرحله بعد</button>:<button className="button primary" type="submit" disabled={pending}>{pending?"در حال ثبت…":"ذخیره آنالیز"}</button>}</div></footer>
    </fieldset>
  </form>;
}
