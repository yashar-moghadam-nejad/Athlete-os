"use client";
import { useState,type ReactNode } from "react";
import { useFormStatus } from "react-dom";
import { Modal } from "./dialog";

export function Submit({children,className="button primary"}:{children:ReactNode;className?:string}) {
  const {pending}=useFormStatus();
  return <button type="submit" className={className} disabled={pending}>{pending?"در حال ثبت…":children}</button>;
}
export function FormModal({label,title,children,primary=false}:{label:string;title:string;children:ReactNode;primary?:boolean}){
  const [open,setOpen]=useState(false);
  return <><button type="button" className={"button"+(primary?" primary":"")} onClick={()=>setOpen(true)}>{label}</button><Modal open={open} title={title} onClose={()=>setOpen(false)}>{children}</Modal></>;
}
export function ConfirmForm({action,children,label,question}:{action:(form:FormData)=>Promise<void>;children:ReactNode;label:string;question:string}){
  return <FormModal label={label} title="تأیید عملیات"><p>{question}</p><form action={action}>{children}<input type="hidden" name="confirmed" value="yes"/><div className="dialog-actions"><Submit className="button danger">{label}</Submit></div></form></FormModal>;
}
export function DateField({label="تاریخ",value, name="date",required=true}:{label?:string;value:string;name?:string;required?:boolean}){
  const [calendar,setCalendar]=useState("persian");
  const [date,setDate]=useState(value);
  function toggle(next:string){
    // Only convert the existing value when it has an exact calendar counterpart.
    // The parent passes the initial Persian representation; clear edited input rather than guess.
    setCalendar(next);setDate(next==="persian"?value:"");
  }
  return <fieldset className="date-field"><legend>{label}</legend><label className="field">نوع تقویم<select name="calendar" value={calendar} onChange={e=>toggle(e.target.value)}><option value="persian">شمسی</option><option value="gregorian">میلادی</option></select></label><label className="field">{calendar==="persian"?"تاریخ شمسی (سال/ماه/روز)":"تاریخ میلادی"}<input name={name} dir="ltr" value={date} onChange={e=>setDate(e.target.value)} required={required} placeholder={calendar==="persian"?"1405/09/07":"2026-11-28"} maxLength={10}/></label></fieldset>;
}
export function TrainingOptionalFields({sport:initial,children}:{sport:string;children:ReactNode}) {
  const [sport,setSport]=useState(initial);
  const choices=[["RUNNING","دویدن"],["CYCLING","دوچرخه‌سواری"],["SWIMMING","شنا"],["STRENGTH","بدنسازی"],["MOBILITY","موبیلیتی"],["RECOVERY","ریکاوری"],["OTHER","سایر"],["REST","استراحت"]];
  return <><label className="field">ورزش<select name="sport" value={sport} onChange={e=>setSport(e.target.value)}>{choices.map(([v,l])=><option key={v} value={v}>{l}</option>)}</select></label><fieldset disabled={sport==="REST"} hidden={sport==="REST"}>{children}</fieldset></>;
}
export function RaceStatusFields({status:initial,actual}:{status:string;actual:string}){
  const [status,setStatus]=useState(initial);
  const [finish,setFinish]=useState(actual);
  return <><label className="field">وضعیت مسابقه<select name="status" value={status} onChange={e=>{if(e.target.value!=="COMPLETED"&&finish&&!window.confirm("با تغییر وضعیت، زمان واقعی پایان پاک می‌شود. ادامه می‌دهید؟"))return;setStatus(e.target.value);if(e.target.value!=="COMPLETED")setFinish("");}}>{[["PLANNED","برنامه‌ریزی‌شده"],["COMPLETED","تکمیل‌شده"],["CANCELLED","لغوشده"],["DNS","عدم شروع"],["DNF","عدم اتمام"]].map(([v,l])=><option key={v} value={v}>{l}</option>)}</select></label>{status==="COMPLETED"&&<label className="field">زمان واقعی اتمام (ساعت:دقیقه:ثانیه)<input name="actual" dir="ltr" value={finish} onChange={e=>setFinish(e.target.value)} placeholder="02:30:00"/></label>}</>;
}
