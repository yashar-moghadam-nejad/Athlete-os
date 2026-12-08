import {bodyDictionary} from "./body-projection.ts";
import {fitDatasetNames,fitDefinitions} from "./fit-contract.ts";
import {sleepQualifierComponents,sleepQualifierChoices} from "../../garmin/sleep-qualifiers.mjs";
export const datasetNames = [...["body_composition","competitions","activities","activity_details","daily_health","sleep","hrv","fitness","heart_summary","heart_samples","hrv_samples","sleep_naps","activity_splits","activity_split_summaries","activity_exercise_summaries","body_battery_events"],...fitDatasetNames,"sport_catalog"] as const;
export type Dataset = typeof datasetNames[number];
export type Scalar = string | number | boolean | null;
export type Row = Record<string,Scalar>;
export type Field = {id:string;type:"number"|"integer"|"string"|"boolean"|"date"|"timestamp"|"enum";unit:string|null;definition:string;source:string;nullable:boolean;choices?:readonly string[];classification?:"athlete"|"sensitive"};
export type Definition = {dataset:Dataset;scope:string;provider:boolean;fields:readonly Field[]};
const field=(id:string,type:Field["type"],unit:string|null,source:string,definition:string,nullable=true):Field=>({id,type,unit,source,definition,nullable});
const date=field("date","date","YYYY-MM-DD","recorded local date","Recorded Gregorian calendar date; catalog uses observation UTC date",false);
const observed=field("observed_at","timestamp","ISO-8601","record observation","UTC observation or last update timestamp");
const manualBody:Field[]=[date,field("id","string",null,"BodyAnalysis.id","Measurement identifier",false),field("test_time","string",null,"BodyAnalysis.testTime","Recorded local measurement time"),field("device","string",null,"BodyAnalysis.device","Measurement device",false),observed,field("created_at","timestamp","ISO-8601","BodyAnalysis.createdAt","Time the measurement was entered"),...bodyDictionary];
const manualRace:Field[]=[date,field("id","string",null,"Race.id","Race identifier",false),field("name","string",null,"Race.name","Event name",false),field("sport","string",null,"Race.raceType","Race discipline",false),field("distance_m","integer","m","Race.distanceM","Planned distance"),field("target_finish_s","integer","s","Race.targetFinishSeconds","Target finish duration"),field("actual_finish_s","integer","s","Race.actualFinishSeconds","Actual finish duration"),field("registration_status","string",null,"Race.registrationStatus","Registration status",false),field("status","string",null,"Race.raceStatus","Race lifecycle status",false),field("is_primary","boolean",null,"Race.isPrimary","Primary race",false),observed,field("created_at","timestamp","ISO-8601","Race.createdAt","Time the race was entered")];
// Explicit reviewed checkpoint fields, not dynamically derived from provider payloads.
const providerFields:Record<string,Field[]> = {
  "activities": [
    {
      "id": "duration",
      "type": "number",
      "unit": "s",
      "definition": "Timer Time",
      "source": "GarminRecord.activity.data.duration | GarminRecord.detail.data.summaryDTO.duration",
      "nullable": true
    },
    {
      "id": "movingDuration",
      "type": "number",
      "unit": "s",
      "definition": "Moving Time",
      "source": "GarminRecord.activity.data.movingDuration | GarminRecord.detail.data.summaryDTO.movingDuration",
      "nullable": true
    },
    {
      "id": "elapsedDuration",
      "type": "number",
      "unit": "s",
      "definition": "Elapsed Time",
      "source": "GarminRecord.activity.data.elapsedDuration | GarminRecord.detail.data.summaryDTO.elapsedDuration",
      "nullable": true
    },
    {
      "id": "distance",
      "type": "number",
      "unit": "m",
      "definition": "Distance",
      "source": "GarminRecord.activity.data.distance | GarminRecord.detail.data.summaryDTO.distance",
      "nullable": true
    },
    {
      "id": "calories",
      "type": "number",
      "unit": "kcal",
      "definition": "Calories",
      "source": "GarminRecord.activity.data.calories | GarminRecord.detail.data.summaryDTO.calories",
      "nullable": true
    },
    {
      "id": "averageHR",
      "type": "number",
      "unit": "bpm",
      "definition": "Average Heart Rate",
      "source": "GarminRecord.activity.data.averageHR | GarminRecord.detail.data.summaryDTO.averageHR",
      "nullable": true
    },
    {
      "id": "maxHR",
      "type": "number",
      "unit": "bpm",
      "definition": "Maximum Heart Rate",
      "source": "GarminRecord.activity.data.maxHR | GarminRecord.detail.data.summaryDTO.maxHR",
      "nullable": true
    },
    {
      "id": "minHR",
      "type": "number",
      "unit": "bpm",
      "definition": "Minimum Heart Rate",
      "source": "GarminRecord.activity.data.minHR | GarminRecord.detail.data.summaryDTO.minHR",
      "nullable": true
    },
    {
      "id": "elevationGain",
      "type": "number",
      "unit": "m",
      "definition": "Elevation Gain",
      "source": "GarminRecord.activity.data.elevationGain | GarminRecord.detail.data.summaryDTO.elevationGain",
      "nullable": true
    },
    {
      "id": "elevationLoss",
      "type": "number",
      "unit": "m",
      "definition": "Elevation Loss",
      "source": "GarminRecord.activity.data.elevationLoss | GarminRecord.detail.data.summaryDTO.elevationLoss",
      "nullable": true
    },
    {
      "id": "averageSpeed",
      "type": "number",
      "unit": "m/s",
      "definition": "Average Speed",
      "source": "GarminRecord.activity.data.averageSpeed | GarminRecord.detail.data.summaryDTO.averageSpeed",
      "nullable": true
    },
    {
      "id": "maxSpeed",
      "type": "number",
      "unit": "m/s",
      "definition": "Max Speed",
      "source": "GarminRecord.activity.data.maxSpeed | GarminRecord.detail.data.summaryDTO.maxSpeed",
      "nullable": true
    },
    {
      "id": "averageRunCadence",
      "type": "number",
      "unit": "spm",
      "definition": "Average Run Cadence",
      "source": "GarminRecord.activity.data.averageRunCadence | GarminRecord.detail.data.summaryDTO.averageRunCadence",
      "nullable": true
    },
    {
      "id": "averageBikeCadence",
      "type": "number",
      "unit": "rpm",
      "definition": "Average Bike Cadence",
      "source": "GarminRecord.activity.data.averageBikeCadence | GarminRecord.detail.data.summaryDTO.averageBikeCadence",
      "nullable": true
    },
    {
      "id": "averageSwimCadence",
      "type": "number",
      "unit": "spm",
      "definition": "Average Swim Cadence",
      "source": "GarminRecord.activity.data.averageSwimCadence | GarminRecord.detail.data.summaryDTO.averageSwimCadence",
      "nullable": true
    },
    {
      "id": "averageTemperature",
      "type": "number",
      "unit": "°C",
      "definition": "Average Temperature",
      "source": "GarminRecord.activity.data.averageTemperature | GarminRecord.detail.data.summaryDTO.averageTemperature",
      "nullable": true
    },
    {
      "id": "averagePower",
      "type": "number",
      "unit": "W",
      "definition": "Average Power",
      "source": "GarminRecord.activity.data.averagePower | GarminRecord.detail.data.summaryDTO.averagePower",
      "nullable": true
    },
    {
      "id": "maxPower",
      "type": "number",
      "unit": "W",
      "definition": "Max Power",
      "source": "GarminRecord.activity.data.maxPower | GarminRecord.detail.data.summaryDTO.maxPower",
      "nullable": true
    },
    {
      "id": "normalizedPower",
      "type": "number",
      "unit": "W",
      "definition": "Normalized Power",
      "source": "GarminRecord.activity.data.normalizedPower | GarminRecord.detail.data.summaryDTO.normalizedPower",
      "nullable": true
    },
    {
      "id": "intensityFactor",
      "type": "number",
      "unit": null,
      "definition": "Intensity Factor",
      "source": "GarminRecord.activity.data.intensityFactor | GarminRecord.detail.data.summaryDTO.intensityFactor",
      "nullable": true
    },
    {
      "id": "trainingStressScore",
      "type": "number",
      "unit": null,
      "definition": "Training Stress Score",
      "source": "GarminRecord.activity.data.trainingStressScore | GarminRecord.detail.data.summaryDTO.trainingStressScore",
      "nullable": true
    },
    {
      "id": "trainingEffect",
      "type": "number",
      "unit": null,
      "definition": "Aerobic Training Effect",
      "source": "GarminRecord.activity.data.trainingEffect | GarminRecord.detail.data.summaryDTO.trainingEffect",
      "nullable": true
    },
    {
      "id": "anaerobicTrainingEffect",
      "type": "number",
      "unit": null,
      "definition": "Anaerobic Training Effect",
      "source": "GarminRecord.activity.data.anaerobicTrainingEffect | GarminRecord.detail.data.summaryDTO.anaerobicTrainingEffect",
      "nullable": true
    },
    {
      "id": "activityTrainingLoad",
      "type": "number",
      "unit": null,
      "definition": "Training Load",
      "source": "GarminRecord.activity.data.activityTrainingLoad | GarminRecord.detail.data.summaryDTO.activityTrainingLoad",
      "nullable": true
    },
    {
      "id": "trainingEffectLabel",
      "type": "string",
      "unit": null,
      "definition": "Primary Training Benefit",
      "source": "GarminRecord.activity.data.trainingEffectLabel | GarminRecord.detail.data.summaryDTO.trainingEffectLabel",
      "nullable": true
    },
    {
      "id": "groundContactTime",
      "type": "number",
      "unit": "ms",
      "definition": "Ground Contact Time",
      "source": "GarminRecord.activity.data.groundContactTime | GarminRecord.detail.data.summaryDTO.groundContactTime",
      "nullable": true
    },
    {
      "id": "verticalRatio",
      "type": "number",
      "unit": "%",
      "definition": "Vertical Ratio",
      "source": "GarminRecord.activity.data.verticalRatio | GarminRecord.detail.data.summaryDTO.verticalRatio",
      "nullable": true
    },
    {
      "id": "strideLength",
      "type": "number",
      "unit": "cm",
      "definition": "Stride Length; for top-level running activity summaries only, positive avgStrideLength is a fallback when canonical value is absent or null.",
      "source": "GarminRecord.activity.data.strideLength | GarminRecord.activity.data.avgStrideLength (conditional running fallback) | GarminRecord.detail.data.summaryDTO.strideLength",
      "nullable": true
    },
    {
      "id": "verticalOscillation",
      "type": "number",
      "unit": "cm",
      "definition": "Vertical Oscillation; for top-level running activity summaries only, positive avgVerticalOscillation is a fallback when canonical value is absent or null.",
      "source": "GarminRecord.activity.data.verticalOscillation | GarminRecord.activity.data.avgVerticalOscillation (conditional running fallback) | GarminRecord.detail.data.summaryDTO.verticalOscillation",
      "nullable": true
    },
    {
      "id": "groundContactBalanceLeft",
      "type": "number",
      "unit": null,
      "definition": "Left Ground Contact Balance",
      "source": "GarminRecord.activity.data.groundContactBalanceLeft | GarminRecord.detail.data.summaryDTO.groundContactBalanceLeft",
      "nullable": true
    },
    {
      "id": "maxRunCadence",
      "type": "number",
      "unit": "spm",
      "definition": "Max Run Cadence; for top-level running activity summaries only, positive maxDoubleCadence is a fallback when canonical value is absent or null.",
      "source": "GarminRecord.activity.data.maxRunCadence | GarminRecord.activity.data.maxDoubleCadence (conditional running fallback) | GarminRecord.detail.data.summaryDTO.maxRunCadence",
      "nullable": true
    },
    {
      "id": "maxBikeCadence",
      "type": "number",
      "unit": "rpm",
      "definition": "Max Bike Cadence",
      "source": "GarminRecord.activity.data.maxBikeCadence | GarminRecord.detail.data.summaryDTO.maxBikeCadence",
      "nullable": true
    },
    {
      "id": "maxSwimCadence",
      "type": "number",
      "unit": "spm",
      "definition": "Max Swim Cadence",
      "source": "GarminRecord.activity.data.maxSwimCadence | GarminRecord.detail.data.summaryDTO.maxSwimCadence",
      "nullable": true
    },
    {
      "id": "totalWork",
      "type": "number",
      "unit": "kcal",
      "definition": "Total Work",
      "source": "GarminRecord.activity.data.totalWork | GarminRecord.detail.data.summaryDTO.totalWork",
      "nullable": true
    },
    {
      "id": "seatedTime",
      "type": "number",
      "unit": "s",
      "definition": "Seated Time",
      "source": "GarminRecord.activity.data.seatedTime | GarminRecord.detail.data.summaryDTO.seatedTime",
      "nullable": true
    },
    {
      "id": "standingTime",
      "type": "number",
      "unit": "s",
      "definition": "Standing Time",
      "source": "GarminRecord.activity.data.standingTime | GarminRecord.detail.data.summaryDTO.standingTime",
      "nullable": true
    },
    {
      "id": "maxDepth",
      "type": "number",
      "unit": "m",
      "definition": "Maximum Depth",
      "source": "GarminRecord.activity.data.maxDepth | GarminRecord.detail.data.summaryDTO.maxDepth",
      "nullable": true
    },
    {
      "id": "bottomTime",
      "type": "number",
      "unit": "s",
      "definition": "Bottom Time",
      "source": "GarminRecord.activity.data.bottomTime | GarminRecord.detail.data.summaryDTO.bottomTime",
      "nullable": true
    },
    {
      "id": "averageStrokeCadence",
      "type": "number",
      "unit": "spm",
      "definition": "Average Stroke Cadence",
      "source": "GarminRecord.activity.data.averageStrokeCadence | GarminRecord.detail.data.summaryDTO.averageStrokeCadence",
      "nullable": true
    },
    {
      "id": "averageStrokeDistance",
      "type": "number",
      "unit": "m",
      "definition": "Average Stroke Distance",
      "source": "GarminRecord.activity.data.averageStrokeDistance | GarminRecord.detail.data.summaryDTO.averageStrokeDistance",
      "nullable": true
    },
    {
      "id": "totalNumberOfStrokes",
      "type": "number",
      "unit": "count",
      "definition": "Total Strokes",
      "source": "GarminRecord.activity.data.totalNumberOfStrokes | GarminRecord.detail.data.summaryDTO.totalNumberOfStrokes",
      "nullable": true
    },
    {
      "id": "waterEstimated",
      "type": "number",
      "unit": "mL",
      "definition": "Estimated Sweat Loss",
      "source": "GarminRecord.activity.data.waterEstimated | GarminRecord.detail.data.summaryDTO.waterEstimated",
      "nullable": true
    },
    {
      "id": "perceivedWorkoutEffort",
      "type": "number",
      "unit": null,
      "definition": "Perceived Workout Effort",
      "source": "GarminRecord.activity.data.perceivedWorkoutEffort | GarminRecord.detail.data.summaryDTO.perceivedWorkoutEffort",
      "nullable": true
    },
    {
      "id": "directWorkoutFeel",
      "type": "number",
      "unit": null,
      "definition": "Workout Feel",
      "source": "GarminRecord.activity.data.directWorkoutFeel | GarminRecord.detail.data.summaryDTO.directWorkoutFeel",
      "nullable": true
    },
    {
      "id": "avgGradeAdjustedSpeed",
      "type": "number",
      "unit": "m/s",
      "definition": "Grade-Adjusted Speed",
      "source": "GarminRecord.activity.data.avgGradeAdjustedSpeed | GarminRecord.detail.data.summaryDTO.avgGradeAdjustedSpeed",
      "nullable": true
    },
    {
      "id": "differenceStress",
      "type": "number",
      "unit": null,
      "definition": "Stress Change",
      "source": "GarminRecord.activity.data.differenceStress | GarminRecord.detail.data.summaryDTO.differenceStress",
      "nullable": true
    },
    {
      "id": "avgVerticalSpeed",
      "type": "number",
      "unit": "m/s",
      "definition": "Average Vertical Speed",
      "source": "GarminRecord.activity.data.avgVerticalSpeed | GarminRecord.detail.data.summaryDTO.avgVerticalSpeed",
      "nullable": true
    },
    {
      "id": "poolLength",
      "type": "number",
      "unit": null,
      "definition": "Pool Length",
      "source": "GarminRecord.activity.data.poolLength | GarminRecord.detail.data.summaryDTO.poolLength",
      "nullable": true
    },
    {
      "id": "numberOfActiveLengths",
      "type": "number",
      "unit": "count",
      "definition": "Active Lengths",
      "source": "GarminRecord.activity.data.numberOfActiveLengths | GarminRecord.detail.data.summaryDTO.numberOfActiveLengths",
      "nullable": true
    },
    {
      "id": "averageSWOLF",
      "type": "number",
      "unit": null,
      "definition": "Average SWOLF",
      "source": "GarminRecord.activity.data.averageSWOLF | GarminRecord.detail.data.summaryDTO.averageSWOLF",
      "nullable": true
    },
    {
      "id": "totalSets",
      "type": "number",
      "unit": "count",
      "definition": "Total Sets",
      "source": "GarminRecord.activity.data.totalSets | GarminRecord.detail.data.summaryDTO.totalSets",
      "nullable": true
    },
    {
      "id": "totalReps",
      "type": "number",
      "unit": "count",
      "definition": "Total Reps",
      "source": "GarminRecord.activity.data.totalReps | GarminRecord.detail.data.summaryDTO.totalReps",
      "nullable": true
    },
    {
      "id": "lactateThresholdHeartRate",
      "type": "number",
      "unit": "bpm",
      "definition": "Lactate Threshold HR",
      "source": "GarminRecord.activity.data.lactateThresholdHeartRate | GarminRecord.detail.data.summaryDTO.lactateThresholdHeartRate",
      "nullable": true
    }
  ],
  "activity_details": [
    {
      "id": "duration",
      "type": "number",
      "unit": "s",
      "definition": "Timer Time",
      "source": "GarminRecord.activity.data.duration | GarminRecord.detail.data.summaryDTO.duration",
      "nullable": true
    },
    {
      "id": "movingDuration",
      "type": "number",
      "unit": "s",
      "definition": "Moving Time",
      "source": "GarminRecord.activity.data.movingDuration | GarminRecord.detail.data.summaryDTO.movingDuration",
      "nullable": true
    },
    {
      "id": "elapsedDuration",
      "type": "number",
      "unit": "s",
      "definition": "Elapsed Time",
      "source": "GarminRecord.activity.data.elapsedDuration | GarminRecord.detail.data.summaryDTO.elapsedDuration",
      "nullable": true
    },
    {
      "id": "distance",
      "type": "number",
      "unit": "m",
      "definition": "Distance",
      "source": "GarminRecord.activity.data.distance | GarminRecord.detail.data.summaryDTO.distance",
      "nullable": true
    },
    {
      "id": "calories",
      "type": "number",
      "unit": "kcal",
      "definition": "Calories",
      "source": "GarminRecord.activity.data.calories | GarminRecord.detail.data.summaryDTO.calories",
      "nullable": true
    },
    {
      "id": "averageHR",
      "type": "number",
      "unit": "bpm",
      "definition": "Average Heart Rate",
      "source": "GarminRecord.activity.data.averageHR | GarminRecord.detail.data.summaryDTO.averageHR",
      "nullable": true
    },
    {
      "id": "maxHR",
      "type": "number",
      "unit": "bpm",
      "definition": "Maximum Heart Rate",
      "source": "GarminRecord.activity.data.maxHR | GarminRecord.detail.data.summaryDTO.maxHR",
      "nullable": true
    },
    {
      "id": "minHR",
      "type": "number",
      "unit": "bpm",
      "definition": "Minimum Heart Rate",
      "source": "GarminRecord.activity.data.minHR | GarminRecord.detail.data.summaryDTO.minHR",
      "nullable": true
    },
    {
      "id": "elevationGain",
      "type": "number",
      "unit": "m",
      "definition": "Elevation Gain",
      "source": "GarminRecord.activity.data.elevationGain | GarminRecord.detail.data.summaryDTO.elevationGain",
      "nullable": true
    },
    {
      "id": "elevationLoss",
      "type": "number",
      "unit": "m",
      "definition": "Elevation Loss",
      "source": "GarminRecord.activity.data.elevationLoss | GarminRecord.detail.data.summaryDTO.elevationLoss",
      "nullable": true
    },
    {
      "id": "averageSpeed",
      "type": "number",
      "unit": "m/s",
      "definition": "Average Speed",
      "source": "GarminRecord.activity.data.averageSpeed | GarminRecord.detail.data.summaryDTO.averageSpeed",
      "nullable": true
    },
    {
      "id": "maxSpeed",
      "type": "number",
      "unit": "m/s",
      "definition": "Max Speed",
      "source": "GarminRecord.activity.data.maxSpeed | GarminRecord.detail.data.summaryDTO.maxSpeed",
      "nullable": true
    },
    {
      "id": "averageRunCadence",
      "type": "number",
      "unit": "spm",
      "definition": "Average Run Cadence",
      "source": "GarminRecord.activity.data.averageRunCadence | GarminRecord.detail.data.summaryDTO.averageRunCadence",
      "nullable": true
    },
    {
      "id": "averageBikeCadence",
      "type": "number",
      "unit": "rpm",
      "definition": "Average Bike Cadence",
      "source": "GarminRecord.activity.data.averageBikeCadence | GarminRecord.detail.data.summaryDTO.averageBikeCadence",
      "nullable": true
    },
    {
      "id": "averageSwimCadence",
      "type": "number",
      "unit": "spm",
      "definition": "Average Swim Cadence",
      "source": "GarminRecord.activity.data.averageSwimCadence | GarminRecord.detail.data.summaryDTO.averageSwimCadence",
      "nullable": true
    },
    {
      "id": "averageTemperature",
      "type": "number",
      "unit": "°C",
      "definition": "Average Temperature",
      "source": "GarminRecord.activity.data.averageTemperature | GarminRecord.detail.data.summaryDTO.averageTemperature",
      "nullable": true
    },
    {
      "id": "averagePower",
      "type": "number",
      "unit": "W",
      "definition": "Average Power",
      "source": "GarminRecord.activity.data.averagePower | GarminRecord.detail.data.summaryDTO.averagePower",
      "nullable": true
    },
    {
      "id": "maxPower",
      "type": "number",
      "unit": "W",
      "definition": "Max Power",
      "source": "GarminRecord.activity.data.maxPower | GarminRecord.detail.data.summaryDTO.maxPower",
      "nullable": true
    },
    {
      "id": "normalizedPower",
      "type": "number",
      "unit": "W",
      "definition": "Normalized Power",
      "source": "GarminRecord.activity.data.normalizedPower | GarminRecord.detail.data.summaryDTO.normalizedPower",
      "nullable": true
    },
    {
      "id": "intensityFactor",
      "type": "number",
      "unit": null,
      "definition": "Intensity Factor",
      "source": "GarminRecord.activity.data.intensityFactor | GarminRecord.detail.data.summaryDTO.intensityFactor",
      "nullable": true
    },
    {
      "id": "trainingStressScore",
      "type": "number",
      "unit": null,
      "definition": "Training Stress Score",
      "source": "GarminRecord.activity.data.trainingStressScore | GarminRecord.detail.data.summaryDTO.trainingStressScore",
      "nullable": true
    },
    {
      "id": "trainingEffect",
      "type": "number",
      "unit": null,
      "definition": "Aerobic Training Effect",
      "source": "GarminRecord.activity.data.trainingEffect | GarminRecord.detail.data.summaryDTO.trainingEffect",
      "nullable": true
    },
    {
      "id": "anaerobicTrainingEffect",
      "type": "number",
      "unit": null,
      "definition": "Anaerobic Training Effect",
      "source": "GarminRecord.activity.data.anaerobicTrainingEffect | GarminRecord.detail.data.summaryDTO.anaerobicTrainingEffect",
      "nullable": true
    },
    {
      "id": "activityTrainingLoad",
      "type": "number",
      "unit": null,
      "definition": "Training Load",
      "source": "GarminRecord.activity.data.activityTrainingLoad | GarminRecord.detail.data.summaryDTO.activityTrainingLoad",
      "nullable": true
    },
    {
      "id": "trainingEffectLabel",
      "type": "string",
      "unit": null,
      "definition": "Primary Training Benefit",
      "source": "GarminRecord.activity.data.trainingEffectLabel | GarminRecord.detail.data.summaryDTO.trainingEffectLabel",
      "nullable": true
    },
    {
      "id": "groundContactTime",
      "type": "number",
      "unit": "ms",
      "definition": "Ground Contact Time",
      "source": "GarminRecord.activity.data.groundContactTime | GarminRecord.detail.data.summaryDTO.groundContactTime",
      "nullable": true
    },
    {
      "id": "verticalRatio",
      "type": "number",
      "unit": "%",
      "definition": "Vertical Ratio",
      "source": "GarminRecord.activity.data.verticalRatio | GarminRecord.detail.data.summaryDTO.verticalRatio",
      "nullable": true
    },
    {
      "id": "strideLength",
      "type": "number",
      "unit": "cm",
      "definition": "Stride Length",
      "source": "GarminRecord.activity.data.strideLength | GarminRecord.detail.data.summaryDTO.strideLength",
      "nullable": true
    },
    {
      "id": "verticalOscillation",
      "type": "number",
      "unit": "cm",
      "definition": "Vertical Oscillation",
      "source": "GarminRecord.activity.data.verticalOscillation | GarminRecord.detail.data.summaryDTO.verticalOscillation",
      "nullable": true
    },
    {
      "id": "groundContactBalanceLeft",
      "type": "number",
      "unit": null,
      "definition": "Left Ground Contact Balance",
      "source": "GarminRecord.activity.data.groundContactBalanceLeft | GarminRecord.detail.data.summaryDTO.groundContactBalanceLeft",
      "nullable": true
    },
    {
      "id": "maxRunCadence",
      "type": "number",
      "unit": "spm",
      "definition": "Max Run Cadence",
      "source": "GarminRecord.activity.data.maxRunCadence | GarminRecord.detail.data.summaryDTO.maxRunCadence",
      "nullable": true
    },
    {
      "id": "maxBikeCadence",
      "type": "number",
      "unit": "rpm",
      "definition": "Max Bike Cadence",
      "source": "GarminRecord.activity.data.maxBikeCadence | GarminRecord.detail.data.summaryDTO.maxBikeCadence",
      "nullable": true
    },
    {
      "id": "maxSwimCadence",
      "type": "number",
      "unit": "spm",
      "definition": "Max Swim Cadence",
      "source": "GarminRecord.activity.data.maxSwimCadence | GarminRecord.detail.data.summaryDTO.maxSwimCadence",
      "nullable": true
    },
    {
      "id": "totalWork",
      "type": "number",
      "unit": "kcal",
      "definition": "Total Work",
      "source": "GarminRecord.activity.data.totalWork | GarminRecord.detail.data.summaryDTO.totalWork",
      "nullable": true
    },
    {
      "id": "seatedTime",
      "type": "number",
      "unit": "s",
      "definition": "Seated Time",
      "source": "GarminRecord.activity.data.seatedTime | GarminRecord.detail.data.summaryDTO.seatedTime",
      "nullable": true
    },
    {
      "id": "standingTime",
      "type": "number",
      "unit": "s",
      "definition": "Standing Time",
      "source": "GarminRecord.activity.data.standingTime | GarminRecord.detail.data.summaryDTO.standingTime",
      "nullable": true
    },
    {
      "id": "maxDepth",
      "type": "number",
      "unit": "m",
      "definition": "Maximum Depth",
      "source": "GarminRecord.activity.data.maxDepth | GarminRecord.detail.data.summaryDTO.maxDepth",
      "nullable": true
    },
    {
      "id": "bottomTime",
      "type": "number",
      "unit": "s",
      "definition": "Bottom Time",
      "source": "GarminRecord.activity.data.bottomTime | GarminRecord.detail.data.summaryDTO.bottomTime",
      "nullable": true
    },
    {
      "id": "averageStrokeCadence",
      "type": "number",
      "unit": "spm",
      "definition": "Average Stroke Cadence",
      "source": "GarminRecord.activity.data.averageStrokeCadence | GarminRecord.detail.data.summaryDTO.averageStrokeCadence",
      "nullable": true
    },
    {
      "id": "averageStrokeDistance",
      "type": "number",
      "unit": "m",
      "definition": "Average Stroke Distance",
      "source": "GarminRecord.activity.data.averageStrokeDistance | GarminRecord.detail.data.summaryDTO.averageStrokeDistance",
      "nullable": true
    },
    {
      "id": "totalNumberOfStrokes",
      "type": "number",
      "unit": "count",
      "definition": "Total Strokes",
      "source": "GarminRecord.activity.data.totalNumberOfStrokes | GarminRecord.detail.data.summaryDTO.totalNumberOfStrokes",
      "nullable": true
    },
    {
      "id": "waterEstimated",
      "type": "number",
      "unit": "mL",
      "definition": "Estimated Sweat Loss",
      "source": "GarminRecord.activity.data.waterEstimated | GarminRecord.detail.data.summaryDTO.waterEstimated",
      "nullable": true
    },
    {
      "id": "perceivedWorkoutEffort",
      "type": "number",
      "unit": null,
      "definition": "Perceived Workout Effort",
      "source": "GarminRecord.activity.data.perceivedWorkoutEffort | GarminRecord.detail.data.summaryDTO.perceivedWorkoutEffort",
      "nullable": true
    },
    {
      "id": "directWorkoutFeel",
      "type": "number",
      "unit": null,
      "definition": "Workout Feel",
      "source": "GarminRecord.activity.data.directWorkoutFeel | GarminRecord.detail.data.summaryDTO.directWorkoutFeel",
      "nullable": true
    },
    {
      "id": "avgGradeAdjustedSpeed",
      "type": "number",
      "unit": "m/s",
      "definition": "Grade-Adjusted Speed",
      "source": "GarminRecord.activity.data.avgGradeAdjustedSpeed | GarminRecord.detail.data.summaryDTO.avgGradeAdjustedSpeed",
      "nullable": true
    },
    {
      "id": "differenceStress",
      "type": "number",
      "unit": null,
      "definition": "Stress Change",
      "source": "GarminRecord.activity.data.differenceStress | GarminRecord.detail.data.summaryDTO.differenceStress",
      "nullable": true
    },
    {
      "id": "avgVerticalSpeed",
      "type": "number",
      "unit": "m/s",
      "definition": "Average Vertical Speed",
      "source": "GarminRecord.activity.data.avgVerticalSpeed | GarminRecord.detail.data.summaryDTO.avgVerticalSpeed",
      "nullable": true
    },
    {
      "id": "poolLength",
      "type": "number",
      "unit": null,
      "definition": "Pool Length",
      "source": "GarminRecord.activity.data.poolLength | GarminRecord.detail.data.summaryDTO.poolLength",
      "nullable": true
    },
    {
      "id": "numberOfActiveLengths",
      "type": "number",
      "unit": "count",
      "definition": "Active Lengths",
      "source": "GarminRecord.activity.data.numberOfActiveLengths | GarminRecord.detail.data.summaryDTO.numberOfActiveLengths",
      "nullable": true
    },
    {
      "id": "averageSWOLF",
      "type": "number",
      "unit": null,
      "definition": "Average SWOLF",
      "source": "GarminRecord.activity.data.averageSWOLF | GarminRecord.detail.data.summaryDTO.averageSWOLF",
      "nullable": true
    },
    {
      "id": "totalSets",
      "type": "number",
      "unit": "count",
      "definition": "Total Sets",
      "source": "GarminRecord.activity.data.totalSets | GarminRecord.detail.data.summaryDTO.totalSets",
      "nullable": true
    },
    {
      "id": "totalReps",
      "type": "number",
      "unit": "count",
      "definition": "Total Reps",
      "source": "GarminRecord.activity.data.totalReps | GarminRecord.detail.data.summaryDTO.totalReps",
      "nullable": true
    },
    {
      "id": "lactateThresholdHeartRate",
      "type": "number",
      "unit": "bpm",
      "definition": "Lactate Threshold HR",
      "source": "GarminRecord.activity.data.lactateThresholdHeartRate | GarminRecord.detail.data.summaryDTO.lactateThresholdHeartRate",
      "nullable": true
    }
  ],
  "daily_health": [
    {
      "id": "totalKilocalories",
      "type": "number",
      "unit": "kcal",
      "definition": "Total Calories",
      "source": "GarminRecord.health.data.totalKilocalories",
      "nullable": true
    },
    {
      "id": "activeKilocalories",
      "type": "number",
      "unit": "kcal",
      "definition": "Active Calories",
      "source": "GarminRecord.health.data.activeKilocalories",
      "nullable": true
    },
    {
      "id": "bmrKilocalories",
      "type": "number",
      "unit": "kcal",
      "definition": "Resting Calories",
      "source": "GarminRecord.health.data.bmrKilocalories",
      "nullable": true
    },
    {
      "id": "totalSteps",
      "type": "number",
      "unit": "count",
      "definition": "Steps",
      "source": "GarminRecord.health.data.totalSteps",
      "nullable": true
    },
    {
      "id": "restingHeartRate",
      "type": "number",
      "unit": "bpm",
      "definition": "Resting Heart Rate",
      "source": "GarminRecord.health.data.restingHeartRate",
      "nullable": true
    },
    {
      "id": "averageHeartRate",
      "type": "number",
      "unit": "bpm",
      "definition": "Average Heart Rate",
      "source": "GarminRecord.health.data.averageHeartRate",
      "nullable": true
    },
    {
      "id": "maxHeartRate",
      "type": "number",
      "unit": "bpm",
      "definition": "Maximum Heart Rate",
      "source": "GarminRecord.health.data.maxHeartRate",
      "nullable": true
    },
    {
      "id": "minHeartRate",
      "type": "number",
      "unit": "bpm",
      "definition": "Minimum Heart Rate",
      "source": "GarminRecord.health.data.minHeartRate",
      "nullable": true
    },
    {
      "id": "averageStressLevel",
      "type": "number",
      "unit": "0–100",
      "definition": "Average Stress",
      "source": "GarminRecord.health.data.averageStressLevel",
      "nullable": true
    },
    {
      "id": "restStressDuration",
      "type": "number",
      "unit": "s",
      "definition": "Rest Stress Duration",
      "source": "GarminRecord.health.data.restStressDuration",
      "nullable": true
    },
    {
      "id": "lowStressDuration",
      "type": "number",
      "unit": "s",
      "definition": "Low Stress Duration",
      "source": "GarminRecord.health.data.lowStressDuration",
      "nullable": true
    },
    {
      "id": "mediumStressDuration",
      "type": "number",
      "unit": "s",
      "definition": "Medium Stress Duration",
      "source": "GarminRecord.health.data.mediumStressDuration",
      "nullable": true
    },
    {
      "id": "highStressDuration",
      "type": "number",
      "unit": "s",
      "definition": "High Stress Duration",
      "source": "GarminRecord.health.data.highStressDuration",
      "nullable": true
    },
    {
      "id": "uncategorizedStressDuration",
      "type": "number",
      "unit": "s",
      "definition": "Uncategorized Stress Duration",
      "source": "GarminRecord.health.data.uncategorizedStressDuration",
      "nullable": true
    },
    {
      "id": "activityStressDuration",
      "type": "number",
      "unit": "s",
      "definition": "Activity Stress Duration",
      "source": "GarminRecord.health.data.activityStressDuration",
      "nullable": true
    },
    {
      "id": "avgWakingRespirationValue",
      "type": "number",
      "unit": "brpm",
      "definition": "Waking Respiration Rate",
      "source": "GarminRecord.health.data.avgWakingRespirationValue",
      "nullable": true
    }
  ],
  "sleep": [
    {
      "id": "sleepScores.overall.value",
      "type": "number",
      "unit": "/100",
      "definition": "Sleep Score",
      "source": "GarminRecord.sleep.data.sleepScores.overall.value",
      "nullable": true
    },
    {
      "id": "sleepQualityTypePK",
      "type": "string",
      "unit": null,
      "definition": "Sleep Quality",
      "source": "GarminRecord.sleep.data.sleepQualityTypePK",
      "nullable": true
    },
    {
      "id": "sleepTimeSeconds",
      "type": "number",
      "unit": "s",
      "definition": "Total Sleep Duration",
      "source": "GarminRecord.sleep.data.sleepTimeSeconds",
      "nullable": true
    },
    {
      "id": "sleepStartTimestampGMT",
      "type": "timestamp",
      "unit": "ISO-8601",
      "definition": "Sleep Start Time",
      "source": "GarminRecord.sleep.data.sleepStartTimestampGMT",
      "nullable": true
    },
    {
      "id": "sleepEndTimestampGMT",
      "type": "timestamp",
      "unit": "ISO-8601",
      "definition": "Sleep End Time",
      "source": "GarminRecord.sleep.data.sleepEndTimestampGMT",
      "nullable": true
    },
    {
      "id": "deepSleepSeconds",
      "type": "number",
      "unit": "s",
      "definition": "Deep Sleep",
      "source": "GarminRecord.sleep.data.deepSleepSeconds",
      "nullable": true
    },
    {
      "id": "lightSleepSeconds",
      "type": "number",
      "unit": "s",
      "definition": "Light Sleep",
      "source": "GarminRecord.sleep.data.lightSleepSeconds",
      "nullable": true
    },
    {
      "id": "remSleepSeconds",
      "type": "number",
      "unit": "s",
      "definition": "REM Sleep",
      "source": "GarminRecord.sleep.data.remSleepSeconds",
      "nullable": true
    },
    {
      "id": "awakeSleepSeconds",
      "type": "number",
      "unit": "s",
      "definition": "Awake Time",
      "source": "GarminRecord.sleep.data.awakeSleepSeconds",
      "nullable": true
    },
    {
      "id": "unmeasurableSleepSeconds",
      "type": "number",
      "unit": "s",
      "definition": "Unmeasurable Sleep",
      "source": "GarminRecord.sleep.data.unmeasurableSleepSeconds",
      "nullable": true
    },
    {
      "id": "avgHeartRate",
      "type": "number",
      "unit": "bpm",
      "definition": "Sleep Heart Rate",
      "source": "GarminRecord.sleep.data.avgHeartRate",
      "nullable": true
    },
    {
      "id": "averageRespirationValue",
      "type": "number",
      "unit": "brpm",
      "definition": "Sleep Respiration",
      "source": "GarminRecord.sleep.data.averageRespirationValue",
      "nullable": true
    },
    {
      "id": "averageSpO2Value",
      "type": "number",
      "unit": "%",
      "definition": "Sleep SpO₂",
      "source": "GarminRecord.sleep.data.averageSpO2Value",
      "nullable": true
    },
    {
      "id": "avgSleepStress",
      "type": "number",
      "unit": "0–100",
      "definition": "Sleep Stress",
      "source": "GarminRecord.sleep.data.avgSleepStress",
      "nullable": true
    },
    {
      "id": "breathingDisruptionSeverity",
      "type": "string",
      "unit": null,
      "definition": "Breathing Disruption Severity",
      "source": "GarminRecord.sleep.data.breathingDisruptionSeverity",
      "nullable": true
    },
    {
      "id": "napTimeSeconds",
      "type": "number",
      "unit": "s",
      "definition": "Naps",
      "source": "GarminRecord.sleep.data.napTimeSeconds",
      "nullable": true
    }
  ],
  "hrv": [
    {
      "id": "hrvSummary.status",
      "type": "string",
      "unit": null,
      "definition": "HRV Status",
      "source": "GarminRecord.hrv.data.hrvSummary.status",
      "nullable": true
    },
    {
      "id": "hrvSummary.lastNightAvg",
      "type": "number",
      "unit": "ms",
      "definition": "Last Night HRV",
      "source": "GarminRecord.hrv.data.hrvSummary.lastNightAvg",
      "nullable": true
    },
    {
      "id": "hrvSummary.weeklyAvg",
      "type": "number",
      "unit": "ms",
      "definition": "7-Day Average HRV",
      "source": "GarminRecord.hrv.data.hrvSummary.weeklyAvg",
      "nullable": true
    },
    {
      "id": "hrvSummary.baseline.balancedLow",
      "type": "number",
      "unit": "ms",
      "definition": "Balanced Baseline Low",
      "source": "GarminRecord.hrv.data.hrvSummary.baseline.balancedLow",
      "nullable": true
    },
    {
      "id": "hrvSummary.baseline.balancedUpper",
      "type": "number",
      "unit": "ms",
      "definition": "Balanced Baseline Upper",
      "source": "GarminRecord.hrv.data.hrvSummary.baseline.balancedUpper",
      "nullable": true
    }
  ],
  "fitness": [
    {
      "id": "generic",
      "type": "number",
      "unit": "ml/kg/min",
      "definition": "Running VO₂ Max",
      "source": "GarminRecord.fitness.data.vo2MaxPreciseValue | vo2MaxValue (generic)",
      "nullable": true
    },
    {
      "id": "cycling",
      "type": "number",
      "unit": "ml/kg/min",
      "definition": "Cycling VO₂ Max",
      "source": "GarminRecord.fitness.data.vo2MaxPreciseValue | vo2MaxValue (cycling)",
      "nullable": true
    },
    {
      "id": "threshold",
      "type": "number",
      "unit": "bpm",
      "definition": "Lactate Threshold HR",
      "source": "GarminRecord.detail.data.summaryDTO.lactateThresholdHeartRate",
      "nullable": true
    }
  ],
  "heart_summary": [
    {
      "id": "restingHeartRate",
      "type": "number",
      "unit": "bpm",
      "definition": "restingHeartRate",
      "source": "Garmin normalized record/sample: heart.summary.restingHeartRate",
      "nullable": true
    },
    {
      "id": "maxHeartRate",
      "type": "number",
      "unit": "bpm",
      "definition": "maxHeartRate",
      "source": "Garmin normalized record/sample: heart.summary.maxHeartRate",
      "nullable": true
    },
    {
      "id": "minHeartRate",
      "type": "number",
      "unit": "bpm",
      "definition": "minHeartRate",
      "source": "Garmin normalized record/sample: heart.summary.minHeartRate",
      "nullable": true
    },
    {
      "id": "lastSevenDaysAvgRestingHeartRate",
      "type": "number",
      "unit": "bpm",
      "definition": "lastSevenDaysAvgRestingHeartRate",
      "source": "Garmin normalized record/sample: heart.summary.lastSevenDaysAvgRestingHeartRate",
      "nullable": true
    }
  ],
  "heart_samples": [
    {
      "id": "occurredAt",
      "type": "timestamp",
      "unit": "ISO-8601",
      "definition": "occurredAt",
      "source": "Garmin normalized record/sample: heart.heartRate.occurredAt",
      "nullable": true
    },
    {
      "id": "value",
      "type": "number",
      "unit": "bpm",
      "definition": "value",
      "source": "Garmin normalized record/sample: heart.heartRate.value",
      "nullable": true
    }
  ],
  "hrv_samples": [
    {
      "id": "occurredAt",
      "type": "timestamp",
      "unit": "ISO-8601",
      "definition": "occurredAt",
      "source": "Garmin normalized record/sample: hrv.hrv.occurredAt",
      "nullable": true
    },
    {
      "id": "value",
      "type": "number",
      "unit": "ms",
      "definition": "value",
      "source": "Garmin normalized record/sample: hrv.hrv.value",
      "nullable": true
    }
  ],
  "sleep_naps": [
    {
      "id": "occurredAt",
      "type": "timestamp",
      "unit": "ISO-8601",
      "definition": "occurredAt",
      "source": "Garmin normalized record/sample: sleep.nap.occurredAt",
      "nullable": true
    },
    {
      "id": "value",
      "type": "number",
      "unit": "s",
      "definition": "value",
      "source": "Garmin normalized record/sample: sleep.nap.value",
      "nullable": true
    }
  ],
  "activity_splits": [
    {
      "id": "occurredAt",
      "type": "timestamp",
      "unit": "ISO-8601",
      "definition": "occurredAt",
      "source": "Garmin normalized record/sample: detail.split.occurredAt",
      "nullable": true
    },
    {
      "id": "value",
      "type": "number",
      "unit": "s",
      "definition": "value",
      "source": "Garmin normalized record/sample: detail.split.value",
      "nullable": true
    }
  ],
  "sport_catalog": [
    {
      "id": "key",
      "type": "string",
      "unit": null,
      "definition": "key",
      "source": "Garmin normalized record/sample: catalog.key",
      "nullable": true
    },
    {
      "id": "parent",
      "type": "string",
      "unit": null,
      "definition": "parent",
      "source": "Garmin normalized record/sample: catalog.parent",
      "nullable": true
    }
  ]
};
// Reviewed scalar additions from the owner-local normalized shape audit.
const auditedProviderFields:Record<string,Field[]> = {
  "activities": [
    {
      "id": "activeLengths",
      "type": "number",
      "unit": "count",
      "definition": "Provider-reported active Lengths; no unit conversion or inferred values.",
      "source": "GarminRecord.activity.data.activeLengths",
      "nullable": true
    },
    {
      "id": "activeSets",
      "type": "number",
      "unit": "count",
      "definition": "Provider-reported active Sets; no unit conversion or inferred values.",
      "source": "GarminRecord.activity.data.activeSets",
      "nullable": true
    },
    {
      "id": "aerobicTrainingEffect",
      "type": "number",
      "unit": null,
      "definition": "Provider-reported aerobic Training Effect; no unit conversion or inferred values.",
      "source": "GarminRecord.activity.data.aerobicTrainingEffect",
      "nullable": true
    },
    {
      "id": "autoCalcCalories",
      "type": "boolean",
      "unit": null,
      "definition": "Provider-reported auto Calc Calories; no unit conversion or inferred values.",
      "source": "GarminRecord.activity.data.autoCalcCalories",
      "nullable": true
    },
    {
      "id": "averageRunningCadenceInStepsPerMinute",
      "type": "number",
      "unit": "spm",
      "definition": "Provider-reported average Running Cadence In Steps Per Minute; no unit conversion or inferred values.",
      "source": "GarminRecord.activity.data.averageRunningCadenceInStepsPerMinute",
      "nullable": true
    },
    {
      "id": "averageSwimCadenceInStrokesPerMinute",
      "type": "number",
      "unit": "spm",
      "definition": "Provider-reported average Swim Cadence In Strokes Per Minute; no unit conversion or inferred values.",
      "source": "GarminRecord.activity.data.averageSwimCadenceInStrokesPerMinute",
      "nullable": true
    },
    {
      "id": "averageSwolf",
      "type": "number",
      "unit": null,
      "definition": "Provider-reported average Swolf; no unit conversion or inferred values.",
      "source": "GarminRecord.activity.data.averageSwolf",
      "nullable": true
    },
    {
      "id": "avgElevation",
      "type": "number",
      "unit": "m",
      "definition": "Provider-reported avg Elevation; no unit conversion or inferred values.",
      "source": "GarminRecord.activity.data.avgElevation",
      "nullable": true
    },
    {
      "id": "avgGroundContactTime",
      "type": "number",
      "unit": "ms",
      "definition": "Provider-reported avg Ground Contact Time; no unit conversion or inferred values.",
      "source": "GarminRecord.activity.data.avgGroundContactTime",
      "nullable": true
    },
    {
      "id": "avgPower",
      "type": "number",
      "unit": "W",
      "definition": "Provider-reported avg Power; no unit conversion or inferred values.",
      "source": "GarminRecord.activity.data.avgPower",
      "nullable": true
    },
    {
      "id": "avgStrokes",
      "type": "number",
      "unit": "count",
      "definition": "Provider-reported avg Strokes; no unit conversion or inferred values.",
      "source": "GarminRecord.activity.data.avgStrokes",
      "nullable": true
    },
    {
      "id": "avgVerticalRatio",
      "type": "number",
      "unit": "%",
      "definition": "Provider-reported avg Vertical Ratio; no unit conversion or inferred values.",
      "source": "GarminRecord.activity.data.avgVerticalRatio",
      "nullable": true
    },
    {
      "id": "bmrCalories",
      "type": "number",
      "unit": "kcal",
      "definition": "Provider-reported bmr Calories; no unit conversion or inferred values.",
      "source": "GarminRecord.activity.data.bmrCalories",
      "nullable": true
    },
    {
      "id": "decoDive",
      "type": "boolean",
      "unit": null,
      "definition": "Provider-reported deco Dive; no unit conversion or inferred values.",
      "source": "GarminRecord.activity.data.decoDive",
      "nullable": true
    },
    {
      "id": "differenceBodyBattery",
      "type": "number",
      "unit": null,
      "definition": "Provider-reported difference Body Battery; no unit conversion or inferred values.",
      "source": "GarminRecord.activity.data.differenceBodyBattery",
      "nullable": true
    },
    {
      "id": "elevationCorrected",
      "type": "boolean",
      "unit": null,
      "definition": "Provider-reported elevation Corrected; no unit conversion or inferred values.",
      "source": "GarminRecord.activity.data.elevationCorrected",
      "nullable": true
    },
    {
      "id": "isAutoCalcCalories",
      "type": "boolean",
      "unit": null,
      "definition": "Provider-reported is Auto Calc Calories; no unit conversion or inferred values.",
      "source": "GarminRecord.activity.data.isAutoCalcCalories",
      "nullable": true
    },
    {
      "id": "isDecoDive",
      "type": "boolean",
      "unit": null,
      "definition": "Provider-reported is Deco Dive; no unit conversion or inferred values.",
      "source": "GarminRecord.activity.data.isDecoDive",
      "nullable": true
    },
    {
      "id": "isElevationCorrected",
      "type": "boolean",
      "unit": null,
      "definition": "Provider-reported is Elevation Corrected; no unit conversion or inferred values.",
      "source": "GarminRecord.activity.data.isElevationCorrected",
      "nullable": true
    },
    {
      "id": "isManualActivity",
      "type": "boolean",
      "unit": null,
      "definition": "Provider-reported is Manual Activity; no unit conversion or inferred values.",
      "source": "GarminRecord.activity.data.isManualActivity",
      "nullable": true
    },
    {
      "id": "isParent",
      "type": "boolean",
      "unit": null,
      "definition": "Provider-reported is Parent; no unit conversion or inferred values.",
      "source": "GarminRecord.activity.data.isParent",
      "nullable": true
    },
    {
      "id": "isPR",
      "type": "boolean",
      "unit": null,
      "definition": "Provider-reported is PR; no unit conversion or inferred values.",
      "source": "GarminRecord.activity.data.isPR",
      "nullable": true
    },
    {
      "id": "lapCount",
      "type": "number",
      "unit": "count",
      "definition": "Provider-reported lap Count; no unit conversion or inferred values.",
      "source": "GarminRecord.activity.data.lapCount",
      "nullable": true
    },
    {
      "id": "manualActivity",
      "type": "boolean",
      "unit": null,
      "definition": "Provider-reported manual Activity; no unit conversion or inferred values.",
      "source": "GarminRecord.activity.data.manualActivity",
      "nullable": true
    },
    {
      "id": "maxElevation",
      "type": "number",
      "unit": "m",
      "definition": "Provider-reported max Elevation; no unit conversion or inferred values.",
      "source": "GarminRecord.activity.data.maxElevation",
      "nullable": true
    },
    {
      "id": "maxRunningCadenceInStepsPerMinute",
      "type": "number",
      "unit": "spm",
      "definition": "Provider-reported max Running Cadence In Steps Per Minute; no unit conversion or inferred values.",
      "source": "GarminRecord.activity.data.maxRunningCadenceInStepsPerMinute",
      "nullable": true
    },
    {
      "id": "maxTemperature",
      "type": "number",
      "unit": "°C",
      "definition": "Provider-reported max Temperature; no unit conversion or inferred values.",
      "source": "GarminRecord.activity.data.maxTemperature",
      "nullable": true
    },
    {
      "id": "maxVerticalSpeed",
      "type": "number",
      "unit": "m/s",
      "definition": "Provider-reported max Vertical Speed; no unit conversion or inferred values.",
      "source": "GarminRecord.activity.data.maxVerticalSpeed",
      "nullable": true
    },
    {
      "id": "minElevation",
      "type": "number",
      "unit": "m",
      "definition": "Provider-reported min Elevation; no unit conversion or inferred values.",
      "source": "GarminRecord.activity.data.minElevation",
      "nullable": true
    },
    {
      "id": "minTemperature",
      "type": "number",
      "unit": "°C",
      "definition": "Provider-reported min Temperature; no unit conversion or inferred values.",
      "source": "GarminRecord.activity.data.minTemperature",
      "nullable": true
    },
    {
      "id": "moderateIntensityMinutes",
      "type": "number",
      "unit": "min",
      "definition": "Provider-reported moderate Intensity Minutes; no unit conversion or inferred values.",
      "source": "GarminRecord.activity.data.moderateIntensityMinutes",
      "nullable": true
    },
    {
      "id": "normPower",
      "type": "number",
      "unit": "W",
      "definition": "Provider-reported norm Power; no unit conversion or inferred values.",
      "source": "GarminRecord.activity.data.normPower",
      "nullable": true
    },
    {
      "id": "packWeightCalories",
      "type": "number",
      "unit": "kcal",
      "definition": "Provider-reported pack Weight Calories; no unit conversion or inferred values.",
      "source": "GarminRecord.activity.data.packWeightCalories",
      "nullable": true
    },
    {
      "id": "parent",
      "type": "boolean",
      "unit": null,
      "definition": "Provider-reported parent; no unit conversion or inferred values.",
      "source": "GarminRecord.activity.data.parent",
      "nullable": true
    },
    {
      "id": "pr",
      "type": "boolean",
      "unit": null,
      "definition": "Provider-reported pr; no unit conversion or inferred values.",
      "source": "GarminRecord.activity.data.pr",
      "nullable": true
    },
    {
      "id": "qualifyingDive",
      "type": "boolean",
      "unit": null,
      "definition": "Provider-reported qualifying Dive; no unit conversion or inferred values.",
      "source": "GarminRecord.activity.data.qualifyingDive",
      "nullable": true
    },
    {
      "id": "steps",
      "type": "number",
      "unit": "count",
      "definition": "Provider-reported steps; no unit conversion or inferred values.",
      "source": "GarminRecord.activity.data.steps",
      "nullable": true
    },
    {
      "id": "strokes",
      "type": "number",
      "unit": "count",
      "definition": "Provider-reported strokes; no unit conversion or inferred values.",
      "source": "GarminRecord.activity.data.strokes",
      "nullable": true
    },
    {
      "id": "vigorousIntensityMinutes",
      "type": "number",
      "unit": "min",
      "definition": "Provider-reported vigorous Intensity Minutes; no unit conversion or inferred values.",
      "source": "GarminRecord.activity.data.vigorousIntensityMinutes",
      "nullable": true
    },
    {
      "id": "vO2MaxValue",
      "type": "number",
      "unit": "ml/kg/min",
      "definition": "Provider-reported v O2Max Value; no unit conversion or inferred values.",
      "source": "GarminRecord.activity.data.vO2MaxValue",
      "nullable": true
    },
    {
      "id": "endTimeGMT",
      "type": "timestamp",
      "unit": "ISO-8601",
      "definition": "Provider-reported endTimeGMT; no inferred value.",
      "source": "GarminRecord.activity.data.endTimeGMT",
      "nullable": true
    },
    {
      "id": "fastestSplit_100",
      "type": "number",
      "unit": "s",
      "definition": "Provider-reported fastest 100 m split; may be stale after editing an activity.",
      "source": "GarminRecord.activity.data.fastestSplit_100",
      "nullable": true
    },
    {
      "id": "fastestSplit_1000",
      "type": "number",
      "unit": "s",
      "definition": "Provider-reported fastest 1000 m split; may be stale after editing an activity.",
      "source": "GarminRecord.activity.data.fastestSplit_1000",
      "nullable": true
    },
    {
      "id": "fastestSplit_10000",
      "type": "number",
      "unit": "s",
      "definition": "Provider-reported fastest 10000 m split; may be stale after editing an activity.",
      "source": "GarminRecord.activity.data.fastestSplit_10000",
      "nullable": true
    },
    {
      "id": "fastestSplit_1609",
      "type": "number",
      "unit": "s",
      "definition": "Provider-reported fastest 1609 m split; may be stale after editing an activity.",
      "source": "GarminRecord.activity.data.fastestSplit_1609",
      "nullable": true
    },
    {
      "id": "fastestSplit_5000",
      "type": "number",
      "unit": "s",
      "definition": "Provider-reported fastest 5000 m split; may be stale after editing an activity.",
      "source": "GarminRecord.activity.data.fastestSplit_5000",
      "nullable": true
    },
    {
      "id": "hrTimeInZone_1",
      "type": "number",
      "unit": "s",
      "definition": "Time in provider heart-rate zone 1; original Personal API summary value; historical zone thresholds may differ.",
      "source": "GarminRecord.activity.data.hrTimeInZone_1",
      "nullable": true
    },
    {
      "id": "hrTimeInZone_2",
      "type": "number",
      "unit": "s",
      "definition": "Time in provider heart-rate zone 2; original Personal API summary value; historical zone thresholds may differ.",
      "source": "GarminRecord.activity.data.hrTimeInZone_2",
      "nullable": true
    },
    {
      "id": "hrTimeInZone_3",
      "type": "number",
      "unit": "s",
      "definition": "Time in provider heart-rate zone 3; original Personal API summary value; historical zone thresholds may differ.",
      "source": "GarminRecord.activity.data.hrTimeInZone_3",
      "nullable": true
    },
    {
      "id": "hrTimeInZone_4",
      "type": "number",
      "unit": "s",
      "definition": "Time in provider heart-rate zone 4; original Personal API summary value; historical zone thresholds may differ.",
      "source": "GarminRecord.activity.data.hrTimeInZone_4",
      "nullable": true
    },
    {
      "id": "hrTimeInZone_5",
      "type": "number",
      "unit": "s",
      "definition": "Time in provider heart-rate zone 5; original Personal API summary value; historical zone thresholds may differ.",
      "source": "GarminRecord.activity.data.hrTimeInZone_5",
      "nullable": true
    }
  ],
  "activity_details": [
    {
      "id": "record.isMultiSportParent",
      "type": "boolean",
      "unit": null,
      "definition": "Provider-reported is Multi Sport Parent; no unit conversion or inferred values.",
      "source": "GarminRecord.detail.data.isMultiSportParent",
      "nullable": true
    },
    {
      "id": "record.metadataDTO.autoCalcCalories",
      "type": "boolean",
      "unit": null,
      "definition": "Provider-reported metadata DTO / auto Calc Calories; no unit conversion or inferred values.",
      "source": "GarminRecord.detail.data.metadataDTO.autoCalcCalories",
      "nullable": true
    },
    {
      "id": "record.metadataDTO.elevationCorrected",
      "type": "boolean",
      "unit": null,
      "definition": "Provider-reported metadata DTO / elevation Corrected; no unit conversion or inferred values.",
      "source": "GarminRecord.detail.data.metadataDTO.elevationCorrected",
      "nullable": true
    },
    {
      "id": "record.metadataDTO.hasMultiDayActivities",
      "type": "boolean",
      "unit": null,
      "definition": "Provider-reported metadata DTO / has Multi Day Activities; no unit conversion or inferred values.",
      "source": "GarminRecord.detail.data.metadataDTO.hasMultiDayActivities",
      "nullable": true
    },
    {
      "id": "record.metadataDTO.hasRunPowerWindData",
      "type": "boolean",
      "unit": null,
      "definition": "Provider-reported metadata DTO / has Run Power Wind Data; no unit conversion or inferred values.",
      "source": "GarminRecord.detail.data.metadataDTO.hasRunPowerWindData",
      "nullable": true
    },
    {
      "id": "record.metadataDTO.isOriginal",
      "type": "boolean",
      "unit": null,
      "definition": "Provider-reported metadata DTO / is Original; no unit conversion or inferred values.",
      "source": "GarminRecord.detail.data.metadataDTO.isOriginal",
      "nullable": true
    },
    {
      "id": "record.metadataDTO.manualActivity",
      "type": "boolean",
      "unit": null,
      "definition": "Provider-reported metadata DTO / manual Activity; no unit conversion or inferred values.",
      "source": "GarminRecord.detail.data.metadataDTO.manualActivity",
      "nullable": true
    },
    {
      "id": "record.metadataDTO.personalRecord",
      "type": "boolean",
      "unit": null,
      "definition": "Provider-reported metadata DTO / personal Record; no unit conversion or inferred values.",
      "source": "GarminRecord.detail.data.metadataDTO.personalRecord",
      "nullable": true
    },
    {
      "id": "record.metadataDTO.runPowerWindDataEnabled",
      "type": "boolean",
      "unit": null,
      "definition": "Provider-reported metadata DTO / run Power Wind Data Enabled; no unit conversion or inferred values.",
      "source": "GarminRecord.detail.data.metadataDTO.runPowerWindDataEnabled",
      "nullable": true
    },
    {
      "id": "record.metadataDTO.trimmed",
      "type": "boolean",
      "unit": null,
      "definition": "Provider-reported metadata DTO / trimmed; no unit conversion or inferred values.",
      "source": "GarminRecord.detail.data.metadataDTO.trimmed",
      "nullable": true
    },
    {
      "id": "activeSets",
      "type": "number",
      "unit": "count",
      "definition": "Provider-reported active Sets; no unit conversion or inferred values.",
      "source": "GarminRecord.detail.data.summaryDTO.activeSets",
      "nullable": true
    },
    {
      "id": "averageMovingSpeed",
      "type": "number",
      "unit": "m/s",
      "definition": "Provider-reported average Moving Speed; no unit conversion or inferred values.",
      "source": "GarminRecord.detail.data.summaryDTO.averageMovingSpeed",
      "nullable": true
    },
    {
      "id": "averageStrokes",
      "type": "number",
      "unit": "count",
      "definition": "Provider-reported average Strokes; no unit conversion or inferred values.",
      "source": "GarminRecord.detail.data.summaryDTO.averageStrokes",
      "nullable": true
    },
    {
      "id": "avgElevation",
      "type": "number",
      "unit": "m",
      "definition": "Provider-reported avg Elevation; no unit conversion or inferred values.",
      "source": "GarminRecord.detail.data.summaryDTO.avgElevation",
      "nullable": true
    },
    {
      "id": "beginPotentialStamina",
      "type": "number",
      "unit": null,
      "definition": "Provider-reported begin Potential Stamina; no unit conversion or inferred values.",
      "source": "GarminRecord.detail.data.summaryDTO.beginPotentialStamina",
      "nullable": true
    },
    {
      "id": "bmrCalories",
      "type": "number",
      "unit": "kcal",
      "definition": "Provider-reported bmr Calories; no unit conversion or inferred values.",
      "source": "GarminRecord.detail.data.summaryDTO.bmrCalories",
      "nullable": true
    },
    {
      "id": "differenceBodyBattery",
      "type": "number",
      "unit": null,
      "definition": "Provider-reported difference Body Battery; no unit conversion or inferred values.",
      "source": "GarminRecord.detail.data.summaryDTO.differenceBodyBattery",
      "nullable": true
    },
    {
      "id": "directWorkoutComplianceScore",
      "type": "number",
      "unit": null,
      "definition": "Provider-reported direct Workout Compliance Score; no unit conversion or inferred values.",
      "source": "GarminRecord.detail.data.summaryDTO.directWorkoutComplianceScore",
      "nullable": true
    },
    {
      "id": "directWorkoutRpe",
      "type": "number",
      "unit": null,
      "definition": "Provider-reported direct Workout Rpe; no unit conversion or inferred values.",
      "source": "GarminRecord.detail.data.summaryDTO.directWorkoutRpe",
      "nullable": true
    },
    {
      "id": "endPotentialStamina",
      "type": "number",
      "unit": null,
      "definition": "Provider-reported end Potential Stamina; no unit conversion or inferred values.",
      "source": "GarminRecord.detail.data.summaryDTO.endPotentialStamina",
      "nullable": true
    },
    {
      "id": "impactLoad",
      "type": "number",
      "unit": null,
      "definition": "Provider-reported impact Load; no unit conversion or inferred values.",
      "source": "GarminRecord.detail.data.summaryDTO.impactLoad",
      "nullable": true
    },
    {
      "id": "maxElevation",
      "type": "number",
      "unit": "m",
      "definition": "Provider-reported max Elevation; no unit conversion or inferred values.",
      "source": "GarminRecord.detail.data.summaryDTO.maxElevation",
      "nullable": true
    },
    {
      "id": "maxTemperature",
      "type": "number",
      "unit": "°C",
      "definition": "Provider-reported max Temperature; no unit conversion or inferred values.",
      "source": "GarminRecord.detail.data.summaryDTO.maxTemperature",
      "nullable": true
    },
    {
      "id": "maxVerticalSpeed",
      "type": "number",
      "unit": "m/s",
      "definition": "Provider-reported max Vertical Speed; no unit conversion or inferred values.",
      "source": "GarminRecord.detail.data.summaryDTO.maxVerticalSpeed",
      "nullable": true
    },
    {
      "id": "minAvailableStamina",
      "type": "number",
      "unit": null,
      "definition": "Provider-reported min Available Stamina; no unit conversion or inferred values.",
      "source": "GarminRecord.detail.data.summaryDTO.minAvailableStamina",
      "nullable": true
    },
    {
      "id": "minElevation",
      "type": "number",
      "unit": "m",
      "definition": "Provider-reported min Elevation; no unit conversion or inferred values.",
      "source": "GarminRecord.detail.data.summaryDTO.minElevation",
      "nullable": true
    },
    {
      "id": "minPower",
      "type": "number",
      "unit": "W",
      "definition": "Provider-reported min Power; no unit conversion or inferred values.",
      "source": "GarminRecord.detail.data.summaryDTO.minPower",
      "nullable": true
    },
    {
      "id": "minTemperature",
      "type": "number",
      "unit": "°C",
      "definition": "Provider-reported min Temperature; no unit conversion or inferred values.",
      "source": "GarminRecord.detail.data.summaryDTO.minTemperature",
      "nullable": true
    },
    {
      "id": "moderateIntensityMinutes",
      "type": "number",
      "unit": "min",
      "definition": "Provider-reported moderate Intensity Minutes; no unit conversion or inferred values.",
      "source": "GarminRecord.detail.data.summaryDTO.moderateIntensityMinutes",
      "nullable": true
    },
    {
      "id": "packWeightCalories",
      "type": "number",
      "unit": "kcal",
      "definition": "Provider-reported pack Weight Calories; no unit conversion or inferred values.",
      "source": "GarminRecord.detail.data.summaryDTO.packWeightCalories",
      "nullable": true
    },
    {
      "id": "recoveryHeartRate",
      "type": "number",
      "unit": "bpm",
      "definition": "Provider-reported recovery Heart Rate; no unit conversion or inferred values.",
      "source": "GarminRecord.detail.data.summaryDTO.recoveryHeartRate",
      "nullable": true
    },
    {
      "id": "steps",
      "type": "number",
      "unit": "count",
      "definition": "Provider-reported steps; no unit conversion or inferred values.",
      "source": "GarminRecord.detail.data.summaryDTO.steps",
      "nullable": true
    },
    {
      "id": "totalExerciseReps",
      "type": "number",
      "unit": "count",
      "definition": "Provider-reported total Exercise Reps; no unit conversion or inferred values.",
      "source": "GarminRecord.detail.data.summaryDTO.totalExerciseReps",
      "nullable": true
    },
    {
      "id": "vigorousIntensityMinutes",
      "type": "number",
      "unit": "min",
      "definition": "Provider-reported vigorous Intensity Minutes; no unit conversion or inferred values.",
      "source": "GarminRecord.detail.data.summaryDTO.vigorousIntensityMinutes",
      "nullable": true
    },
    {
      "id": "record.metadataDTO.lapCount",
      "type": "number",
      "unit": "count",
      "definition": "Provider-recorded lap count.",
      "source": "GarminRecord.detail.data.metadataDTO.lapCount",
      "nullable": true
    }
  ],
  "activity_splits": [
    {
      "id": "averageElevationGain",
      "type": "number",
      "unit": "m",
      "definition": "Provider-reported average Elevation Gain; no unit conversion or inferred values.",
      "source": "GarminRecord.detail.data.splitSummaries[].averageElevationGain",
      "nullable": true
    },
    {
      "id": "averageHR",
      "type": "number",
      "unit": "bpm",
      "definition": "Provider-reported average HR; no unit conversion or inferred values.",
      "source": "GarminRecord.detail.data.splitSummaries[].averageHR",
      "nullable": true
    },
    {
      "id": "averageMovingSpeed",
      "type": "number",
      "unit": "m/s",
      "definition": "Provider-reported average Moving Speed; no unit conversion or inferred values.",
      "source": "GarminRecord.detail.data.splitSummaries[].averageMovingSpeed",
      "nullable": true
    },
    {
      "id": "averagePower",
      "type": "number",
      "unit": "W",
      "definition": "Provider-reported average Power; no unit conversion or inferred values.",
      "source": "GarminRecord.detail.data.splitSummaries[].averagePower",
      "nullable": true
    },
    {
      "id": "averageRunCadence",
      "type": "number",
      "unit": "spm",
      "definition": "Provider-reported average Run Cadence; no unit conversion or inferred values.",
      "source": "GarminRecord.detail.data.splitSummaries[].averageRunCadence",
      "nullable": true
    },
    {
      "id": "averageSpeed",
      "type": "number",
      "unit": "m/s",
      "definition": "Provider-reported average Speed; no unit conversion or inferred values.",
      "source": "GarminRecord.detail.data.splitSummaries[].averageSpeed",
      "nullable": true
    },
    {
      "id": "averageTemperature",
      "type": "number",
      "unit": "°C",
      "definition": "Provider-reported average Temperature; no unit conversion or inferred values.",
      "source": "GarminRecord.detail.data.splitSummaries[].averageTemperature",
      "nullable": true
    },
    {
      "id": "avgGradeAdjustedSpeed",
      "type": "number",
      "unit": "m/s",
      "definition": "Provider-reported avg Grade Adjusted Speed; no unit conversion or inferred values.",
      "source": "GarminRecord.detail.data.splitSummaries[].avgGradeAdjustedSpeed",
      "nullable": true
    },
    {
      "id": "avgVerticalSpeed",
      "type": "number",
      "unit": "m/s",
      "definition": "Provider-reported avg Vertical Speed; no unit conversion or inferred values.",
      "source": "GarminRecord.detail.data.splitSummaries[].avgVerticalSpeed",
      "nullable": true
    },
    {
      "id": "bmrCalories",
      "type": "number",
      "unit": "kcal",
      "definition": "Provider-reported bmr Calories; no unit conversion or inferred values.",
      "source": "GarminRecord.detail.data.splitSummaries[].bmrCalories",
      "nullable": true
    },
    {
      "id": "calories",
      "type": "number",
      "unit": "kcal",
      "definition": "Provider-reported calories; no unit conversion or inferred values.",
      "source": "GarminRecord.detail.data.splitSummaries[].calories",
      "nullable": true
    },
    {
      "id": "distance",
      "type": "number",
      "unit": "m",
      "definition": "Provider-reported distance; no unit conversion or inferred values.",
      "source": "GarminRecord.detail.data.splitSummaries[].distance",
      "nullable": true
    },
    {
      "id": "elapsedDuration",
      "type": "number",
      "unit": "s",
      "definition": "Provider-reported elapsed Duration; no unit conversion or inferred values.",
      "source": "GarminRecord.detail.data.splitSummaries[].elapsedDuration",
      "nullable": true
    },
    {
      "id": "elevationGain",
      "type": "number",
      "unit": "m",
      "definition": "Provider-reported elevation Gain; no unit conversion or inferred values.",
      "source": "GarminRecord.detail.data.splitSummaries[].elevationGain",
      "nullable": true
    },
    {
      "id": "elevationLoss",
      "type": "number",
      "unit": "m",
      "definition": "Provider-reported elevation Loss; no unit conversion or inferred values.",
      "source": "GarminRecord.detail.data.splitSummaries[].elevationLoss",
      "nullable": true
    },
    {
      "id": "groundContactTime",
      "type": "number",
      "unit": "ms",
      "definition": "Provider-reported ground Contact Time; no unit conversion or inferred values.",
      "source": "GarminRecord.detail.data.splitSummaries[].groundContactTime",
      "nullable": true
    },
    {
      "id": "maxDistance",
      "type": "number",
      "unit": "m",
      "definition": "Provider-reported max Distance; no unit conversion or inferred values.",
      "source": "GarminRecord.detail.data.splitSummaries[].maxDistance",
      "nullable": true
    },
    {
      "id": "maxDistanceWithPrecision",
      "type": "number",
      "unit": "m",
      "definition": "Provider-reported max Distance With Precision; no unit conversion or inferred values.",
      "source": "GarminRecord.detail.data.splitSummaries[].maxDistanceWithPrecision",
      "nullable": true
    },
    {
      "id": "maxElevationGain",
      "type": "number",
      "unit": "m",
      "definition": "Provider-reported max Elevation Gain; no unit conversion or inferred values.",
      "source": "GarminRecord.detail.data.splitSummaries[].maxElevationGain",
      "nullable": true
    },
    {
      "id": "maxHR",
      "type": "number",
      "unit": "bpm",
      "definition": "Provider-reported max HR; no unit conversion or inferred values.",
      "source": "GarminRecord.detail.data.splitSummaries[].maxHR",
      "nullable": true
    },
    {
      "id": "maxPower",
      "type": "number",
      "unit": "W",
      "definition": "Provider-reported max Power; no unit conversion or inferred values.",
      "source": "GarminRecord.detail.data.splitSummaries[].maxPower",
      "nullable": true
    },
    {
      "id": "maxRunCadence",
      "type": "number",
      "unit": "spm",
      "definition": "Provider-reported max Run Cadence; no unit conversion or inferred values.",
      "source": "GarminRecord.detail.data.splitSummaries[].maxRunCadence",
      "nullable": true
    },
    {
      "id": "maxSpeed",
      "type": "number",
      "unit": "m/s",
      "definition": "Provider-reported max Speed; no unit conversion or inferred values.",
      "source": "GarminRecord.detail.data.splitSummaries[].maxSpeed",
      "nullable": true
    },
    {
      "id": "maxTemperature",
      "type": "number",
      "unit": "°C",
      "definition": "Provider-reported max Temperature; no unit conversion or inferred values.",
      "source": "GarminRecord.detail.data.splitSummaries[].maxTemperature",
      "nullable": true
    },
    {
      "id": "minHR",
      "type": "number",
      "unit": "bpm",
      "definition": "Provider-reported min HR; no unit conversion or inferred values.",
      "source": "GarminRecord.detail.data.splitSummaries[].minHR",
      "nullable": true
    },
    {
      "id": "minTemperature",
      "type": "number",
      "unit": "°C",
      "definition": "Provider-reported min Temperature; no unit conversion or inferred values.",
      "source": "GarminRecord.detail.data.splitSummaries[].minTemperature",
      "nullable": true
    },
    {
      "id": "movingDuration",
      "type": "number",
      "unit": "s",
      "definition": "Provider-reported moving Duration; no unit conversion or inferred values.",
      "source": "GarminRecord.detail.data.splitSummaries[].movingDuration",
      "nullable": true
    },
    {
      "id": "noOfSplits",
      "type": "number",
      "unit": "count",
      "definition": "Provider-reported no Of Splits; no unit conversion or inferred values.",
      "source": "GarminRecord.detail.data.splitSummaries[].noOfSplits",
      "nullable": true
    },
    {
      "id": "normalizedPower",
      "type": "number",
      "unit": "W",
      "definition": "Provider-reported normalized Power; no unit conversion or inferred values.",
      "source": "GarminRecord.detail.data.splitSummaries[].normalizedPower",
      "nullable": true
    },
    {
      "id": "totalExerciseReps",
      "type": "number",
      "unit": "count",
      "definition": "Provider-reported total Exercise Reps; no unit conversion or inferred values.",
      "source": "GarminRecord.detail.data.splitSummaries[].totalExerciseReps",
      "nullable": true
    },
    {
      "id": "verticalRatio",
      "type": "number",
      "unit": "%",
      "definition": "Provider-reported vertical Ratio; no unit conversion or inferred values.",
      "source": "GarminRecord.detail.data.splitSummaries[].verticalRatio",
      "nullable": true
    }
  ],
  "daily_health": [
    {
      "id": "activeSeconds",
      "type": "number",
      "unit": "s",
      "definition": "Provider-reported active Seconds; no unit conversion or inferred values.",
      "source": "GarminRecord.health.data.activeSeconds",
      "nullable": true
    },
    {
      "id": "activityStressPercentage",
      "type": "number",
      "unit": "%",
      "definition": "Provider-reported activity Stress Percentage; no unit conversion or inferred values.",
      "source": "GarminRecord.health.data.activityStressPercentage",
      "nullable": true
    },
    {
      "id": "averageMonitoringEnvironmentAltitude",
      "type": "number",
      "unit": "m",
      "definition": "Provider-reported average Monitoring Environment Altitude; no unit conversion or inferred values.",
      "source": "GarminRecord.health.data.averageMonitoringEnvironmentAltitude",
      "nullable": true
    },
    {
      "id": "averageSpo2",
      "type": "number",
      "unit": "%",
      "definition": "Provider-reported average Spo2; no unit conversion or inferred values.",
      "source": "GarminRecord.health.data.averageSpo2",
      "nullable": true
    },
    {
      "id": "bodyBatteryAtWakeTime",
      "type": "number",
      "unit": "0–100",
      "definition": "Provider-reported body Battery At Wake Time; no unit conversion or inferred values.",
      "source": "GarminRecord.health.data.bodyBatteryAtWakeTime",
      "nullable": true
    },
    {
      "id": "bodyBatteryChargedValue",
      "type": "number",
      "unit": "points",
      "definition": "Provider-reported Body Battery change in points; not an instantaneous 0–100 level.",
      "source": "GarminRecord.health.data.bodyBatteryChargedValue",
      "nullable": true
    },
    {
      "id": "bodyBatteryDrainedValue",
      "type": "number",
      "unit": "points",
      "definition": "Provider-reported Body Battery change in points; not an instantaneous 0–100 level.",
      "source": "GarminRecord.health.data.bodyBatteryDrainedValue",
      "nullable": true
    },
    {
      "id": "bodyBatteryDuringSleep",
      "type": "number",
      "unit": "points",
      "definition": "Provider-reported Body Battery change in points; not an instantaneous 0–100 level.",
      "source": "GarminRecord.health.data.bodyBatteryDuringSleep",
      "nullable": true
    },
    {
      "id": "bodyBatteryHighestValue",
      "type": "number",
      "unit": "0–100",
      "definition": "Provider-reported body Battery Highest Value; no unit conversion or inferred values.",
      "source": "GarminRecord.health.data.bodyBatteryHighestValue",
      "nullable": true
    },
    {
      "id": "bodyBatteryLowestValue",
      "type": "number",
      "unit": "0–100",
      "definition": "Provider-reported body Battery Lowest Value; no unit conversion or inferred values.",
      "source": "GarminRecord.health.data.bodyBatteryLowestValue",
      "nullable": true
    },
    {
      "id": "bodyBatteryMostRecentValue",
      "type": "number",
      "unit": "0–100",
      "definition": "Provider-reported body Battery Most Recent Value; no unit conversion or inferred values.",
      "source": "GarminRecord.health.data.bodyBatteryMostRecentValue",
      "nullable": true
    },
    {
      "id": "dailyStepGoal",
      "type": "number",
      "unit": "count",
      "definition": "Provider-reported daily Step Goal; no unit conversion or inferred values.",
      "source": "GarminRecord.health.data.dailyStepGoal",
      "nullable": true
    },
    {
      "id": "durationInMilliseconds",
      "type": "number",
      "unit": "ms",
      "definition": "Provider-reported duration In Milliseconds; no unit conversion or inferred values.",
      "source": "GarminRecord.health.data.durationInMilliseconds",
      "nullable": true
    },
    {
      "id": "floorsAscended",
      "type": "number",
      "unit": "count",
      "definition": "Provider-reported floors Ascended; no unit conversion or inferred values.",
      "source": "GarminRecord.health.data.floorsAscended",
      "nullable": true
    },
    {
      "id": "floorsAscendedInMeters",
      "type": "number",
      "unit": "m",
      "definition": "Provider-reported floors Ascended In Meters; no unit conversion or inferred values.",
      "source": "GarminRecord.health.data.floorsAscendedInMeters",
      "nullable": true
    },
    {
      "id": "floorsDescended",
      "type": "number",
      "unit": "count",
      "definition": "Provider-reported floors Descended; no unit conversion or inferred values.",
      "source": "GarminRecord.health.data.floorsDescended",
      "nullable": true
    },
    {
      "id": "floorsDescendedInMeters",
      "type": "number",
      "unit": "m",
      "definition": "Provider-reported floors Descended In Meters; no unit conversion or inferred values.",
      "source": "GarminRecord.health.data.floorsDescendedInMeters",
      "nullable": true
    },
    {
      "id": "highestRespirationValue",
      "type": "number",
      "unit": "brpm",
      "definition": "Provider-reported highest Respiration Value; no unit conversion or inferred values.",
      "source": "GarminRecord.health.data.highestRespirationValue",
      "nullable": true
    },
    {
      "id": "highlyActiveSeconds",
      "type": "number",
      "unit": "s",
      "definition": "Provider-reported highly Active Seconds; no unit conversion or inferred values.",
      "source": "GarminRecord.health.data.highlyActiveSeconds",
      "nullable": true
    },
    {
      "id": "highStressPercentage",
      "type": "number",
      "unit": "%",
      "definition": "Provider-reported high Stress Percentage; no unit conversion or inferred values.",
      "source": "GarminRecord.health.data.highStressPercentage",
      "nullable": true
    },
    {
      "id": "includesActivityData",
      "type": "boolean",
      "unit": null,
      "definition": "Provider-reported includes Activity Data; no unit conversion or inferred values.",
      "source": "GarminRecord.health.data.includesActivityData",
      "nullable": true
    },
    {
      "id": "includesCalorieConsumedData",
      "type": "boolean",
      "unit": null,
      "definition": "Provider-reported includes Calorie Consumed Data; no unit conversion or inferred values.",
      "source": "GarminRecord.health.data.includesCalorieConsumedData",
      "nullable": true
    },
    {
      "id": "includesWellnessData",
      "type": "boolean",
      "unit": null,
      "definition": "Provider-reported includes Wellness Data; no unit conversion or inferred values.",
      "source": "GarminRecord.health.data.includesWellnessData",
      "nullable": true
    },
    {
      "id": "intensityMinutesGoal",
      "type": "number",
      "unit": "min",
      "definition": "Provider-reported intensity Minutes Goal; no unit conversion or inferred values.",
      "source": "GarminRecord.health.data.intensityMinutesGoal",
      "nullable": true
    },
    {
      "id": "lastSevenDaysAvgRestingHeartRate",
      "type": "number",
      "unit": "bpm",
      "definition": "Provider-reported last Seven Days Avg Resting Heart Rate; no unit conversion or inferred values.",
      "source": "GarminRecord.health.data.lastSevenDaysAvgRestingHeartRate",
      "nullable": true
    },
    {
      "id": "latestRespirationValue",
      "type": "number",
      "unit": "brpm",
      "definition": "Provider-reported latest Respiration Value; no unit conversion or inferred values.",
      "source": "GarminRecord.health.data.latestRespirationValue",
      "nullable": true
    },
    {
      "id": "latestSpo2",
      "type": "number",
      "unit": "%",
      "definition": "Provider-reported latest Spo2; no unit conversion or inferred values.",
      "source": "GarminRecord.health.data.latestSpo2",
      "nullable": true
    },
    {
      "id": "lowestRespirationValue",
      "type": "number",
      "unit": "brpm",
      "definition": "Provider-reported lowest Respiration Value; no unit conversion or inferred values.",
      "source": "GarminRecord.health.data.lowestRespirationValue",
      "nullable": true
    },
    {
      "id": "lowestSpo2",
      "type": "number",
      "unit": "%",
      "definition": "Provider-reported lowest Spo2; no unit conversion or inferred values.",
      "source": "GarminRecord.health.data.lowestSpo2",
      "nullable": true
    },
    {
      "id": "lowStressPercentage",
      "type": "number",
      "unit": "%",
      "definition": "Provider-reported low Stress Percentage; no unit conversion or inferred values.",
      "source": "GarminRecord.health.data.lowStressPercentage",
      "nullable": true
    },
    {
      "id": "maxAvgHeartRate",
      "type": "number",
      "unit": "bpm",
      "definition": "Provider-reported max Avg Heart Rate; no unit conversion or inferred values.",
      "source": "GarminRecord.health.data.maxAvgHeartRate",
      "nullable": true
    },
    {
      "id": "maxStressLevel",
      "type": "number",
      "unit": "0–100",
      "definition": "Provider-reported max Stress Level; no unit conversion or inferred values.",
      "source": "GarminRecord.health.data.maxStressLevel",
      "nullable": true
    },
    {
      "id": "measurableAsleepDuration",
      "type": "number",
      "unit": "s",
      "definition": "Provider-reported measurable Asleep Duration; no unit conversion or inferred values.",
      "source": "GarminRecord.health.data.measurableAsleepDuration",
      "nullable": true
    },
    {
      "id": "measurableAwakeDuration",
      "type": "number",
      "unit": "s",
      "definition": "Provider-reported measurable Awake Duration; no unit conversion or inferred values.",
      "source": "GarminRecord.health.data.measurableAwakeDuration",
      "nullable": true
    },
    {
      "id": "mediumStressPercentage",
      "type": "number",
      "unit": "%",
      "definition": "Provider-reported medium Stress Percentage; no unit conversion or inferred values.",
      "source": "GarminRecord.health.data.mediumStressPercentage",
      "nullable": true
    },
    {
      "id": "minAvgHeartRate",
      "type": "number",
      "unit": "bpm",
      "definition": "Provider-reported min Avg Heart Rate; no unit conversion or inferred values.",
      "source": "GarminRecord.health.data.minAvgHeartRate",
      "nullable": true
    },
    {
      "id": "moderateIntensityMinutes",
      "type": "number",
      "unit": "min",
      "definition": "Provider-reported moderate Intensity Minutes; no unit conversion or inferred values.",
      "source": "GarminRecord.health.data.moderateIntensityMinutes",
      "nullable": true
    },
    {
      "id": "restStressPercentage",
      "type": "number",
      "unit": "%",
      "definition": "Provider-reported rest Stress Percentage; no unit conversion or inferred values.",
      "source": "GarminRecord.health.data.restStressPercentage",
      "nullable": true
    },
    {
      "id": "sedentarySeconds",
      "type": "number",
      "unit": "s",
      "definition": "Provider-reported sedentary Seconds; no unit conversion or inferred values.",
      "source": "GarminRecord.health.data.sedentarySeconds",
      "nullable": true
    },
    {
      "id": "sleepingSeconds",
      "type": "number",
      "unit": "s",
      "definition": "Provider-reported sleeping Seconds; no unit conversion or inferred values.",
      "source": "GarminRecord.health.data.sleepingSeconds",
      "nullable": true
    },
    {
      "id": "stressDuration",
      "type": "number",
      "unit": "s",
      "definition": "Provider-reported stress Duration; no unit conversion or inferred values.",
      "source": "GarminRecord.health.data.stressDuration",
      "nullable": true
    },
    {
      "id": "stressPercentage",
      "type": "number",
      "unit": "%",
      "definition": "Provider-reported stress Percentage; no unit conversion or inferred values.",
      "source": "GarminRecord.health.data.stressPercentage",
      "nullable": true
    },
    {
      "id": "totalDistanceMeters",
      "type": "number",
      "unit": "m",
      "definition": "Provider-reported total Distance Meters; no unit conversion or inferred values.",
      "source": "GarminRecord.health.data.totalDistanceMeters",
      "nullable": true
    },
    {
      "id": "totalStressDuration",
      "type": "number",
      "unit": "s",
      "definition": "Provider-reported total Stress Duration; no unit conversion or inferred values.",
      "source": "GarminRecord.health.data.totalStressDuration",
      "nullable": true
    },
    {
      "id": "uncategorizedStressPercentage",
      "type": "number",
      "unit": "%",
      "definition": "Provider-reported uncategorized Stress Percentage; no unit conversion or inferred values.",
      "source": "GarminRecord.health.data.uncategorizedStressPercentage",
      "nullable": true
    },
    {
      "id": "userFloorsAscendedGoal",
      "type": "number",
      "unit": "count",
      "definition": "Provider-reported user Floors Ascended Goal; no unit conversion or inferred values.",
      "source": "GarminRecord.health.data.userFloorsAscendedGoal",
      "nullable": true
    },
    {
      "id": "vigorousIntensityMinutes",
      "type": "number",
      "unit": "min",
      "definition": "Provider-reported vigorous Intensity Minutes; no unit conversion or inferred values.",
      "source": "GarminRecord.health.data.vigorousIntensityMinutes",
      "nullable": true
    },
    {
      "id": "wellnessDistanceMeters",
      "type": "number",
      "unit": "m",
      "definition": "Provider-reported wellness Distance Meters; no unit conversion or inferred values.",
      "source": "GarminRecord.health.data.wellnessDistanceMeters",
      "nullable": true
    },
    {
      "id": "abnormalHeartRateAlertsCount",
      "type": "number",
      "unit": "count",
      "definition": "Provider-reported abnormal heart rate alert count; only null observed in the initial audit.",
      "source": "GarminRecord.health.data.abnormalHeartRateAlertsCount",
      "nullable": true
    },
    {
      "id": "bodyBatteryDynamicFeedbackEvent.eventTimestampGmt",
      "type": "timestamp",
      "unit": "ISO-8601",
      "definition": "Provider-reported bodyBatteryDynamicFeedbackEvent.eventTimestampGmt; no inferred value.",
      "source": "GarminRecord.health.data.bodyBatteryDynamicFeedbackEvent.eventTimestampGmt",
      "nullable": true
    },
    {
      "id": "consumedKilocalories",
      "type": "number",
      "unit": "kcal",
      "definition": "Provider consumedKilocalories; only null observed in the initial audit.",
      "source": "GarminRecord.health.data.consumedKilocalories",
      "nullable": true
    },
    {
      "id": "endOfDayBodyBatteryDynamicFeedbackEvent.eventTimestampGmt",
      "type": "timestamp",
      "unit": "ISO-8601",
      "definition": "Provider-reported endOfDayBodyBatteryDynamicFeedbackEvent.eventTimestampGmt; no inferred value.",
      "source": "GarminRecord.health.data.endOfDayBodyBatteryDynamicFeedbackEvent.eventTimestampGmt",
      "nullable": true
    },
    {
      "id": "latestRespirationTimeGMT",
      "type": "timestamp",
      "unit": "ISO-8601",
      "definition": "Provider-reported latestRespirationTimeGMT; no inferred value.",
      "source": "GarminRecord.health.data.latestRespirationTimeGMT",
      "nullable": true
    },
    {
      "id": "latestSpo2ReadingTimeGmt",
      "type": "timestamp",
      "unit": "ISO-8601",
      "definition": "Provider-reported latestSpo2ReadingTimeGmt; no inferred value.",
      "source": "GarminRecord.health.data.latestSpo2ReadingTimeGmt",
      "nullable": true
    },
    {
      "id": "netCalorieGoal",
      "type": "number",
      "unit": "kcal",
      "definition": "Provider netCalorieGoal; only null observed in the initial audit.",
      "source": "GarminRecord.health.data.netCalorieGoal",
      "nullable": true
    },
    {
      "id": "remainingKilocalories",
      "type": "number",
      "unit": "kcal",
      "definition": "Provider remainingKilocalories; only null observed in the initial audit.",
      "source": "GarminRecord.health.data.remainingKilocalories",
      "nullable": true
    },
    {
      "id": "wellnessEndTimeGmt",
      "type": "timestamp",
      "unit": "ISO-8601",
      "definition": "Provider-reported wellnessEndTimeGmt; no inferred value.",
      "source": "GarminRecord.health.data.wellnessEndTimeGmt",
      "nullable": true
    },
    {
      "id": "wellnessStartTimeGmt",
      "type": "timestamp",
      "unit": "ISO-8601",
      "definition": "Provider-reported wellnessStartTimeGmt; no inferred value.",
      "source": "GarminRecord.health.data.wellnessStartTimeGmt",
      "nullable": true
    }
  ],
  "hrv": [
    {
      "id": "hrvSummary.baseline.lowUpper",
      "type": "number",
      "unit": "ms",
      "definition": "Provider-reported hrv Summary / baseline / low Upper; no unit conversion or inferred values.",
      "source": "GarminRecord.hrv.data.hrvSummary.baseline.lowUpper",
      "nullable": true
    },
    {
      "id": "hrvSummary.baseline.markerValue",
      "type": "number",
      "unit": "ms",
      "definition": "Provider-reported hrv Summary / baseline / marker Value; no unit conversion or inferred values.",
      "source": "GarminRecord.hrv.data.hrvSummary.baseline.markerValue",
      "nullable": true
    },
    {
      "id": "hrvSummary.lastNight5MinHigh",
      "type": "number",
      "unit": "ms",
      "definition": "Provider-reported hrv Summary / last Night5Min High; no unit conversion or inferred values.",
      "source": "GarminRecord.hrv.data.hrvSummary.lastNight5MinHigh",
      "nullable": true
    },
    {
      "id": "endTimestampGMT",
      "type": "timestamp",
      "unit": "ISO-8601",
      "definition": "Provider-reported endTimestampGMT; no inferred value.",
      "source": "GarminRecord.hrv.data.endTimestampGMT",
      "nullable": true
    },
    {
      "id": "sleepEndTimestampGMT",
      "type": "timestamp",
      "unit": "ISO-8601",
      "definition": "Provider-reported sleepEndTimestampGMT; no inferred value.",
      "source": "GarminRecord.hrv.data.sleepEndTimestampGMT",
      "nullable": true
    },
    {
      "id": "sleepStartTimestampGMT",
      "type": "timestamp",
      "unit": "ISO-8601",
      "definition": "Provider-reported sleepStartTimestampGMT; no inferred value.",
      "source": "GarminRecord.hrv.data.sleepStartTimestampGMT",
      "nullable": true
    },
    {
      "id": "startTimestampGMT",
      "type": "timestamp",
      "unit": "ISO-8601",
      "definition": "Provider-reported startTimestampGMT; no inferred value.",
      "source": "GarminRecord.hrv.data.startTimestampGMT",
      "nullable": true
    }
  ],
  "sleep": [
    {
      "id": "averageSpO2HRSleep",
      "type": "number",
      "unit": "bpm",
      "definition": "Provider-reported average Sp O2HRSleep; no unit conversion or inferred values.",
      "source": "GarminRecord.sleep.data.averageSpO2HRSleep",
      "nullable": true
    },
    {
      "id": "awakeCount",
      "type": "number",
      "unit": "count",
      "definition": "Provider-reported awake Count; no unit conversion or inferred values.",
      "source": "GarminRecord.sleep.data.awakeCount",
      "nullable": true
    },
    {
      "id": "deviceRemCapable",
      "type": "boolean",
      "unit": null,
      "definition": "Provider-reported device Rem Capable; no unit conversion or inferred values.",
      "source": "GarminRecord.sleep.data.deviceRemCapable",
      "nullable": true
    },
    {
      "id": "highestRespirationValue",
      "type": "number",
      "unit": "brpm",
      "definition": "Provider-reported highest Respiration Value; no unit conversion or inferred values.",
      "source": "GarminRecord.sleep.data.highestRespirationValue",
      "nullable": true
    },
    {
      "id": "highestSpO2Value",
      "type": "number",
      "unit": "%",
      "definition": "Provider-reported highest Sp O2Value; no unit conversion or inferred values.",
      "source": "GarminRecord.sleep.data.highestSpO2Value",
      "nullable": true
    },
    {
      "id": "lowestRespirationValue",
      "type": "number",
      "unit": "brpm",
      "definition": "Provider-reported lowest Respiration Value; no unit conversion or inferred values.",
      "source": "GarminRecord.sleep.data.lowestRespirationValue",
      "nullable": true
    },
    {
      "id": "lowestSpO2Value",
      "type": "number",
      "unit": "%",
      "definition": "Provider-reported lowest Sp O2Value; no unit conversion or inferred values.",
      "source": "GarminRecord.sleep.data.lowestSpO2Value",
      "nullable": true
    },
    {
      "id": "nextSleepNeed.recommendedBedtimeEndMins",
      "type": "number",
      "unit": "min",
      "definition": "Provider-reported next Sleep Need / recommended Bedtime End Mins; no unit conversion or inferred values.",
      "source": "GarminRecord.sleep.data.nextSleepNeed.recommendedBedtimeEndMins",
      "nullable": true
    },
    {
      "id": "nextSleepNeed.recommendedBedtimeStartMins",
      "type": "number",
      "unit": "min",
      "definition": "Provider-reported next Sleep Need / recommended Bedtime Start Mins; no unit conversion or inferred values.",
      "source": "GarminRecord.sleep.data.nextSleepNeed.recommendedBedtimeStartMins",
      "nullable": true
    },
    {
      "id": "retro",
      "type": "boolean",
      "unit": null,
      "definition": "Provider-reported retro; no unit conversion or inferred values.",
      "source": "GarminRecord.sleep.data.retro",
      "nullable": true
    },
    {
      "id": "sleepAlignment.lastSleepMidpointMins",
      "type": "number",
      "unit": "min",
      "definition": "Provider-reported sleep Alignment / last Sleep Midpoint Mins; no unit conversion or inferred values.",
      "source": "GarminRecord.sleep.data.sleepAlignment.lastSleepMidpointMins",
      "nullable": true
    },
    {
      "id": "sleepAlignment.optimalSleepWindowEndMins",
      "type": "number",
      "unit": "min",
      "definition": "Provider-reported sleep Alignment / optimal Sleep Window End Mins; no unit conversion or inferred values.",
      "source": "GarminRecord.sleep.data.sleepAlignment.optimalSleepWindowEndMins",
      "nullable": true
    },
    {
      "id": "sleepAlignment.optimalSleepWindowMidpointMins",
      "type": "number",
      "unit": "min",
      "definition": "Provider-reported sleep Alignment / optimal Sleep Window Midpoint Mins; no unit conversion or inferred values.",
      "source": "GarminRecord.sleep.data.sleepAlignment.optimalSleepWindowMidpointMins",
      "nullable": true
    },
    {
      "id": "sleepAlignment.optimalSleepWindowStartMins",
      "type": "number",
      "unit": "min",
      "definition": "Provider-reported sleep Alignment / optimal Sleep Window Start Mins; no unit conversion or inferred values.",
      "source": "GarminRecord.sleep.data.sleepAlignment.optimalSleepWindowStartMins",
      "nullable": true
    },
    {
      "id": "sleepAlignment.sleepNeedBaselineMins",
      "type": "number",
      "unit": "min",
      "definition": "Provider-reported sleep Alignment / sleep Need Baseline Mins; no unit conversion or inferred values.",
      "source": "GarminRecord.sleep.data.sleepAlignment.sleepNeedBaselineMins",
      "nullable": true
    },
    {
      "id": "sleepFromDevice",
      "type": "boolean",
      "unit": null,
      "definition": "Provider-reported sleep From Device; no unit conversion or inferred values.",
      "source": "GarminRecord.sleep.data.sleepFromDevice",
      "nullable": true
    },
    {
      "id": "sleepNeed.recommendedBedtimeEndMins",
      "type": "number",
      "unit": "min",
      "definition": "Provider-reported sleep Need / recommended Bedtime End Mins; no unit conversion or inferred values.",
      "source": "GarminRecord.sleep.data.sleepNeed.recommendedBedtimeEndMins",
      "nullable": true
    },
    {
      "id": "sleepNeed.recommendedBedtimeStartMins",
      "type": "number",
      "unit": "min",
      "definition": "Provider-reported sleep Need / recommended Bedtime Start Mins; no unit conversion or inferred values.",
      "source": "GarminRecord.sleep.data.sleepNeed.recommendedBedtimeStartMins",
      "nullable": true
    },
    {
      "id": "sleepScores.awakeCount.optimalEnd",
      "type": "number",
      "unit": "count",
      "definition": "Provider-reported sleep Scores / awake Count / optimal End; no unit conversion or inferred values.",
      "source": "GarminRecord.sleep.data.sleepScores.awakeCount.optimalEnd",
      "nullable": true
    },
    {
      "id": "sleepScores.awakeCount.optimalStart",
      "type": "number",
      "unit": "count",
      "definition": "Provider-reported sleep Scores / awake Count / optimal Start; no unit conversion or inferred values.",
      "source": "GarminRecord.sleep.data.sleepScores.awakeCount.optimalStart",
      "nullable": true
    },
    {
      "id": "sleepScores.deepPercentage.idealEndInSeconds",
      "type": "number",
      "unit": "s",
      "definition": "Provider-reported sleep Scores / deep Percentage / ideal End In Seconds; no unit conversion or inferred values.",
      "source": "GarminRecord.sleep.data.sleepScores.deepPercentage.idealEndInSeconds",
      "nullable": true
    },
    {
      "id": "sleepScores.deepPercentage.idealStartInSeconds",
      "type": "number",
      "unit": "s",
      "definition": "Provider-reported sleep Scores / deep Percentage / ideal Start In Seconds; no unit conversion or inferred values.",
      "source": "GarminRecord.sleep.data.sleepScores.deepPercentage.idealStartInSeconds",
      "nullable": true
    },
    {
      "id": "sleepScores.deepPercentage.optimalEnd",
      "type": "number",
      "unit": "%",
      "definition": "Provider-reported sleep Scores / deep Percentage / optimal End; no unit conversion or inferred values.",
      "source": "GarminRecord.sleep.data.sleepScores.deepPercentage.optimalEnd",
      "nullable": true
    },
    {
      "id": "sleepScores.deepPercentage.optimalStart",
      "type": "number",
      "unit": "%",
      "definition": "Provider-reported sleep Scores / deep Percentage / optimal Start; no unit conversion or inferred values.",
      "source": "GarminRecord.sleep.data.sleepScores.deepPercentage.optimalStart",
      "nullable": true
    },
    {
      "id": "sleepScores.deepPercentage.value",
      "type": "number",
      "unit": "%",
      "definition": "Provider-reported sleep Scores / deep Percentage / value; no unit conversion or inferred values.",
      "source": "GarminRecord.sleep.data.sleepScores.deepPercentage.value",
      "nullable": true
    },
    {
      "id": "sleepScores.lightPercentage.idealEndInSeconds",
      "type": "number",
      "unit": "s",
      "definition": "Provider-reported sleep Scores / light Percentage / ideal End In Seconds; no unit conversion or inferred values.",
      "source": "GarminRecord.sleep.data.sleepScores.lightPercentage.idealEndInSeconds",
      "nullable": true
    },
    {
      "id": "sleepScores.lightPercentage.idealStartInSeconds",
      "type": "number",
      "unit": "s",
      "definition": "Provider-reported sleep Scores / light Percentage / ideal Start In Seconds; no unit conversion or inferred values.",
      "source": "GarminRecord.sleep.data.sleepScores.lightPercentage.idealStartInSeconds",
      "nullable": true
    },
    {
      "id": "sleepScores.lightPercentage.optimalEnd",
      "type": "number",
      "unit": "%",
      "definition": "Provider-reported sleep Scores / light Percentage / optimal End; no unit conversion or inferred values.",
      "source": "GarminRecord.sleep.data.sleepScores.lightPercentage.optimalEnd",
      "nullable": true
    },
    {
      "id": "sleepScores.lightPercentage.optimalStart",
      "type": "number",
      "unit": "%",
      "definition": "Provider-reported sleep Scores / light Percentage / optimal Start; no unit conversion or inferred values.",
      "source": "GarminRecord.sleep.data.sleepScores.lightPercentage.optimalStart",
      "nullable": true
    },
    {
      "id": "sleepScores.lightPercentage.value",
      "type": "number",
      "unit": "%",
      "definition": "Provider-reported sleep Scores / light Percentage / value; no unit conversion or inferred values.",
      "source": "GarminRecord.sleep.data.sleepScores.lightPercentage.value",
      "nullable": true
    },
    {
      "id": "sleepScores.remPercentage.idealEndInSeconds",
      "type": "number",
      "unit": "s",
      "definition": "Provider-reported sleep Scores / rem Percentage / ideal End In Seconds; no unit conversion or inferred values.",
      "source": "GarminRecord.sleep.data.sleepScores.remPercentage.idealEndInSeconds",
      "nullable": true
    },
    {
      "id": "sleepScores.remPercentage.idealStartInSeconds",
      "type": "number",
      "unit": "s",
      "definition": "Provider-reported sleep Scores / rem Percentage / ideal Start In Seconds; no unit conversion or inferred values.",
      "source": "GarminRecord.sleep.data.sleepScores.remPercentage.idealStartInSeconds",
      "nullable": true
    },
    {
      "id": "sleepScores.remPercentage.optimalEnd",
      "type": "number",
      "unit": "%",
      "definition": "Provider-reported sleep Scores / rem Percentage / optimal End; no unit conversion or inferred values.",
      "source": "GarminRecord.sleep.data.sleepScores.remPercentage.optimalEnd",
      "nullable": true
    },
    {
      "id": "sleepScores.remPercentage.optimalStart",
      "type": "number",
      "unit": "%",
      "definition": "Provider-reported sleep Scores / rem Percentage / optimal Start; no unit conversion or inferred values.",
      "source": "GarminRecord.sleep.data.sleepScores.remPercentage.optimalStart",
      "nullable": true
    },
    {
      "id": "sleepScores.remPercentage.value",
      "type": "number",
      "unit": "%",
      "definition": "Provider-reported sleep Scores / rem Percentage / value; no unit conversion or inferred values.",
      "source": "GarminRecord.sleep.data.sleepScores.remPercentage.value",
      "nullable": true
    },
    {
      "id": "sleepWindowConfirmed",
      "type": "boolean",
      "unit": null,
      "definition": "Provider-reported sleep Window Confirmed; no unit conversion or inferred values.",
      "source": "GarminRecord.sleep.data.sleepWindowConfirmed",
      "nullable": true
    },
    {
      "id": "autoSleepEndTimestampGMT",
      "type": "timestamp",
      "unit": "ISO-8601",
      "definition": "Provider-reported autoSleepEndTimestampGMT; no inferred value.",
      "source": "GarminRecord.sleep.data.autoSleepEndTimestampGMT",
      "nullable": true
    },
    {
      "id": "autoSleepStartTimestampGMT",
      "type": "timestamp",
      "unit": "ISO-8601",
      "definition": "Provider-reported autoSleepStartTimestampGMT; no inferred value.",
      "source": "GarminRecord.sleep.data.autoSleepStartTimestampGMT",
      "nullable": true
    },
    {
      "id": "nextSleepNeed.actual",
      "type": "number",
      "unit": "min",
      "definition": "Provider nextSleepNeed adjusted recommended sleep duration; not measured sleep.",
      "source": "GarminRecord.sleep.data.nextSleepNeed.actual",
      "nullable": true
    },
    {
      "id": "nextSleepNeed.baseline",
      "type": "number",
      "unit": "min",
      "definition": "Provider nextSleepNeed baseline recommended sleep duration; not measured sleep.",
      "source": "GarminRecord.sleep.data.nextSleepNeed.baseline",
      "nullable": true
    },
    {
      "id": "nextSleepNeed.calendarDate",
      "type": "date",
      "unit": "YYYY-MM-DD",
      "definition": "Provider-reported nextSleepNeed.calendarDate; no inferred value.",
      "source": "GarminRecord.sleep.data.nextSleepNeed.calendarDate",
      "nullable": true
    },
    {
      "id": "nextSleepNeed.displayedForTheDay",
      "type": "boolean",
      "unit": null,
      "definition": "Provider-reported nextSleepNeed.displayedForTheDay; no inferred value.",
      "source": "GarminRecord.sleep.data.nextSleepNeed.displayedForTheDay",
      "nullable": true
    },
    {
      "id": "nextSleepNeed.timestampGmt",
      "type": "timestamp",
      "unit": "ISO-8601",
      "definition": "Provider-reported nextSleepNeed.timestampGmt; no inferred value.",
      "source": "GarminRecord.sleep.data.nextSleepNeed.timestampGmt",
      "nullable": true
    },
    {
      "id": "sleepAlignment.calendarDate",
      "type": "date",
      "unit": "YYYY-MM-DD",
      "definition": "Provider-reported sleepAlignment.calendarDate; no inferred value.",
      "source": "GarminRecord.sleep.data.sleepAlignment.calendarDate",
      "nullable": true
    },
    {
      "id": "sleepNeed.actual",
      "type": "number",
      "unit": "min",
      "definition": "Provider sleepNeed adjusted recommended sleep duration; not measured sleep.",
      "source": "GarminRecord.sleep.data.sleepNeed.actual",
      "nullable": true
    },
    {
      "id": "sleepNeed.baseline",
      "type": "number",
      "unit": "min",
      "definition": "Provider sleepNeed baseline recommended sleep duration; not measured sleep.",
      "source": "GarminRecord.sleep.data.sleepNeed.baseline",
      "nullable": true
    },
    {
      "id": "sleepNeed.calendarDate",
      "type": "date",
      "unit": "YYYY-MM-DD",
      "definition": "Provider-reported sleepNeed.calendarDate; no inferred value.",
      "source": "GarminRecord.sleep.data.sleepNeed.calendarDate",
      "nullable": true
    },
    {
      "id": "sleepNeed.displayedForTheDay",
      "type": "boolean",
      "unit": null,
      "definition": "Provider-reported sleepNeed.displayedForTheDay; no inferred value.",
      "source": "GarminRecord.sleep.data.sleepNeed.displayedForTheDay",
      "nullable": true
    },
    {
      "id": "sleepNeed.timestampGmt",
      "type": "timestamp",
      "unit": "ISO-8601",
      "definition": "Provider-reported sleepNeed.timestampGmt; no inferred value.",
      "source": "GarminRecord.sleep.data.sleepNeed.timestampGmt",
      "nullable": true
    }
  ],
  "activity_split_summaries": [
    {
      "id": "averageElevationGain",
      "type": "number",
      "unit": "m",
      "definition": "Provider split-type summary averageElevationGain; summary is not an individual lap.",
      "source": "GarminRecord.activity.data.splitSummaries[].averageElevationGain",
      "nullable": true
    },
    {
      "id": "averageSpeed",
      "type": "number",
      "unit": "m/s",
      "definition": "Provider split-type summary averageSpeed; summary is not an individual lap.",
      "source": "GarminRecord.activity.data.splitSummaries[].averageSpeed",
      "nullable": true
    },
    {
      "id": "avgGroundContactTime",
      "type": "number",
      "unit": "ms",
      "definition": "Provider split-type summary avgGroundContactTime; summary is not an individual lap.",
      "source": "GarminRecord.activity.data.splitSummaries[].avgGroundContactTime",
      "nullable": true
    },
    {
      "id": "distance",
      "type": "number",
      "unit": "m",
      "definition": "Provider split-type summary distance; summary is not an individual lap.",
      "source": "GarminRecord.activity.data.splitSummaries[].distance",
      "nullable": true
    },
    {
      "id": "duration",
      "type": "number",
      "unit": "s",
      "definition": "Provider split-type summary duration; summary is not an individual lap.",
      "source": "GarminRecord.activity.data.splitSummaries[].duration",
      "nullable": true
    },
    {
      "id": "elevationLoss",
      "type": "number",
      "unit": "m",
      "definition": "Provider split-type summary elevationLoss; summary is not an individual lap.",
      "source": "GarminRecord.activity.data.splitSummaries[].elevationLoss",
      "nullable": true
    },
    {
      "id": "maxDistance",
      "type": "number",
      "unit": "m",
      "definition": "Provider split-type summary maxDistance; summary is not an individual lap.",
      "source": "GarminRecord.activity.data.splitSummaries[].maxDistance",
      "nullable": true
    },
    {
      "id": "maxDistanceWithPrecision",
      "type": "number",
      "unit": "m",
      "definition": "Provider split-type summary maxDistanceWithPrecision; summary is not an individual lap.",
      "source": "GarminRecord.activity.data.splitSummaries[].maxDistanceWithPrecision",
      "nullable": true
    },
    {
      "id": "maxElevationGain",
      "type": "number",
      "unit": "m",
      "definition": "Provider split-type summary maxElevationGain; summary is not an individual lap.",
      "source": "GarminRecord.activity.data.splitSummaries[].maxElevationGain",
      "nullable": true
    },
    {
      "id": "maxSpeed",
      "type": "number",
      "unit": "m/s",
      "definition": "Provider split-type summary maxSpeed; summary is not an individual lap.",
      "source": "GarminRecord.activity.data.splitSummaries[].maxSpeed",
      "nullable": true
    },
    {
      "id": "noOfSplits",
      "type": "number",
      "unit": "count",
      "definition": "Provider split-type summary noOfSplits; summary is not an individual lap.",
      "source": "GarminRecord.activity.data.splitSummaries[].noOfSplits",
      "nullable": true
    },
    {
      "id": "totalAscent",
      "type": "number",
      "unit": "m",
      "definition": "Provider split-type summary totalAscent; summary is not an individual lap.",
      "source": "GarminRecord.activity.data.splitSummaries[].totalAscent",
      "nullable": true
    },
    {
      "id": "verticalRatio",
      "type": "number",
      "unit": "%",
      "definition": "Provider split-type summary verticalRatio; summary is not an individual lap.",
      "source": "GarminRecord.activity.data.splitSummaries[].verticalRatio",
      "nullable": true
    }
  ],
  "activity_exercise_summaries": [
    {
      "id": "duration",
      "type": "number",
      "unit": "s",
      "definition": "Provider grouped exercise summary duration; not an individual set.",
      "source": "GarminRecord.activity.data.summarizedExerciseSets[].duration",
      "nullable": true
    },
    {
      "id": "reps",
      "type": "number",
      "unit": "count",
      "definition": "Provider grouped exercise summary reps; not an individual set.",
      "source": "GarminRecord.activity.data.summarizedExerciseSets[].reps",
      "nullable": true
    },
    {
      "id": "sets",
      "type": "number",
      "unit": "count",
      "definition": "Provider grouped exercise summary sets; not an individual set.",
      "source": "GarminRecord.activity.data.summarizedExerciseSets[].sets",
      "nullable": true
    }
  ],
  "body_battery_events": [
    {
      "id": "bodyBatteryImpact",
      "type": "number",
      "unit": "points",
      "definition": "Provider Body Battery event bodyBatteryImpact.",
      "source": "GarminRecord.health.data.bodyBatteryActivityEventList[].bodyBatteryImpact",
      "nullable": true
    },
    {
      "id": "durationInMilliseconds",
      "type": "number",
      "unit": "ms",
      "definition": "Provider Body Battery event durationInMilliseconds.",
      "source": "GarminRecord.health.data.bodyBatteryActivityEventList[].durationInMilliseconds",
      "nullable": true
    },
    {
      "id": "eventStartTimeGmt",
      "type": "timestamp",
      "unit": "ISO-8601",
      "definition": "Provider Body Battery event eventStartTimeGmt.",
      "source": "GarminRecord.health.data.bodyBatteryActivityEventList[].eventStartTimeGmt",
      "nullable": true
    },
    {
      "id": "eventUpdateTimeGmt",
      "type": "timestamp",
      "unit": "ISO-8601",
      "definition": "Provider Body Battery event eventUpdateTimeGmt.",
      "source": "GarminRecord.health.data.bodyBatteryActivityEventList[].eventUpdateTimeGmt",
      "nullable": true
    }
  ],
  "heart_summary": [
    {
      "id": "endTimestampGMT",
      "type": "timestamp",
      "unit": "ISO-8601",
      "definition": "Provider-reported endTimestampGMT; no inferred value.",
      "source": "GarminRecord.heart.data.endTimestampGMT",
      "nullable": true
    },
    {
      "id": "startTimestampGMT",
      "type": "timestamp",
      "unit": "ISO-8601",
      "definition": "Provider-reported startTimestampGMT; no inferred value.",
      "source": "GarminRecord.heart.data.startTimestampGMT",
      "nullable": true
    }
  ]
};
// Append to existing fields; preserve default response ordering.
const sleepQualifierFields:Field[]=sleepQualifierComponents.map(component=>{
 const id="sleepScores."+component+".qualifierKey";
 return {id,type:"enum",unit:null,definition:"Provider qualitative assessment of sleep component "+component+"; exact observed code only, unknown or missing is null. No numeric score threshold is inferred.",source:"GarminRecord.sleep.data."+id,nullable:true,choices:sleepQualifierChoices};
});
const activityExtra=[...[
 field("startTimeLocal","string",null,"GarminRecord.data.startTimeLocal","Provider recorded local start, no inferred offset"),
 field("startTimeGMT","timestamp","ISO-8601","GarminRecord.occurredAt","Provider recorded UTC start"),
 field("provider_version","timestamp","ISO-8601","GarminRecord.providerVersion","Provider revision timestamp"),
 field("is_top_level","boolean",null,"GarminRecord.parentId","True when no parent workout",false)
],field("activity_id","string",null,"GarminRecord.sourceKey","Recorded activity identifier"),field("parent_id","string",null,"GarminRecord.parentId","Multisport parent identifier"),field("sport","string",null,"GarminRecord.groupKey","Activity discipline"),field("type_key","string",null,"GarminRecord.typeKey","Provider activity type"),field("occurred_at","timestamp","ISO-8601","GarminRecord.occurredAt","Recorded UTC start")];
const sampleExtra=[field("activity_id","string",null,"GarminRecord.sourceKey","Activity identifier when applicable"),field("ordinal","integer","count","GarminSample.ordinal","Original sample ordinal",false),field("sample_time","timestamp","ISO-8601","GarminSample.occurredAt","UTC sample timestamp")];
export const registry:Readonly<Record<Dataset,Definition>>=Object.freeze(Object.fromEntries(datasetNames.map(dataset=>{
 const provider=dataset!=="body_composition"&&dataset!=="competitions";
 const fields=dataset==="body_composition"?manualBody:dataset==="competitions"?manualRace:[date,observed,field("record_id","string",null,"GarminRecord.sourceKey (opaque digest)","Stable opaque record or FIT revision identifier",false),...(dataset==="activities"||dataset==="activity_details"?activityExtra:dataset.startsWith("fit_")||dataset.endsWith("_samples")||dataset==="sleep_naps"||dataset==="activity_splits"||dataset==="activity_split_summaries"||dataset==="activity_exercise_summaries"||dataset==="body_battery_events"?sampleExtra:[]),...(fitDefinitions[dataset]?.fields??providerFields[dataset]??[]),...(auditedProviderFields[dataset]??[]),...(dataset==="sleep"?sleepQualifierFields:[])];
 return [dataset,Object.freeze({dataset,scope:"v2:"+dataset+":read",provider,fields:Object.freeze(fields.map(f=>Object.freeze({...f,classification:provider||dataset==="body_composition"?"sensitive" as const:"athlete" as const})))})];
})) as Record<Dataset,Definition>);
export function isDataset(value:unknown):value is Dataset{return typeof value==="string"&&Object.hasOwn(registry,value);}
export const scopes=Object.freeze(datasetNames.map(d=>registry[d].scope));
export const limits={days:90,fields:32,filters:8,aggregations:6,group_by:2,page:100,scan:20000,response_bytes:65536} as const;
export function permitted(c:{mode:string;scopes:string[]},d:Dataset){return c.scopes.includes(registry[d].scope)&&(c.mode==="synthetic"||c.mode==="live"&&!registry[d].provider);}
export function describe(d:Dataset){const def=registry[d];return {...def,live_available:!def.provider,limits,fields:def.fields.map(f=>({...f,filter_ops:["eq","ne",...(["number","integer","date","timestamp"].includes(f.type)?["lt","lte","gt","gte"]:[])],aggregation_ops:["count",...(["number","integer"].includes(f.type)?["sum","avg","min","max"]:[])]}))};}
