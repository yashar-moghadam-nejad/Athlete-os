import {bodyDictionary} from "./body-projection.ts";
export const datasetNames = ["body_composition","competitions","activities","activity_details","daily_health","sleep","hrv","fitness","heart_summary","heart_samples","hrv_samples","sleep_naps","activity_splits","fit_samples","fit_laps","fit_sets","fit_zones","sport_catalog"] as const;
export type Dataset = typeof datasetNames[number];
export type Scalar = string | number | boolean | null;
export type Row = Record<string,Scalar>;
export type Field = {id:string;type:"number"|"integer"|"string"|"boolean"|"date"|"timestamp"|"enum";unit:string|null;definition:string;source:string;nullable:boolean;choices?:readonly string[]};
export type Definition = {dataset:Dataset;scope:string;provider:boolean;fields:readonly Field[]};
const field=(id:string,type:Field["type"],unit:string|null,source:string,definition:string,nullable=true):Field=>({id,type,unit,source,definition,nullable});
const date=field("date","date","YYYY-MM-DD","recorded local date","Recorded Gregorian calendar date; catalog uses observation UTC date",false);
const observed=field("observed_at","timestamp","ISO-8601","record observation","UTC observation or last update timestamp");
const manualBody:Field[]=[date,field("id","string",null,"BodyAnalysis.id","Measurement identifier",false),field("test_time","string",null,"BodyAnalysis.testTime","Recorded local measurement time"),field("device","string",null,"BodyAnalysis.device","Measurement device",false),observed,...bodyDictionary];
const manualRace:Field[]=[date,field("id","string",null,"Race.id","Race identifier",false),field("name","string",null,"Race.name","Event name",false),field("sport","string",null,"Race.raceType","Race discipline",false),field("distance_m","integer","m","Race.distanceM","Planned distance"),field("target_finish_s","integer","s","Race.targetFinishSeconds","Target finish duration"),field("actual_finish_s","integer","s","Race.actualFinishSeconds","Actual finish duration"),field("registration_status","string",null,"Race.registrationStatus","Registration status",false),field("status","string",null,"Race.raceStatus","Race lifecycle status",false),field("is_primary","boolean",null,"Race.isPrimary","Primary race",false),observed];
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
  "fit_samples": [
    {
      "id": "heartRate",
      "type": "number",
      "unit": "bpm",
      "definition": "Heart Rate",
      "source": "GarminSample.attributes.heartRate",
      "nullable": true
    },
    {
      "id": "speed",
      "type": "number",
      "unit": "m/s",
      "definition": "Speed",
      "source": "GarminSample.attributes.speed",
      "nullable": true
    },
    {
      "id": "enhancedSpeed",
      "type": "number",
      "unit": "m/s",
      "definition": "Enhanced Speed",
      "source": "GarminSample.attributes.enhancedSpeed",
      "nullable": true
    },
    {
      "id": "power",
      "type": "number",
      "unit": "W",
      "definition": "Power",
      "source": "GarminSample.attributes.power",
      "nullable": true
    },
    {
      "id": "cadence",
      "type": "number",
      "unit": "cycles/min",
      "definition": "Cadence",
      "source": "GarminSample.attributes.cadence",
      "nullable": true
    },
    {
      "id": "altitude",
      "type": "number",
      "unit": "m",
      "definition": "Altitude",
      "source": "GarminSample.attributes.altitude",
      "nullable": true
    },
    {
      "id": "enhancedAltitude",
      "type": "number",
      "unit": "m",
      "definition": "Enhanced Altitude",
      "source": "GarminSample.attributes.enhancedAltitude",
      "nullable": true
    },
    {
      "id": "temperature",
      "type": "number",
      "unit": "°C",
      "definition": "Temperature",
      "source": "GarminSample.attributes.temperature",
      "nullable": true
    },
    {
      "id": "depth",
      "type": "number",
      "unit": "m",
      "definition": "Depth",
      "source": "GarminSample.attributes.depth",
      "nullable": true
    },
    {
      "id": "verticalOscillation",
      "type": "number",
      "unit": "mm",
      "definition": "Vertical Oscillation",
      "source": "GarminSample.attributes.verticalOscillation",
      "nullable": true
    },
    {
      "id": "stanceTime",
      "type": "number",
      "unit": "ms",
      "definition": "Stance Time",
      "source": "GarminSample.attributes.stanceTime",
      "nullable": true
    }
  ],
  "fit_laps": [
    {
      "id": "totalTimerTime",
      "type": "number",
      "unit": "s",
      "definition": "totalTimerTime",
      "source": "GarminSample.attributes.totalTimerTime",
      "nullable": true
    },
    {
      "id": "totalDistance",
      "type": "number",
      "unit": "m",
      "definition": "totalDistance",
      "source": "GarminSample.attributes.totalDistance",
      "nullable": true
    },
    {
      "id": "avgHeartRate",
      "type": "number",
      "unit": "bpm",
      "definition": "avgHeartRate",
      "source": "GarminSample.attributes.avgHeartRate",
      "nullable": true
    },
    {
      "id": "totalStrokes",
      "type": "number",
      "unit": "count",
      "definition": "totalStrokes",
      "source": "GarminSample.attributes.totalStrokes",
      "nullable": true
    },
    {
      "id": "swimStroke",
      "type": "string",
      "unit": null,
      "definition": "swimStroke",
      "source": "GarminSample.attributes.swimStroke",
      "nullable": true
    },
    {
      "id": "sport",
      "type": "string",
      "unit": null,
      "definition": "sport",
      "source": "GarminSample.attributes.sport",
      "nullable": true
    }
  ],
  "fit_sets": [
    {
      "id": "setType",
      "type": "string",
      "unit": null,
      "definition": "setType",
      "source": "GarminSample.attributes.setType",
      "nullable": true
    },
    {
      "id": "category",
      "type": "string",
      "unit": null,
      "definition": "category",
      "source": "GarminSample.attributes.category",
      "nullable": true
    },
    {
      "id": "categorySubtype",
      "type": "string",
      "unit": null,
      "definition": "categorySubtype",
      "source": "GarminSample.attributes.categorySubtype",
      "nullable": true
    },
    {
      "id": "repetitions",
      "type": "number",
      "unit": "count",
      "definition": "repetitions",
      "source": "GarminSample.attributes.repetitions",
      "nullable": true
    },
    {
      "id": "weight",
      "type": "number",
      "unit": "kg",
      "definition": "weight",
      "source": "GarminSample.attributes.weight",
      "nullable": true
    },
    {
      "id": "duration",
      "type": "number",
      "unit": "s",
      "definition": "duration",
      "source": "GarminSample.attributes.duration",
      "nullable": true
    }
  ],
  "fit_zones": [
 field("zone_index","integer","count","GarminSample.attributes zone array index","Zero-based zone position",false),
 field("timeInHrZone","number","s","GarminSample.attributes.timeInHrZone","Time in heart-rate zone at zone_index"),
 field("hrZoneHighBoundary","number","bpm","GarminSample.attributes.hrZoneHighBoundary","Heart-rate upper boundary at zone_index"),
 field("timeInPowerZone","number","s","GarminSample.attributes.timeInPowerZone","Time in power zone at zone_index"),
 field("powerZoneHighBoundary","number","W","GarminSample.attributes.powerZoneHighBoundary","Power upper boundary at zone_index")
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
const activityExtra=[...[
 field("startTimeLocal","string",null,"GarminRecord.data.startTimeLocal","Provider recorded local start, no inferred offset"),
 field("startTimeGMT","timestamp","ISO-8601","GarminRecord.occurredAt","Provider recorded UTC start"),
 field("provider_version","timestamp","ISO-8601","GarminRecord.providerVersion","Provider revision timestamp"),
 field("is_top_level","boolean",null,"GarminRecord.parentId","True when no parent workout",false)
],field("activity_id","string",null,"GarminRecord.sourceKey","Recorded activity identifier"),field("parent_id","string",null,"GarminRecord.parentId","Multisport parent identifier"),field("sport","string",null,"GarminRecord.groupKey","Activity discipline"),field("type_key","string",null,"GarminRecord.typeKey","Provider activity type"),field("occurred_at","timestamp","ISO-8601","GarminRecord.occurredAt","Recorded UTC start")];
const sampleExtra=[field("activity_id","string",null,"GarminRecord.sourceKey","Activity identifier when applicable"),field("ordinal","integer","count","GarminSample.ordinal","Original sample ordinal",false),field("sample_time","timestamp","ISO-8601","GarminSample.occurredAt","UTC sample timestamp")];
export const registry:Readonly<Record<Dataset,Definition>>=Object.freeze(Object.fromEntries(datasetNames.map(dataset=>{
 const provider=dataset!=="body_composition"&&dataset!=="competitions";
 const fields=dataset==="body_composition"?manualBody:dataset==="competitions"?manualRace:[date,observed,field("record_id","string",null,"GarminRecord.sourceKey (opaque digest)","Stable opaque record or FIT revision identifier",false),...(dataset==="activities"||dataset==="activity_details"?activityExtra:dataset.startsWith("fit_")||dataset.endsWith("_samples")||dataset==="sleep_naps"||dataset==="activity_splits"?sampleExtra:[]),...providerFields[dataset]];
 return [dataset,Object.freeze({dataset,scope:"v2:"+dataset+":read",provider,fields:Object.freeze(fields.map(f=>Object.freeze(f)))})];
})) as Record<Dataset,Definition>);
export function isDataset(value:unknown):value is Dataset{return typeof value==="string"&&Object.hasOwn(registry,value);}
export const scopes=Object.freeze(datasetNames.map(d=>registry[d].scope));
export const limits={days:90,fields:32,filters:8,aggregations:6,group_by:2,page:100,scan:20000,response_bytes:65536} as const;
export function permitted(c:{mode:string;scopes:string[]},d:Dataset){return c.scopes.includes(registry[d].scope)&&(c.mode==="synthetic"||c.mode==="live"&&!registry[d].provider);}
export function describe(d:Dataset){const def=registry[d];return {...def,live_available:!def.provider,limits,fields:def.fields.map(f=>({...f,filter_ops:["eq","ne",...(["number","integer","date","timestamp"].includes(f.type)?["lt","lte","gt","gte"]:[])],aggregation_ops:["count",...(["number","integer"].includes(f.type)?["sum","avg","min","max"]:[])]}))};}
