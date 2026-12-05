export function duration(seconds: number | null | undefined) {
  if (seconds == null || !Number.isFinite(seconds) || seconds < 0) return "—";
  const s = Math.round(seconds);
  return [Math.floor(s/3600), Math.floor(s%3600/60), s%60].map(n=>String(n).padStart(2,"0")).join(":");
}
export function pace(speed: number | null, metres: number = 1000) {
  if (speed == null || speed <= 0 || !Number.isFinite(speed)) return null;
  const seconds = Math.round(metres/speed);
  return `${Math.floor(seconds/60)}:${String(seconds%60).padStart(2,"0")}`;
}
export function sportName(group: string | null) {
  return ({running:"دویدن",cycling:"دوچرخه‌سواری",swimming:"شنا",gym:"بدنسازی",multisport:"چندورزشی",water:"ورزش آبی",outdoor:"فضای باز",winter:"ورزش زمستانی",team:"ورزش تیمی",racket:"ورزش راکتی",diving:"غواصی",motor:"ورزش موتوری"} as Record<string,string>)[group ?? ""] ?? "سایر ورزش‌ها";
}
