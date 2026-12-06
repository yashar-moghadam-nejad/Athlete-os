// Paper field names and units; preserve reported values, not derived clinical classifications.
export type Value=number|string;
export type Values=Record<string,Value>;
export type Field={key:string;label:string;unit?:string;kind:"number"|"text"|"select"|"date";choices?:string[];min?:number;max?:number;integer?:boolean};
export const segments=[["la","Lt. Arm"],["ra","Rt. Arm"],["ll","Lt. Leg"],["rl","Rt. Leg"],["tr","Trunk"]] as const;
export const frequencies=["5","20","50","100","250","500","1000"] as const;
export const n=(key:string,label:string,unit="",min=0,max=1000000,integer=false):Field=>({key,label,unit,kind:"number",min,max,integer});
export const t=(key:string,label:string):Field=>({key,label,kind:"text"});
export const s=(key:string,label:string,choices:string[]):Field=>({key,label,kind:"select",choices});
export const statusChoices=["Under","Optimal","Over","Well","Low","High","Borderline","Normal"];
export const base=[t("reportId","ID"),t("personName","Name"),n("height","Height","cm",1,300),n("weight","Weight","kg",0.1,1000),n("age","Age","yrs",0,150,true),s("gender","Gender",["Male","Female","Other"]),t("clinic","Clinic")];
export const composition=[n("stdWeight","Std. wt.","kg"),n("lbm","L.B.M","kg"),n("mbf","M.B.F","kg"),n("slm","S.L.M","kg"),n("smm","S.M.M","kg"),n("mineral","Mineral","kg"),n("tbw","T.B.W","L"),n("protein","Protein","kg")];
export const bodyStatus=[n("bmi","B.M.I","kg/m²"),n("pbf","P.B.F","%",0,100),n("slmPct","S.L.M","%",0,300)];
export const abdominal=[n("vfl","V.F.L","level"),n("vfa","V.F.A","cm²"),n("whr","W.H.R","ratio",0,10),n("ac","A.C","cm")];
export const abdomenRefs=[t("vflRef","V.F.L reference / bands"),t("vfaRef","V.F.A reference"),t("whrRef","W.H.R reference"),t("acRef","A.C reference")];
export const control=[n("mbfControl","M.B.F Control","kg",-1000,1000),n("slmControl","S.L.M Control","kg",-1000,1000),n("weightControl","Weight Control","kg",-1000,1000),n("goalControl","Target to Control","kg",-1000,1000),n("controlWeek","Control / Week","kg",-1000,1000),n("controlDuration","Duration to Control","week"),n("calorieControl","You need to control","kcal",-100000,100000),n("dietReduce","By diet — Reduce","kcal",-100000,100000),n("dietPrescription","Diet prescription","kcal"),n("exerciseConsume","By exercise — Consume","kcal"),n("exercisePrescription","Exercise prescription","kcal")];
export const metrics=[n("ecwRatio","E.C.W./T.B.W.","ratio",0,1),s("ecwStatus","E.C.W./T.B.W. status",["Optimal","Borderline","Over"]),n("bcm","B.C.M.","kg"),n("bmr","B.M.R.","kcal"),n("tee","T.E.E.","kcal"),n("amb","A.M.B.","yrs"),n("score","Total score","/100",0,100)];
export const refFields=(key:string)=>[n(key+"Min","Ref. min"),n(key+"Max","Ref. max"),s(key+"Status","Status",statusChoices)];
export const refKeys=["weight","lbm","mbf","slm","smm","mineral","tbw","protein","bmi","pbf","bcm"] as const;
export const segmentFields=(type:"slm"|"mbf")=>segments.flatMap(([key,label])=>[n(type+"_"+key,label,"kg"),...refFields(type+"_"+key)]);
export const balance=[s("upperLower","Upper–Lower",["Balanced","Unbalanced"]),s("leftRight","Left–Right",["Balanced","Unbalanced"])];
export const bodyType=[t("bodyType","Body Type"),n("bodyTypeRow","Matrix row (1–3)","",1,3,true),n("bodyTypeCol","Matrix column (1–3)","",1,3,true)];
export const impedance=[n("totalImpedance","Impedance","Ω"),...segments.flatMap(([key,label])=>frequencies.map(f=>n("imp_"+key+"_"+f,label+" "+f+" kHz","Ω")))];
export const vitals=[n("systolic","Systolic","mmHg"),n("diastolic","Diastolic","mmHg"),n("pulse","Pulse","bpm")];
export const previous=[{key:"prevDate",label:"Previous Date",kind:"date"} as Field,n("prevWeight","Weight","kg"),n("prevPbf","P.B.F","%",0,100),n("prevSlm","S.L.M","kg")];
export const context=[t("deviceUnit","Device ID / serial (optional)"),s("fasted","Fasted",["Yes","No","Unknown"]),n("hoursAfterMeal","Hours since meal","h"),n("hoursAfterExercise","Hours since exercise","h"),t("hydration","Hydration / conditions"),t("notes","Notes")];
export const allFields=[...base,...composition,...bodyStatus,...abdominal,...abdomenRefs,...control,...metrics,...refKeys.flatMap(refFields),...segmentFields("slm"),...segmentFields("mbf"),...balance,...bodyType,...impedance,...vitals,...previous,...context];
export const specs=new Map(allFields.map(f=>[f.key,f]));
export const numeric=(v:Values,key:string)=>typeof v[key]==="number"?v[key] as number:null;
export const display=(v:Values,key:string)=>v[key]??"—";
export const kpis=[["weight","وزن","kg"],["mbf","توده چربی (MBF/BFM)","kg"],["pbf","درصد چربی (PBF)","%"],["smm","عضله اسکلتی (SMM)","kg"],["slm","توده نرم بدون چربی (SLM)","kg"],["ffm","توده بدون چربی (FFM؛ محاسبه)","kg"],["lbm","توده بدون چربی گزارش‌شده (LBM)","kg"],["bmi","شاخص توده بدن (BMI)","kg/m²"],["tbw","آب بدن (TBW)","L"],["protein","پروتئین","kg"],["mineral","مواد معدنی","kg"],["bmr","متابولیسم پایه (BMR)","kcal"],["tee","مصرف انرژی (TEE)","kcal"],["vfl","سطح چربی احشایی (VFL)","level"],["vfa","مساحت چربی احشایی (VFA)","cm²"],["whr","نسبت کمر به باسن (WHR)","ratio"],["ac","دور شکم (AC)","cm"],["ecwRatio","ECW/TBW","ratio"],["bcm","توده سلولی بدن (BCM)","kg"],["score","امتیاز دستگاه","/100"]] as const;
export function metric(v:Values,key:string):number|null{
  if(key==="ffm"){const w=numeric(v,"weight"),f=numeric(v,"mbf");return w!==null&&f!==null&&w>=f?w-f:null;}
  return numeric(v,key);
}
