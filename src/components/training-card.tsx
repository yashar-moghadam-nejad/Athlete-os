"use client";
import { useState } from "react";
import type { TrainingSession } from "@prisma/client";
import { Modal } from "./dialog";
import { number } from "../lib/dates";
import { slots,sports,sportColors } from "../lib/options";

type Session = Pick<TrainingSession,"sport"|"slot"|"trainingType"|"targetDurationMin"|"targetDistanceM"|"targetIntensity"|"notes">;
export function TrainingCard({row,dateLabel}:{row:Session;dateLabel:string}){
  const [open,setOpen]=useState(false);
  const sport=sports[row.sport];
  const duration=row.targetDurationMin===null?null:number(row.targetDurationMin)+" دقیقه";
  const distance=row.targetDistanceM===null?null:row.sport==="SWIMMING"?number(row.targetDistanceM)+" متر":number(row.targetDistanceM/1000)+" کیلومتر";
  const summary=[duration,distance].filter(Boolean).join(" · ");
  return <>
    <button type="button" className="session-card session-card-trigger" style={{borderInlineStartColor:sportColors[row.sport]}} aria-haspopup="dialog" aria-label={"جزئیات "+sport+(row.trainingType?"، "+row.trainingType:"")+"، "+dateLabel+"، "+slots[row.slot]} onClick={()=>setOpen(true)}>
      <strong className="sport-label" style={{color:sportColors[row.sport]}}>{sport}</strong>
      {row.trainingType&&<strong dir="auto">{row.trainingType}</strong>}
      {summary&&<small>{summary}</small>}
    </button>
    <Modal open={open} title="جزئیات فعالیت" onClose={()=>setOpen(false)}>
      {open&&<>
        <div className="training-detail-heading" style={{borderInlineStartColor:sportColors[row.sport]}}><h3>{sport}</h3><p className="muted">{dateLabel} · {slots[row.slot]}</p></div>
        <dl className="training-detail-list">
          {([["نوع ورزش",sport],["تاریخ",dateLabel],["نوبت",slots[row.slot]],["نوع تمرین",row.trainingType],["مدت هدف",duration],["مسافت هدف",distance],["شدت هدف",row.targetIntensity]] as const).map(([label,value])=><div key={label}><dt>{label}</dt><dd dir="auto">{value??"—"}</dd></div>)}
        </dl>
        <section className="training-detail-notes"><h3>توضیحات</h3><p dir="auto">{row.notes||"توضیحاتی ثبت نشده است."}</p></section>
        <div className="dialog-actions"><button className="button" type="button" onClick={()=>setOpen(false)}>بستن</button></div>
      </>}
    </Modal>
  </>;
}
