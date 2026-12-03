import type { Prisma } from "@prisma/client";

export type Value = Prisma.JsonValue | undefined;
export const object = (value: Value): Prisma.JsonObject =>
  value && typeof value === "object" && !Array.isArray(value) ? value : {};
export const at = (data: Value, path: string) => path.split(".").reduce<Value>((value, key) => object(value)[key], data);
export const num = (value: Value) => typeof value === "number" && Number.isFinite(value) && value >= 0 ? value : null;
export const list = (value: Value): Prisma.JsonArray => Array.isArray(value) ? value : [];
export type Metric = readonly [title: string, english: string, description: string, unit: string, rule?: "sum" | "min" | "max" | "average"];

export const health = {
  totalKilocalories: ["کل کالری مصرفی", "Total Calories", "مجموع انرژی مصرف‌شده بدن در روز", "kcal", "sum"],
  activeKilocalories: ["کالری فعالیت", "Active Calories", "انرژی مصرف‌شده بر اثر تحرک و فعالیت", "kcal", "sum"],
  bmrKilocalories: ["کالری استراحت", "Resting Calories", "انرژی تخمینی عملکرد پایه بدن", "kcal", "sum"],
  totalSteps: ["تعداد قدم‌ها", "Steps", "تعداد قدم‌های ثبت‌شده توسط ساعت", "count", "sum"],
  restingHeartRate: ["ضربان قلب استراحت", "Resting Heart Rate", "ضربان قلب تخمینی بدن در حالت استراحت", "bpm"],
  averageHeartRate: ["میانگین ضربان قلب", "Average Heart Rate", "میانگین نمونه‌های موجود ضربان در بازه اندازه‌گیری", "bpm"],
  maxHeartRate: ["حداکثر ضربان قلب", "Maximum Heart Rate", "بیشترین ضربان گزارش‌شده در روز", "bpm", "max"],
  minHeartRate: ["حداقل ضربان قلب", "Minimum Heart Rate", "کمترین ضربان گزارش‌شده در روز", "bpm", "min"],
  averageStressLevel: ["میانگین استرس", "Average Stress", "میانگین فشار فیزیولوژیکی تخمینی بدن", "0–100"],
  restStressDuration: ["زمان استراحت", "Rest Stress Duration", "مدت گزارش‌شده در سطح استراحت", "s", "sum"],
  lowStressDuration: ["استرس کم", "Low Stress Duration", "مدت گزارش‌شده در سطح استرس کم", "s", "sum"],
  mediumStressDuration: ["استرس متوسط", "Medium Stress Duration", "مدت گزارش‌شده در سطح استرس متوسط", "s", "sum"],
  highStressDuration: ["استرس زیاد", "High Stress Duration", "مدت گزارش‌شده در سطح استرس زیاد", "s", "sum"],
  uncategorizedStressDuration: ["زمان دسته‌بندی‌نشده", "Uncategorized Stress Duration", "مدت فاقد طبقه‌بندی استرس", "s", "sum"],
  activityStressDuration: ["زمان فعالیت در سنجش استرس", "Activity Stress Duration", "مدت ثبت‌شده به‌عنوان فعالیت در سنجش استرس", "s", "sum"],
  avgWakingRespirationValue: ["نرخ تنفس بیداری", "Waking Respiration Rate", "تعداد تنفس در دقیقه هنگام بیداری", "brpm"],
} satisfies Record<string, Metric>;

export const sleep = {
  "sleepScores.overall.value": ["امتیاز خواب", "Sleep Score", "ارزیابی کلی کیفیت خواب توسط گارمین", "/100"],
  sleepQualityTypePK: ["کیفیت خواب", "Sleep Quality", "طبقه‌بندی کیفیت خواب توسط گارمین", ""],
  sleepTimeSeconds: ["مدت خواب واقعی", "Total Sleep Duration", "زمان خواب ثبت‌شده بدون چرت", "s"],
  sleepStartTimestampGMT: ["شروع خواب", "Sleep Start Time", "زمان آغاز دوره خواب", ""],
  sleepEndTimestampGMT: ["پایان خواب", "Sleep End Time", "زمان پایان دوره خواب", ""],
  deepSleepSeconds: ["خواب عمیق", "Deep Sleep", "مدت مرحله مرتبط با بازیابی جسمانی", "s"],
  lightSleepSeconds: ["خواب سبک", "Light Sleep", "مدت مرحله سبک و گذار خواب", "s"],
  remSleepSeconds: ["خواب REM", "REM Sleep", "مدت مرحله مرتبط با پردازش حافظه و یادگیری", "s"],
  awakeSleepSeconds: ["مدت بیداری", "Awake Time", "زمان بیداری در بازه خواب", "s"],
  unmeasurableSleepSeconds: ["خواب دسته‌بندی‌نشده", "Unmeasurable Sleep", "مدت خواب بدون مرحله مشخص", "s"],
  avgHeartRate: ["ضربان هنگام خواب", "Sleep Heart Rate", "میانگین ضربان ثبت‌شده در خواب", "bpm"],
  averageRespirationValue: ["تنفس هنگام خواب", "Sleep Respiration", "تعداد تنفس در دقیقه در طول خواب", "brpm"],
  averageSpO2Value: ["اکسیژن خون خواب", "Sleep SpO₂", "اشباع تخمینی اکسیژن خون هنگام خواب", "%"],
  avgSleepStress: ["استرس خواب", "Sleep Stress", "فشار فیزیولوژیکی تخمینی هنگام خواب", "0–100"],
  breathingDisruptionSeverity: ["شدت اختلال تنفس", "Breathing Disruption Severity", "طبقه اختلال تنفس گزارش‌شده هنگام خواب", ""],
  napTimeSeconds: ["چرت روزانه", "Naps", "مجموع مدت چرت‌های ثبت‌شده", "s"],
} satisfies Record<string, Metric>;

export const hrv = {
  "hrvSummary.status": ["وضعیت HRV", "HRV Status", "مقایسه روند HRV با محدوده پایه شخصی از دید گارمین", ""],
  "hrvSummary.lastNightAvg": ["HRV شب گذشته", "Last Night HRV", "میانگین تغییرپذیری فاصله ضربان‌ها در خواب", "ms"],
  "hrvSummary.weeklyAvg": ["میانگین هفت‌روزه HRV", "7-Day Average HRV", "میانگین هفت‌روزه گزارش‌شده توسط گارمین", "ms"],
  "hrvSummary.baseline.balancedLow": ["حد پایین محدوده متعادل", "Balanced Baseline Low", "حد پایین محدوده معمول شخصی HRV", "ms"],
  "hrvSummary.baseline.balancedUpper": ["حد بالای محدوده متعادل", "Balanced Baseline Upper", "حد بالای محدوده معمول شخصی HRV", "ms"],
} satisfies Record<string, Metric>;

export const fitness = {
  generic: ["ظرفیت هوازی دویدن", "Running VO₂ Max", "حداکثر مصرف تخمینی اکسیژن نسبت به وزن در دویدن", "ml/kg/min"],
  cycling: ["ظرفیت هوازی دوچرخه", "Cycling VO₂ Max", "حداکثر مصرف تخمینی اکسیژن نسبت به وزن در دوچرخه‌سواری", "ml/kg/min"],
  threshold: ["ضربان آستانه لاکتات", "Lactate Threshold HR", "ضربان گزارش‌شده متناظر با شدت آستانه لاکتات", "bpm"],
} satisfies Record<string, Metric>;

export const activity = {
  duration: ["مدت تمرین", "Timer Time", "زمان ثبت‌شده فعالیت", "s"],
  movingDuration: ["زمان حرکت", "Moving Time", "مدت حرکت واقعی ورزشکار", "s"],
  elapsedDuration: ["زمان سپری‌شده", "Elapsed Time", "کل زمان شامل توقف‌ها", "s"],
  distance: ["مسافت", "Distance", "طول مسیر یا مسافت ثبت‌شده", "m"],
  calories: ["کالری تمرین", "Calories", "انرژی تخمینی مصرف‌شده در جلسه", "kcal"],
  averageHR: health.averageHeartRate,
  maxHR: health.maxHeartRate,
  minHR: health.minHeartRate,
  elevationGain: ["صعود", "Elevation Gain", "مجموع تغییرات مثبت ارتفاع", "m"],
  elevationLoss: ["نزول", "Elevation Loss", "مجموع تغییرات منفی ارتفاع", "m"],
  averageSpeed: ["سرعت متوسط", "Average Speed", "میانگین سرعت حرکت در جلسه", "m/s"],
  maxSpeed: ["بیشینه سرعت", "Max Speed", "بیشترین سرعت ثبت‌شده در جلسه", "m/s"],
  averageRunCadence: ["کادنس متوسط دویدن", "Average Run Cadence", "تعداد گام در دقیقه", "spm"],
  averageBikeCadence: ["کادنس متوسط دوچرخه", "Average Bike Cadence", "تعداد دور پدال در دقیقه", "rpm"],
  averageSwimCadence: ["نرخ حرکت دست", "Average Swim Cadence", "تعداد حرکت دست در دقیقه", "spm"],
  averageTemperature: ["دمای متوسط", "Average Temperature", "دمای میانگین ثبت‌شده توسط سنسور", "°C"],
  averagePower: ["توان متوسط", "Average Power", "میانگین توان در طول جلسه", "W"],
  maxPower: ["بیشینه توان", "Max Power", "بیشترین توان ثبت‌شده در جلسه", "W"],
  normalizedPower: ["توان نرمال‌شده", "Normalized Power", "توان معادل با لحاظ نوسانات شدت", "W"],
  intensityFactor: ["ضریب شدت", "Intensity Factor", "نسبت توان نرمال‌شده به توان آستانه", ""],
  trainingStressScore: ["امتیاز فشار تمرین", "Training Stress Score", "بار تمرین مبتنی بر شدت و مدت", ""],
  trainingEffect: ["اثر هوازی", "Aerobic Training Effect", "اثر تخمینی تمرین بر سازگاری هوازی", ""],
  anaerobicTrainingEffect: ["اثر بی‌هوازی", "Anaerobic Training Effect", "اثر تخمینی تمرین بر سازگاری بی‌هوازی", ""],
  activityTrainingLoad: ["بار تمرین", "Training Load", "فشار فیزیولوژیکی تخمینی جلسه", ""],
  trainingEffectLabel: ["فایده اصلی تمرین", "Primary Training Benefit", "نوع سازگاری گزارش‌شده", ""],
  groundContactTime: ["زمان تماس زمین", "Ground Contact Time", "مدت تماس پا با زمین", "ms"],
  verticalRatio: ["نسبت عمودی", "Vertical Ratio", "نسبت نوسان عمودی به طول گام", "%"],
  strideLength: ["طول گام", "Stride Length", "طول متوسط هر گام", "cm"],
  verticalOscillation: ["نوسان عمودی", "Vertical Oscillation", "میزان حرکت عمودی بدن", "cm"],
  groundContactBalanceLeft: ["تعادل تماس زمین", "Left Ground Contact Balance", "سهم سمت چپ در زمان تماس پا با زمین", ""],
  maxRunCadence: ["بیشینه کادنس دویدن", "Max Run Cadence", "بیشترین نرخ گام در دقیقه", "spm"],
  maxBikeCadence: ["بیشینه کادنس دوچرخه", "Max Bike Cadence", "بیشترین نرخ گردش پدال", "rpm"],
  maxSwimCadence: ["بیشینه نرخ حرکت دست", "Max Swim Cadence", "بیشترین نرخ حرکت دست در دقیقه", "spm"],
  totalWork: ["کار مکانیکی", "Total Work", "مجموع کار مکانیکی گزارش‌شده در جلسه", "kcal"],
  seatedTime: ["زمان نشسته", "Seated Time", "مدت رکاب‌زدن در حالت نشسته", "s"],
  standingTime: ["زمان ایستاده", "Standing Time", "مدت رکاب‌زدن در حالت ایستاده", "s"],
  maxDepth: ["بیشینه عمق", "Maximum Depth", "بیشترین عمق ثبت‌شده", "m"],
  bottomTime: ["مدت حضور در عمق", "Bottom Time", "زمان گزارش‌شده حضور در عمق", "s"],
  averageStrokeCadence: ["نرخ حرکت", "Average Stroke Cadence", "میانگین تعداد حرکت دست یا پارو در دقیقه", "spm"],
  averageStrokeDistance: ["مسافت در هر حرکت", "Average Stroke Distance", "میانگین مسافت طی‌شده در هر حرکت دست یا پارو", "m"],
  totalNumberOfStrokes: ["تعداد حرکت دست", "Total Strokes", "شمار حرکت‌های ثبت‌شده", "count"],
  waterEstimated: ["تعریق تخمینی", "Estimated Sweat Loss", "مقدار تخمینی مایع ازدست‌رفته", "mL"],
  perceivedWorkoutEffort: ["سختی ادراک‌شده", "Perceived Workout Effort", "شدت گزارش‌شده از دید ورزشکار", ""],
  directWorkoutFeel: ["ارزیابی شخصی", "Workout Feel", "احساس ثبت‌شده ورزشکار نسبت به جلسه", ""],
  avgGradeAdjustedSpeed: ["سرعت تعدیل‌شده با شیب", "Grade-Adjusted Speed", "سرعت معادل با لحاظ شیب", "m/s"],
  differenceStress: ["تغییر استرس", "Stress Change", "اختلاف مقادیر استرس گزارش‌شده در جلسه", ""],
  avgVerticalSpeed: ["سرعت عمودی متوسط", "Average Vertical Speed", "میانگین نرخ تغییر ارتفاع", "m/s"],
  poolLength: ["طول استخر", "Pool Length", "طول یک مسیر استخر", ""],
  numberOfActiveLengths: ["تعداد طول‌ها", "Active Lengths", "شمار طول‌های شناشده", "count"],
  averageSWOLF: ["امتیاز کارایی شنا", "Average SWOLF", "میانگین امتیاز مبتنی بر زمان و حرکت دست در هر طول", ""],
  totalSets: ["مجموع ست‌ها", "Total Sets", "تعداد ست‌های ثبت‌شده", "count"],
  totalReps: ["مجموع تکرارها", "Total Reps", "تعداد تکرارهای ثبت‌شده", "count"],
  lactateThresholdHeartRate: fitness.threshold,
} satisfies Record<string, Metric>;

export function aggregate(metric: Metric, values: readonly Value[]) {
  const valid = values.map(num).filter(value => value !== null);
  if (!valid.length) return null;
  const sum = valid.reduce((total, val) => total + val, 0);
  switch (metric[4]) {
    case "sum": return sum;
    case "min": return Math.min(...valid);
    case "max": return Math.max(...valid);
    default: return sum / valid.length;
  }
}

export const categories: Record<string, string> = {
  NONE: "بدون وضعیت", POOR: "ضعیف", LOW: "پایین", UNBALANCED: "نامتعادل",
  BALANCED: "متعادل", INVALID: "نامعتبر", poor: "ضعیف", average: "متوسط",
  good: "خوب", excellent: "عالی",
};
