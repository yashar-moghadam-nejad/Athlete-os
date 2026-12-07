"use client";
import {useActionState,useState} from "react";
import {Submit} from "../../components/mvp-forms";
import {createIntegration,type CreateState} from "./actions";
import {datasetNames} from "./registry";
import {labels} from "./labels";
import {datasetNames as v2Names,registry as v2Registry} from "./v2/registry";

const initial:CreateState={};
export function CreateIntegrationForm(){
 const [mode,setMode]=useState("synthetic"),[show,setShow]=useState(false),[copy,setCopy]=useState(false);
 const [version,setVersion]=useState("v1");
 const [state,action]=useActionState(createIntegration,initial);
 return <><form action={action}>
  <label className="field">نام اتصال<input name="name" required maxLength={80} placeholder="ChatGPT Sites"/></label>
  <label className="field">نسخه API<select name="version" value={version} onChange={e=>setVersion(e.target.value)}><option value="v1">V5 / API v1</option><option value="v2">V6 / API v2 (پیش‌نمایش)</option></select></label>
  <label className="field">نوع اتصال<select name="mode" value={mode} onChange={e=>setMode(e.target.value)}>
   <option value="synthetic">آزمایشی (داده ساختگی)</option><option value="live">داده واقعی (نیازمند تأیید)</option>
  </select></label>
  <label className="field">مدت اعتبار<select name="days" defaultValue="7">
   <option value="1">۱ روز</option><option value="7">۷ روز</option><option value="30">۳۰ روز</option><option value="90">۹۰ روز</option>
  </select></label>
  <fieldset><legend>مجوز مشاهده داده‌ها</legend>
   {version==="v2"?v2Names.filter(key=>mode!=="live"||!v2Registry[key].provider).map(key=><label className="setting-row" key={key}><span>{key}</span><input type="checkbox" name={v2Registry[key].scope}/></label>):datasetNames.map(key=><label className="setting-row" key={key}><span>{labels[key]}</span><input type="checkbox" name={key}/></label>)}
  </fieldset>
  {mode==="live"&&<><p className="muted">داده‌های انتخاب‌شده به سرویس خارجی منتقل می‌شوند. مجوزهای دیگر غیرفعال می‌مانند.</p>
   <label className="setting-row"><span>انتقال داده‌های واقعی انتخاب‌شده را تأیید می‌کنم</span><input name="confirmLive" type="checkbox" required/></label>
   <label className="setting-row"><span>شرایط Garmin Personal API و مجاز بودن پردازش، انتقال و نگهداری این داده‌ها توسط سرویس مقصد را بررسی و تأیید کرده‌ام (برای داده‌های گارمین الزامی است)</span><input name="confirmGarmin" type="checkbox"/></label>
  </>}
  <Submit>ایجاد کلید اتصال</Submit>
 </form>
 {state.error&&<p role="alert" className="feedback warning">{state.error}</p>}
 {state.token&&<section className="panel" aria-label="کلید اتصال">
  <p>کلید فقط یک‌بار نمایش داده می‌شود. آن را مستقیماً در بخش مدیریت Secret سرویس مقصد قرار دهید؛ در چت یا Git ارسال نکنید.</p>
  <label className="field">کلید اتصال<input type={show?"text":"password"} readOnly autoComplete="off" spellCheck={false} dir="ltr" value={state.token}/></label>
  <div className="dialog-actions"><button type="button" className="button" onClick={()=>setShow(v=>!v)}>{show?"پنهان‌کردن":"نمایش کلید"}</button>
   <button type="button" className="button" onClick={async()=>{try{await navigator.clipboard.writeText(state.token!);setCopy(true);}catch{setCopy(false);}}}>کپی کلید</button>
  </div>{copy&&<p role="status">کلید کپی شد.</p>}
 </section>}</>;
}
