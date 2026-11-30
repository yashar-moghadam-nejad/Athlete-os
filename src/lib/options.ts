export const sports={RUNNING:"دویدن",CYCLING:"دوچرخه‌سواری",SWIMMING:"شنا",STRENGTH:"بدنسازی",MOBILITY:"موبیلیتی",RECOVERY:"ریکاوری",OTHER:"سایر",REST:"استراحت"} as const;
export const sportColors={RUNNING:"#7eabfa",CYCLING:"#f0b65f",SWIMMING:"#40c4ce",STRENGTH:"#b99df5",MOBILITY:"#5ee0ad",RECOVERY:"#e9a0cc",OTHER:"#abb4c0",REST:"#919eac"} as const;
export const slots={AM:"صبح",PM:"عصر"} as const;
export const raceTypes={RUNNING:"دویدن",TRIATHLON:"تریاتلون",CYCLING:"دوچرخه‌سواری",SWIMMING:"شنا",OTHER:"سایر"} as const;
export const registration={NOT_REGISTERED:"ثبت‌نام نشده",REGISTERED:"ثبت‌نام شده",CLOSED:"ثبت‌نام بسته شده"} as const;
export const raceStatuses={PLANNED:"برنامه‌ریزی‌شده",COMPLETED:"تکمیل‌شده",CANCELLED:"لغوشده",DNS:"عدم شروع",DNF:"عدم اتمام"} as const;

// Active selection list; legacy enum values remain readable for existing records.
export const activitySports=["STRENGTH","SWIMMING","CYCLING","RUNNING"] as const;
export type ActivitySport=typeof activitySports[number];
export function isActivitySport(value:string):value is ActivitySport{return activitySports.some(key=>key===value);}
