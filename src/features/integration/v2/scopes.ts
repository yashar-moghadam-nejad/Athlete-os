export const datasets = [
  "activity", "detail", "catalog", "health", "heart", "hrv", "fitness", "sleep",
  "sleep_context", "fit", "body", "races",
] as const;

export type Dataset = typeof datasets[number];
export const v2Scope = (dataset: Dataset) => `v2:${dataset}` as const;
export const isGarmin = (dataset: Dataset) => dataset !== "body" && dataset !== "races";

export const datasetLabels: Record<Dataset, string> = {
  activity: "خلاصه تمرین‌ها", detail: "جزئیات تمرین‌ها", catalog: "انواع تمرین گارمین", health: "سلامت روزانه",
  heart: "ضربان قلب", hrv: "تغییرپذیری ضربان قلب", fitness: "آمادگی هوازی", sleep: "خواب ثبت‌شده",
  sleep_context: "نیاز خواب و چرت", fit: "نمونه‌ها و بخش‌های تمرین FIT", body: "آنالیز بدن", races: "مسابقات",
};
