import {allFields, specs} from "../../body/fields.ts";
import {activity, health, hrv, sleep, type Metric} from "../../garmin/metrics.ts";
import {datasets,type Dataset} from "./scopes.ts";
import reviewed from "./reviewed-record-fields.json" with {type:"json"};

export const classifications = [
  "exposed", "derived", "alias", "internal", "private", "unverified", "unavailable",
] as const;
export type Classification = typeof classifications[number];
export type ValueType = "number" | "integer" | "code" | "date" | "boolean" | "reference" | "number_array";
export type Retrieval = "column" | "json" | "derived" | "sample" | "fit_attribute";
export const equality = ["eq", "ne"] as const;
export const comparison = [...equality, "lt", "lte", "gt", "gte"] as const;
export const statistics = ["count", "min", "max", "avg", "sum"] as const;

export type Field = {
  name: string;
  sourcePath: string;
  retrieval: Retrieval;
  type: ValueType;
  definition: string;
  unit: string | null;
  nullable: boolean;
  activityTypes: "all_where_recorded";
  availability: "source_optional" | "required_for_row" | "normalized_on_sync";
  privacy: "approved_athlete_analytical";
  classification: "exposed" | "derived";
  operators: readonly string[];
  aggregations: readonly string[];
  values?: readonly string[];
};

export type Decision = {path:string; classification:Classification; reason:string};

export function field(name: string, type: ValueType, definition: string, unit: string | null,
  sourcePath = name, retrieval: Retrieval = "json", options: {required?: boolean; values?: readonly string[]; sum?: boolean} = {}): Field {
  const numeric = type === "number" || type === "integer";
  return {
    name, sourcePath, type, definition, unit, retrieval, nullable: !options.required,
    activityTypes: "all_where_recorded",
    availability: options.required ? "required_for_row" : "source_optional",
    privacy: "approved_athlete_analytical",
    classification: retrieval === "derived" ? "derived" : "exposed",
    operators: numeric || type === "date" ? comparison : type === "reference" || type === "number_array" ? [] : equality,
    aggregations: numeric ? options.sum ? statistics : statistics.slice(0, 4) : type === "reference" ? [] : ["count"],
    ...(options.values ? {values: options.values} : {}),
  };
}

const day = (column = "date") => field("date", "date", "Source Gregorian calendar day.", "YYYY-MM-DD", column, "column", {required:true});
const number = (name:string, definition:string, unit:string|null, path=name) => field(name,"number",definition,unit,path);
const code = (name:string, definition:string, path:string, values:readonly string[]) => field(name,"code",definition,null,path,"json",{values});
const reference = (name:string, definition:string) => field(name,"reference",definition,null,name,"derived");
const supportedHealth = Object.entries(health)
  .filter(([name]) => name !== "averageHeartRate")
  .map(([name, metric]) => metricField(name, metric));
const providerActivity = [
  ["averageRunningCadenceInStepsPerMinute","Average running cadence","steps/min"],
  ["maxRunningCadenceInStepsPerMinute","Maximum running cadence","steps/min"],
  ["averageBikingCadenceInRevPerMinute","Average cycling cadence","rpm"],
  ["maxBikingCadenceInRevPerMinute","Maximum cycling cadence","rpm"],
  ["averageSwimCadenceInStrokesPerMinute","Average swim cadence","strokes/min"],
  ["maxSwimCadenceInStrokesPerMinute","Maximum swim cadence","strokes/min"],
  ["avgWheelchairCadence","Average wheelchair cadence","strokes/min"],
  ["maxWheelchairCadence","Maximum wheelchair cadence","strokes/min"],
  ["avgJumpRopeCadence","Average jump rope cadence","repetitions/min"],
  ["maxJumpRopeCadence","Maximum jump rope cadence","repetitions/min"],
  ["avgPower","Average power","W"],["normPower","Normalized power","W"],["max20MinPower","20-minute maximum average power","W"],
  ["avgGroundContactTime","Average ground contact time","ms"],["avgStrideLength","Average stride length","cm"],
  ["avgVerticalOscillation","Average vertical oscillation","cm"],["avgVerticalRatio","Average vertical ratio","%"],
  ["lactateThresholdBpm","Recorded lactate threshold heart rate","bpm"],["aerobicTrainingEffect","Aerobic training effect",null],
  ["minRespirationRate","Minimum respiratory rate","breaths/min"],["maxRespirationRate","Maximum respiratory rate","breaths/min"],
  ["avgRespirationRate","Average respiratory rate","breaths/min"],
] as const;
const providerActivityExtras = (prefix="") => [
  ...providerActivity.map(([name,definition,unit])=>number(name,definition,unit,prefix+name)),
  ...[1,2,5,10,20,30,60,120,300,600,1200,1800,3600,7200,18000].map(seconds =>
    number("maxAvgPower_"+seconds,"Maximum average power over a "+seconds+" second interval.","W",prefix+"maxAvgPower_"+seconds)),
  ...["hr","power"].flatMap(kind=>Array.from({length:kind==="hr"?5:7},(_,i)=>
    number(kind+"TimeInZone_"+(i+1),"Time spent in "+kind+" zone "+(i+1)+".","s",prefix+kind+"TimeInZone_"+(i+1)))),
];
const supportedActivity = (prefix = "") => Object.entries(activity).flatMap(([name, metric]) => {
  if (["trainingEffectLabel","poolLength","totalWork","groundContactBalanceLeft"].includes(name)) return [];
  const columns = ["duration","distance","calories"];
  return [!prefix && columns.includes(name)
    ? field(name,"number",metric[1],metric[3],name,"column",{sum:true})
    : metricField(name,metric,prefix+name)];
});
function metricField(name:string, metric:Metric, path=name) {
  return field(name,"number",metric[1],metric[3] || null,path,"json",{sum:metric[4]==="sum"});
}

const bodyPrivate = new Set(["reportId","personName","clinic","deviceUnit","notes","prevDate"]);
export function bodyDecision(key:string): Decision {
  const spec = specs.get(key);
  if (!spec) throw new Error("Missing documented body field");
  return bodyPrivate.has(key) || spec.kind==="text"
    ? {path:key,classification:"private",reason:"Free text, identity or clinic context."}
    : Object.hasOwn(reviewed.body,key)
      ? {path:key,classification:"exposed",reason:"Reviewed structured body-device report field."}
      : {path:key,classification:"unverified",reason:"Structured input pending external publication review."};
}
const body = allFields.filter(spec => bodyDecision(spec.key).classification==="exposed").map(spec => {
  const baseKey=spec.key.replace(/(?:Min|Max|Status)$/,"");
  const unit=spec.unit || specs.get(baseKey)?.unit || null;
  const definition=(baseKey!==spec.key ? (specs.get(baseKey)?.label ?? baseKey)+" — " : "")+spec.label;
  return field(spec.key,spec.kind==="select"?"code":spec.integer?"integer":"number",definition,unit,spec.key,"json",{values:spec.choices});
});

const columnCode = (name:string, definition:string, path:string) => field(name,"code",definition,null,path,"column");
const raceColumn = (name:string,type:ValueType,definition:string,unit:string|null,path:string) =>
  field(name,type,definition,unit,path,"column");
const hrvStatus = ["BALANCED","UNBALANCED","LOW","POOR","NONE","INVALID","NOT_ENOUGH_DATA"] as const;
const breathing = ["NONE","LOW","MEDIUM","HIGH","UNMEASURABLE"] as const;

const recordCandidates: Record<Dataset, readonly Field[]> = {
  activity: [
    day(), reference("activity_ref","Opaque reference for the athlete's stored activity."),
    reference("parent_ref","Opaque parent activity reference for a linked child."),
    columnCode("activity_type","Exact Garmin activity type code.","typeKey"),
    columnCode("activity_family","App activity family; see the catalog.","groupKey"), ...supportedActivity(), ...providerActivityExtras(),
  ],
  detail: [
    day(), reference("activity_ref","Reference for the shared summary and detail subject."),
    reference("parent_ref","Reference for an explicitly recorded parent."),
    columnCode("activity_type","Exact Garmin activity type code.","typeKey"),
    columnCode("activity_family","App activity family; see the catalog.","groupKey"), ...supportedActivity("summaryDTO."), ...providerActivityExtras("summaryDTO."),
  ],
  catalog: [
    columnCode("activity_type","Exact, scope-bound Garmin catalog key.","sourceKey"),
    field("parent_type","code","Garmin catalog parent type code.",null,"parent"),
    field("activity_family","code","App activity family derived from the exact code.",null,"sourceKey","derived"),
  ],
  health: [day(), ...supportedHealth,
    number("averageSpO2","Average recorded SpO₂","%","averageSpo2"),number("lowestSpO2","Lowest recorded SpO₂","%","lowestSpo2"),
    number("totalDistanceMeters","Total recorded daily distance","m"),
    number("floorsAscended","Floors ascended","count"),number("floorsDescended","Floors descended","count"),
    number("moderateIntensityMinutes","Moderate intensity minutes","min"),number("vigorousIntensityMinutes","Vigorous intensity minutes","min"),
    ...["Charged","Drained","Highest","Lowest","MostRecent"].map(kind=>number("bodyBattery"+kind+"Value",kind+" daily Body Battery value.",null)),
    number("bodyBatteryDuringSleep","Body Battery charged during sleep.",null),number("bodyBatteryAtWakeTime","Body Battery at wake time.",null),
    number("maxStressLevel","Maximum stress score.","0–100"),
    number("stressDuration","Seconds in low, medium or high stress combined.","s"),
    number("totalStressDuration","Seconds across provider stress categories.","s"),
    number("measurableAwakeDuration","Recorded measurable awake duration.","s"),
    number("measurableAsleepDuration","Recorded measurable asleep duration.","s"),
  ],
  heart: [day(),...["restingHeartRate","maxHeartRate","minHeartRate","lastSevenDaysAvgRestingHeartRate"].map(name =>
    number(name, {restingHeartRate:"Resting heart rate",maxHeartRate:"Maximum heart rate",minHeartRate:"Minimum heart rate",lastSevenDaysAvgRestingHeartRate:"Seven-day average resting heart rate"}[name]!, "bpm"))],
  hrv: [day(), ...Object.entries(hrv).filter(([name])=>name!=="hrvSummary.status").map(([path,metric])=>metricField(path.split(".").pop()!,metric,path)),
    code("status","Provider HRV status.","hrvSummary.status",hrvStatus),
    number("lastNightFiveMinuteHigh","Highest reported five-minute overnight HRV","ms","hrvSummary.lastNight5MinHigh"),
    number("baselineLow","Provider low HRV baseline","ms","hrvSummary.baseline.lowUpper")],
  fitness: [day(), field("sport_code","code","Generic or cycling Garmin source discriminator.",null,"sourceKey","derived",{values:["generic","cycling"]}),
    number("vo2MaxPreciseValue","Precise VO₂ max estimate","mL/kg/min"),number("vo2MaxValue","Nominal VO₂ max estimate","mL/kg/min"),
    field("vo2_max","number","Positive precise VO₂ max, falling back to positive nominal.","mL/kg/min","vo2MaxPreciseValue|vo2MaxValue","derived"),
  ],
  sleep: [day(), ...Object.entries(sleep).filter(([name,metric])=>name!=="sleepQualityTypePK"
    && name!=="breathingDisruptionSeverity" && !name.includes("Timestamp") && Boolean(metric[3]))
    .map(([path,metric])=>metricField(path.includes(".")?"overall_score":path,metric,path)),
    code("breathing_disruption","Provider category for disrupted sleep breathing.","breathingDisruptionSeverity",breathing),
    number("sleep_start_epoch_ms","Recorded sleep start, UTC epoch milliseconds.","ms","sleepStartTimestampGMT"),
    number("sleep_end_epoch_ms","Recorded sleep end, UTC epoch milliseconds.","ms","sleepEndTimestampGMT"),
    number("lowestSpO2Value","Lowest recorded sleep SpO₂","%"),
    number("lowestRespirationValue","Lowest recorded sleep respiration rate","brpm"),
  ],
  sleep_context: [
    day(), field("target_date","date","Date to which the next recommendation applies.","YYYY-MM-DD","nextSleepNeed.calendarDate"),
    ...["sleepNeed","nextSleepNeed","sleepAlignment"].map(name =>
      field(name+"_available","boolean","Whether a provider "+name+" object was recorded for the source day.",null,name+"_available")),
    number("nap_seconds","Recorded aggregate nap duration, independently of nightly sleep.","s","napTimeSeconds"),
    number("nap_count","Number of reported nap detail entries.","count","napCount"),
    field("nap_details_over_budget","boolean","Whether the provider nap list exceeded the normalizer limit.",null,"napDetailOverBudget"),
    code("alignment_status","Documented provider sleep alignment status.","sleepAlignment.status",["ALIGNED","AHEAD","BEHIND","ON_TRACK","UNKNOWN","UNAVAILABLE"]),
    ...["sleepNeed","nextSleepNeed"].flatMap(group => [
      number(group+"_baseline_min","Baseline sleep need estimate.","min",group+".baseline"),
      number(group+"_actual_min","Provider adjusted sleep need recommendation.","min",group+".actual"),
      number(group+"_bedtime_start_min","Recommendation window start in minutes from local midnight.","min",group+".recommendedBedtimeStartMins"),
      number(group+"_bedtime_end_min","Recommendation window end in minutes from local midnight.","min",group+".recommendedBedtimeEndMins"),
    ]),
    ...["sleepNeedBaselineMins","optimalSleepWindowStartMins","optimalSleepWindowEndMins",
      "optimalSleepWindowMidpointMins","lastSleepMidpointMins"].map(name =>
      number(name,"Garmin Sleep Alignment: "+name+". Clock values are signed minutes from local midnight.","min","sleepAlignment."+name)),
  ],
  fit: [],
  body: [day("test_date"), ...body,
    field("ffm","number","Derived fat-free mass: weight minus fat mass for valid reports.","kg","weight|mbf","derived")],
  races: [day("race_date"),
    raceColumn("race_type","code","Competition discipline.",null,"race_type"),
    raceColumn("race_status","code","Competition lifecycle status.",null,"race_status"),
    raceColumn("registration_status","code","Recorded registration status.",null,"registration_status"),
    raceColumn("distance_m","integer","Planned competition distance.","m","distance_m"),
    raceColumn("target_finish_seconds","integer","Target finish duration.","s","target_finish_seconds"),
    raceColumn("actual_finish_seconds","integer","Recorded finish duration.","s","actual_finish_seconds"),
    raceColumn("is_primary","boolean","Whether this race is the athlete's primary event.",null,"is_primary")],
};

export const recordFields:Record<Dataset,readonly Field[]> = {...recordCandidates};
for(const dataset of datasets) {
  const approved:Record<string,string>=reviewed[dataset];
  recordFields[dataset]=recordCandidates[dataset].filter(f=>Object.hasOwn(approved,f.name)&&approved[f.name]===f.sourcePath);
}

export function verifyReviewedRecordFields() {
  for(const dataset of datasets) {
    const candidates=recordCandidates[dataset];
    const approved:Record<string,string>=reviewed[dataset];
    if(Object.keys(approved).length!==recordFields[dataset].length||candidates.length!==recordFields[dataset].length)
      throw Error("V2 field candidate and publication decisions require review: "+dataset);
  }
}

export const definitions: Record<Dataset,string> = {
  activity:"Garmin activity list observation, including explicitly linked children.",
  detail:"Garmin activity detail snapshot with independent provenance.",
  catalog:"Exact provider activity keys and parent taxonomy, queried without a historical date.",
  health:"Provider-local daily health measurements and estimated energy, movement and stress.",
  heart:"Daily heart summary and indexed heart-rate measurements.",
  hrv:"Daily heart-rate variability summary and indexed readings.",
  fitness:"Provider-local generic and cycling VO₂ max observations.",
  sleep:"Recorded nightly observation and quality/duration measurements.",
  sleep_context:"Independently normalized sleep recommendation/nap context by source day.",
  fit:"Indexed, individually approved decoded FIT message fields, ordered by original ordinal.",
  body:"Structured manual body composition tests by test date.",
  races:"Scheduled and recorded competitions. Date can be in the future.",
};
