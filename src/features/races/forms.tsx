import type { Race } from "@prisma/client";
import { FormModal,ConfirmForm,Submit,DateField,RaceStatusFields } from "../../components/mvp-forms";
import { iso,jalali } from "../../lib/dates";
import { raceTypes,registration } from "../../lib/options";
import { formatDuration } from "../../lib/validation";
import { raceAction } from "../../app/(workspace)/races/actions";
export function RaceForm({row,now}:{row?:Race;now:string}){
  return <form action={raceAction}><input type="hidden" name="operation" value={row?"edit":"create"}/>{row&&<><input type="hidden" name="id" value={row.id}/><input type="hidden" name="version" value={row.version}/></>}
    <label className="field">نام مسابقه<input name="name" required maxLength={150} defaultValue={row?.name} dir="auto"/></label>
    <label className="field">نوع مسابقه<select name="type" defaultValue={row?.raceType??"RUNNING"}>{Object.entries(raceTypes).map(([v,l])=><option key={v} value={v}>{l}</option>)}</select></label>
    <DateField value={jalali(row?iso(row.raceDate):now)}/>
    <label className="field">محل برگزاری<input name="location" maxLength={200} defaultValue={row?.location??""} dir="auto"/></label>
    <div className="form-grid"><label className="field">مسافت<input name="distance" inputMode="decimal" defaultValue={row?.distanceM==null?"":row.distanceM/1000}/></label><label className="field">واحد<select name="unit"><option value="km">کیلومتر</option><option value="m">متر</option></select></label></div>
    <label className="field">توضیح مسافت<input name="distanceNotes" maxLength={300} defaultValue={row?.distanceNotes??""}/></label>
    <label className="field">زمان هدف (ساعت:دقیقه:ثانیه)<input name="target" dir="ltr" placeholder="02:30:00" defaultValue={formatDuration(row?.targetFinishSeconds??null)}/></label>
    <label className="field">وضعیت ثبت‌نام<select name="registration" defaultValue={row?.registrationStatus??"NOT_REGISTERED"}>{Object.entries(registration).map(([v,l])=><option key={v} value={v}>{l}</option>)}</select></label>
    <RaceStatusFields status={row?.raceStatus??"PLANNED"} actual={formatDuration(row?.actualFinishSeconds??null)}/>
    <label className="field">لینک رسمی<input name="url" type="url" dir="ltr" maxLength={2048} defaultValue={row?.officialUrl??""}/></label>
    <label className="field">توضیحات<textarea name="notes" maxLength={4000} defaultValue={row?.notes??""}/></label><div className="dialog-actions"><Submit>ذخیره مسابقه</Submit></div>
  </form>;
}
export function AddRace({now}:{now:string}) {return <FormModal primary label="+ مسابقه جدید" title="تعریف مسابقه"><RaceForm now={now}/></FormModal>;}
export function RaceControls({row,now,active}:{row:Race;now:string;active:boolean}){
  const hidden=<><input type="hidden" name="id" value={row.id}/><input type="hidden" name="version" value={row.version}/></>;
  return <div className="mini-actions"><FormModal label="ویرایش" title="ویرایش مسابقه"><RaceForm row={row} now={now}/></FormModal>{active&&<form action={raceAction}>{hidden}<input type="hidden" name="operation" value={row.isPrimary?"unprimary":"primary"}/><Submit className="button">{row.isPrimary?"حذف هدف اصلی":"انتخاب هدف اصلی"}</Submit></form>}<ConfirmForm action={raceAction} label="حذف" question="مسابقه و اطلاعات ثبت‌شده آن حذف شود؟">{hidden}<input type="hidden" name="operation" value="delete"/></ConfirmForm></div>;
}
