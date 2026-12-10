"use client";
import {useActionState,useState} from "react";
import {Submit} from "../../components/mvp-forms";
import {createIntegration,type CreateState} from "./actions";
import {datasetNames} from "./registry";
import {labels} from "./labels";
import {datasetLabels,datasets,v2Scope} from "./v2/scopes";

const initial:CreateState={};
export function CreateIntegrationForm({allowLiveV2}:{allowLiveV2:boolean}){
 const [mode,setMode]=useState("synthetic"),[show,setShow]=useState(false),[copy,setCopy]=useState(false);
 const [version,setVersion]=useState("1");
 const liveAllowed=version==="1"||allowLiveV2;
 const [state,action]=useActionState(createIntegration,initial);
 return <><form action={action}>
  <label className="field">نام اتصال<input name="name" required maxLength={80} placeholder="ChatGPT Sites"/></label>
  <label className="field">نسخه API<select name="version" value={version} onChange={e=>{
   setVersion(e.target.value);if(e.target.value==="2"&&!allowLiveV2)setMode("synthetic");
  }}><option value="1">V1</option><option value="2">V2</option></select></label>
  <label className="field">نوع اتصال<select name="mode" value={mode} onChange={e=>setMode(e.target.value)}>
   <option value="synthetic">آزمایشی (داده ساختگی)</option>{liveAllowed&&<option value="live">داده واقعی (نیازمند تأیید)</option>}
  </select></label>
  <label className="field">مدت اعتبار<select name="days" defaultValue="7">
   <option value="1">۱ روز</option><option value="7">۷ روز</option><option value="30">۳۰ روز</option><option value="90">۹۰ روز</option>
  </select></label>
  <fieldset><legend>مجوز مشاهده داده‌ها</legend>
   {version==="1"
    ? datasetNames.map(key=><label className="setting-row" key={key}><span>{labels[key]}</span><input type="checkbox" name={key}/></label>)
    : datasets.map(key=><label className="setting-row" key={v2Scope(key)}><span>{datasetLabels[key]}</span><input type="checkbox" name={v2Scope(key)}/></label>)}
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
