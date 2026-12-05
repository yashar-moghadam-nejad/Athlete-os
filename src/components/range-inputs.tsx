"use client";
import {useState} from "react";
import {jalali,parseCalendar} from "../lib/dates";
export function RangeInputs({from,to}:{from:string;to:string}){
  const [calendar,setCalendar]=useState("persian");
  const [start,setStart]=useState(jalali(from)),[end,setEnd]=useState(jalali(to));
  const change=(next:string)=>{const a=parseCalendar(start,calendar),b=parseCalendar(end,calendar);setStart(a?next==="persian"?jalali(a):a:"");setEnd(b?next==="persian"?jalali(b):b:"");setCalendar(next);};
  return <><label className="field">تقویم ورود<select name="calendar" value={calendar} onChange={e=>change(e.target.value)}><option value="persian">شمسی</option><option value="gregorian">میلادی</option></select></label><label className="field">تاریخ مبنا / شروع<input name="from" value={start} onChange={e=>setStart(e.target.value)} dir="ltr" required maxLength={10}/></label><label className="field">پایان سفارشی<input name="to" value={end} onChange={e=>setEnd(e.target.value)} dir="ltr" maxLength={10}/></label></>;
}
