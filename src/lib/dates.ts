const day = 86400000;
const gregorian = new Intl.DateTimeFormat("en-CA", {timeZone:"Asia/Tehran",calendar:"gregory",numberingSystem:"latn",year:"numeric",month:"2-digit",day:"2-digit"});
const persian = new Intl.DateTimeFormat("en-US-u-ca-persian-nu-latn",{timeZone:"UTC",year:"numeric",month:"2-digit",day:"2-digit"});
const fa = new Intl.DateTimeFormat("fa-IR-u-ca-persian",{timeZone:"UTC",year:"numeric",month:"long",day:"numeric"});
function parts(format: Intl.DateTimeFormat, date: Date) {
  const p = Object.fromEntries(format.formatToParts(date).map(x=>[x.type,x.value]));
  return [p.year,p.month,p.day].join("-");
}
export function ascii(value:string) {
  return value.replace(/[۰-۹٠-٩]/g,c=>String(c.charCodeAt(0)-(c.charCodeAt(0)>=1776?1776:1632)));
}
export function iso(date:Date) { return date.toISOString().slice(0,10); }
export function validISO(value:string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || value<"1900-01-01" || value>"2200-12-31") return false;
  const d=new Date(value+"T00:00:00Z"); return Number.isFinite(d.getTime()) && iso(d)===value;
}
export function asDate(value:string) { if(!validISO(value)) throw new Error("Invalid date"); return new Date(value+"T00:00:00Z"); }
export function today(now=new Date()) { return parts(gregorian,now); }
export function plus(value:string,n:number) { return iso(new Date(asDate(value).getTime()+n*day)); }
export function diff(a:string,b:string) { return Math.round((asDate(a).getTime()-asDate(b).getTime())/day); }
export function weekStart(value:string) { return plus(value,-((asDate(value).getUTCDay()+1)%7)); }
export function isPastWeek(value:string,now=today()) { return weekStart(value)<weekStart(now); }
export function jalali(value:string) { return parts(persian,asDate(value)); }
export function pretty(value:string) { return fa.format(asDate(value)); }
export function parseCalendar(raw:string,calendar:string):string|null {
  const value=ascii(raw.trim()).replaceAll("/","-");
  const m=/^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(value);
  if(!m) return null;
  const normalized=[m[1],m[2].padStart(2,"0"),m[3].padStart(2,"0")].join("-");
  if(calendar==="gregorian") return validISO(normalized)?normalized:null;
  if(calendar!=="persian" || +m[2]<1 || +m[2]>12 || +m[3]<1 || +m[3]>31) return null;
  // The Persian calendar is monotonic. Binary search supported Gregorian date-only range;
  // require an exact round-trip, including leap day.
  let lo=asDate("1900-01-01").getTime()/day,hi=asDate("2200-12-31").getTime()/day;
  while(lo<=hi) {
    const mid=Math.floor((lo+hi)/2),candidate=iso(new Date(mid*day)),p=jalali(candidate);
    if(p===normalized) return candidate;
    if(p<normalized) lo=mid+1; else hi=mid-1;
  }
  return null;
}
export function selectedWeek(value?:string) {
  const current=weekStart(today());
  if(!value || !validISO(value)) return current;
  const start=weekStart(value);
  return validISO(start)&&validISO(plus(start,6))&&validISO(plus(start,7))&&validISO(plus(start,-7))?start:current;
}
export const weekdays=["شنبه","یکشنبه","دوشنبه","سه‌شنبه","چهارشنبه","پنجشنبه","جمعه"];
export const number=(n:number)=>n.toLocaleString("fa-IR",{maximumFractionDigits:3});
export function countdown(date:string,now=today()) {
  const days=diff(date,now); return days<0?null:days===0?"امروز":number(days)+" روز";
}
