import {ascii,parseCalendar} from "../../lib/dates.ts";
import {allFields,numeric,type Values} from "./fields.ts";

export type FieldErrors=Record<string,string>;
export function validateBody(form:FormData,now:string){
  const read=(key:string)=>{const raw=form.get(key);return typeof raw==="string"?raw.trim():"";};
  const errors:FieldErrors={};
  const date=parseCalendar(read("testDate"),read("calendar"));
  if(!date)errors.testDate="تاریخ معتبر وارد کنید.";
  else if(date>now)errors.testDate="تاریخ آزمون نباید در آینده باشد.";
  const time=ascii(read("testTime"));
  if(time&&!/^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/.test(time))errors.testTime="ساعت را به شکل HH:mm یا HH:mm:ss وارد کنید.";
  const device=read("device");
  if(!device||device.length>100)errors.device="مدل دستگاه الزامی است (حداکثر ۱۰۰ نویسه).";
  const values:Values={};
  for(const field of allFields){
    const raw=read(field.key);
    if(!raw){if(field.key==="weight")errors.weight="وزن بدن الزامی است.";continue;}
    if(field.kind==="number"){
      const str=ascii(raw).replace("٫",".").replace("−","-");
      if(!/^[+-]?\d+(?:\.\d+)?$/.test(str)){errors[field.key]="عدد معتبر وارد کنید.";continue;}
      const value=Number(str),min=field.min??0,max=field.max??1000000;
      if(!Number.isFinite(value)||value<min||value>max){errors[field.key]="مقدار باید بین "+min+" و "+max+" باشد.";continue;}
      if(field.integer&&!Number.isInteger(value)){errors[field.key]="عدد صحیح وارد کنید.";continue;}
      values[field.key]=value;
    }else if(field.kind==="date"){
      const previous=parseCalendar(raw,"gregorian");
      if(!previous||!date||previous>date){errors[field.key]="تاریخ قبلی باید معتبر و قبل از یا برابر تاریخ آزمون باشد.";continue;}
      values[field.key]=previous;
    }else if(field.kind==="select"){
      if(!field.choices?.includes(raw)){errors[field.key]="یکی از گزینه‌های معتبر را انتخاب کنید.";continue;}
      values[field.key]=raw;
    }else{
      const max=field.key==="notes"?4000:200;
      if(raw.length>max){errors[field.key]="حداکثر "+max+" نویسه مجاز است.";continue;}
      values[field.key]=raw;
    }
  }
  for(const key of Object.keys(values).filter(k=>k.endsWith("Min"))){
    const maxKey=key.slice(0,-3)+"Max",lo=numeric(values,key),hi=numeric(values,maxKey);
    if(lo!==null&&hi!==null&&lo>hi)errors[maxKey]="حداکثر محدوده مرجع نباید کوچک‌تر از حداقل باشد.";
  }
  return {errors,date,time:time?(time.length===5?time+":00":time):null,device,values};
}
export class BodyValidationError extends Error {
  readonly fields:FieldErrors;
  constructor(fields:FieldErrors){super("invalid");this.fields=fields;}
}
