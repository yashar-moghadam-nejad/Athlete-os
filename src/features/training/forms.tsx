import type { TrainingSession } from "@prisma/client";
import { FormModal,Submit,ConfirmForm,DateField } from "../../components/mvp-forms";
import { iso,jalali } from "../../lib/dates";
import { slots } from "../../lib/options";
import { SportFields } from "./sport-fields";
import { trainingAction } from "../../app/(workspace)/training/actions";

export function TrainingForm({week,date,slot="AM",row}:{week:string;date:string;slot:"AM"|"PM";row?:TrainingSession}){
  return <form action={trainingAction}><input type="hidden" name="week" value={week}/><input type="hidden" name="operation" value={row?"edit":"create"}/>{row&&<><input type="hidden" name="id" value={row.id}/><input type="hidden" name="version" value={row.version}/></>}
    <SportFields date={jalali(row?iso(row.trainingDate):date)} slot={row?.slot??slot} row={row?{sport:row.sport,trainingType:row.trainingType,targetDurationMin:row.targetDurationMin,targetDistanceM:row.targetDistanceM,targetIntensity:row.targetIntensity,notes:row.notes}:undefined}/>
  </form>;
}
export function AddTraining({week,date,slot}:{week:string;date:string;slot:"AM"|"PM"}){
  return <FormModal label="+ ثبت" title="ثبت جلسه تمرینی"><TrainingForm week={week} date={date} slot={slot}/></FormModal>;
}
export function TrainingControls({row,week,readOnly,destination}:{row:TrainingSession;week:string;readOnly:boolean;destination:string}){
  const hidden=<><input type="hidden" name="week" value={week}/><input type="hidden" name="id" value={row.id}/><input type="hidden" name="version" value={row.version}/></>;
  return <div className="mini-actions">{!readOnly&&<><FormModal label="ویرایش" title="ویرایش یا انتقال تمرین"><TrainingForm week={week} date={iso(row.trainingDate)} slot={row.slot} row={row}/></FormModal><ConfirmForm action={trainingAction} label="حذف" question="این جلسه حذف شود؟">{hidden}<input type="hidden" name="operation" value="delete"/></ConfirmForm></>}
    <FormModal label="کپی" title="کپی مستقل تمرین"><form action={trainingAction}>{hidden}<input type="hidden" name="operation" value="copy"/><DateField label="تاریخ مقصد" name="destination" value={jalali(destination)}/><label className="field">نوبت مقصد<select name="slot" defaultValue={row.slot}>{Object.entries(slots).map(([v,l])=><option key={v} value={v}>{l}</option>)}</select></label><div className="dialog-actions"><Submit>کپی جلسه</Submit></div></form></FormModal>
  </div>;
}
export function CopyWeek({week,destination}:{week:string;destination:string}){
  return <FormModal label="کپی کل هفته" title="کپی مستقل برنامه هفتگی"><p className="muted">تاریخ شنبه هفته مقصد را وارد کنید. مقصد باید خالی و غیرگذشته باشد.</p><form action={trainingAction}><input type="hidden" name="operation" value="copyWeek"/><input type="hidden" name="source" value={week}/><input type="hidden" name="week" value={week}/><DateField label="شنبه هفته مقصد" name="destination" value={jalali(destination)}/><div className="dialog-actions"><Submit>کپی کل برنامه</Submit></div></form></FormModal>;
}
