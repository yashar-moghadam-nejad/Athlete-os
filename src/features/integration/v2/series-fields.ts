import {Profile} from "@garmin/fitsdk";
import {field, type Decision, type Field} from "./fields.ts";
import type {Dataset} from "./scopes.ts";

const summary = `sport subSport totalElapsedTime totalTimerTime totalMovingTime totalDistance totalCalories totalFatCalories
 avgSpeed maxSpeed enhancedAvgSpeed enhancedMaxSpeed avgHeartRate minHeartRate maxHeartRate avgCadence minCadence maxCadence
 avgPower maxPower normalizedPower totalTrainingEffect totalAnaerobicTrainingEffect trainingStressScore intensityFactor
 avgVerticalOscillation avgVerticalRatio avgStanceTime avgStanceTimeBalance avgStanceTimePercent avgStepLength
 avgTemperature minTemperature maxTemperature swimStroke totalCycles avgStrokeCount avgStrokeDistance numLengths
 numActiveLengths poolLength poolLengthUnit avgSwolf avgStrokesPerLength totalAscent totalDescent
 firstLapIndex numLaps firstLengthIndex repetitionNum wktStepIndex numSplits splitType sportIndex
 enhancedAvgRespirationRate enhancedMaxRespirationRate enhancedMinRespirationRate avgSpo2 sdrrHrv rmssdHrv
 timeInHrZone timeInSpeedZone timeInCadenceZone timeInPowerZone avgStress avgDepth maxDepth
 avgFractionalCadence maxFractionalCadence avgLeftTorqueEffectiveness avgRightTorqueEffectiveness
 avgLeftPedalSmoothness avgRightPedalSmoothness avgCombinedPedalSmoothness timeStanding standCount
 avgGradeAdjustedSpeed activeTime workoutFeel workoutRpe metabolicCalories numClimbsAttempted numClimbsCompleted`;
const fitFields: Record<string,string> = {
  recordMesgs: `heartRate cadence speed enhancedSpeed power resistance cycles totalCycles accumulatedPower calories
    verticalOscillation stanceTimePercent stanceTime fractionalCadence strokeType zone ballSpeed
    leftTorqueEffectiveness rightTorqueEffectiveness leftPedalSmoothness rightPedalSmoothness
    combinedPedalSmoothness verticalRatio stanceTimeBalance stepLength cycleLength16
    enhancedRespirationRate temperature motorPower po2 coreTemperature`,
  sessionMesgs: summary,
  lapMesgs: summary,
  splitMesgs: summary,
  splitSummaryMesgs: summary,
  timeInZoneMesgs: `referenceMesg referenceIndex timeInHrZone timeInSpeedZone timeInCadenceZone timeInPowerZone
    hrZoneHighBoundary speedZoneHighBoundary cadenceZoneHighBondary powerZoneHighBoundary hrCalcType
    maxHeartRate restingHeartRate thresholdHeartRate pwrCalcType functionalThresholdPower`,
  lengthMesgs: `totalElapsedTime totalTimerTime totalStrokes avgSpeed swimStroke avgSwimmingCadence
    totalCalories lengthType strokeCount zoneCount enhancedAvgRespirationRate enhancedMaxRespirationRate`,
  setMesgs: "duration repetitions weight setType weightDisplayUnit wktStepIndex",
  eventMesgs: "event eventType eventGroup frontGearNum frontGear rearGearNum rearGear activityType",
  workoutMesgs: "sport subSport numValidSteps poolLength poolLengthUnit",
  workoutStepMesgs: "durationType targetType intensity equipment exerciseCategory exerciseName exerciseWeight weightDisplayUnit secondaryTargetType",
  sportMesgs: "sport subSport",
  zonesTargetMesgs: "maxHeartRate thresholdHeartRate functionalThresholdPower hrCalcType pwrCalcType",
  trainingSettingsMesgs: "targetDistance targetSpeed targetTime preciseTargetSpeed",
};

const unitOverride: Record<string,string> = {
  maxHeartRate:"bpm",minHeartRate:"bpm",restingHeartRate:"bpm",thresholdHeartRate:"bpm",
  functionalThresholdPower:"W",hrZoneHighBoundary:"bpm",speedZoneHighBoundary:"m/s",
  cadenceZoneHighBondary:"rpm",powerZoneHighBoundary:"W",repetitions:"count",
};
const title = (name:string) => name.replace(/([a-z0-9])([A-Z])/g,"$1 $2");
type ProfileField = {
  name:string; type:string; baseType?:string; units?:string|readonly string[]; array?:boolean;
  subFields?:readonly ProfileField[];
};
type Message = { messagesKey:string; fields:Record<string,ProfileField> };
const messages = Object.values(Profile.messages) as Message[];
const profileTypes = Profile.types as Record<string,Record<string,string>>;
const allowlists = new Map(Object.entries(fitFields).map(([name,value])=>[name,new Set(value.trim().split(/\s+/))]));

function fitField(series:string, spec:ProfileField):Field {
  const values = profileTypes[spec.type] && spec.type!=="messageIndex"
    ? Object.values(profileTypes[spec.type]) : undefined;
  const unit = Array.isArray(spec.units) ? [...new Set(spec.units)].join("|") : spec.units;
  return field(spec.name, spec.array ? "number_array" : values ? "code" : "number",
    "FIT "+title(series.replace(/Mesgs$/,""))+" — "+title(spec.name)+". Profile-scaled decoder value.",
    unitOverride[spec.name] ?? (typeof unit==="string" && unit.length ? unit : null),
    spec.name,"fit_attribute",{values});
}

export const fitSeries = Object.fromEntries(messages.flatMap(message => {
  const allow = allowlists.get(message.messagesKey);
  if(!allow) return [];
  const fields=Object.values(message.fields).filter(spec=>allow.has(spec.name)).map(spec=>fitField(message.messagesKey,spec));
  if(message.messagesKey==="recordMesgs") fields.push(field("elapsed_ms","number",
    "Milliseconds after the earliest recorded instant in the same record series.","ms","elapsed_ms","sample"));
  return [[message.messagesKey,fields]];
})) as Readonly<Record<string, readonly Field[]>>;

export const quarantinedFitGroups = [22,79,113,140,141,233,288,325,326,327,394,428,499,517,534,545] as const;
const privateSeries = /^(?:gpsMetadata|course|coursePoint|segmentPoint|segmentId|segmentLeaderboardEntry|location|deviceInfo|deviceSettings|userProfile|developerDataId|fileId|fileCreator|fieldDescription|weatherConditions|weatherAlert|cameraEvent|connectivity|memoGlob|video|timeSync)/;
const privatePath = /position|latitude|longitude|gps|heading|serial|name|uuid|guid|localId|globalId|utcOffset|gearId|startElevation|altitude|timeFromCourse|altitude|deviceIndex|timestamp|startTime|endTime|compressedSpeedDistance/i;

function fitDecision(series:string,spec:ProfileField):Decision {
  const path = series+".[]."+spec.name;
  if (allowlists.get(series)?.has(spec.name)) return {path,classification:"exposed",reason:"Reviewed standard FIT field."};
  if (privateSeries.test(series) || privatePath.test(spec.name))
    return {path,classification:"private",reason:"Potential location, absolute trace, free text, identity or device metadata."};
  return {path,classification:"unverified",reason:"No verified analytical projection or encoding review."};
}

export const fitInventory = (): Decision[] => [
  ...messages.flatMap(message => [
    {path:message.messagesKey+".[]",classification:fitSeries[message.messagesKey] ? "internal" as const :
      privateSeries.test(message.messagesKey) ? "private" as const : "unverified" as const,reason:"FIT message container."},
    ...Object.values(message.fields).flatMap(spec => [
      fitDecision(message.messagesKey,spec),
      ...(spec.subFields ?? []).map(sub => fitDecision(message.messagesKey,sub)),
    ]),
  ]),
  ...quarantinedFitGroups.map(group=>({path:group+".[]",classification:"unverified" as const,
    reason:"Numeric group absent from the pinned SDK profile; the complete subtree stays private."})),
  {path:"developerFields",classification:"private",reason:"Untrusted developer fields, developer identifiers and arbitrary content."},
];

export const seriesFields: Partial<Record<Dataset,Readonly<Record<string,readonly Field[]>>>> = {
  fit: fitSeries,
  heart: { heartRate:[
    field("timestamp","number","UTC epoch milliseconds of the measured heart-rate sample.","ms","occurredAt","sample"),
    field("bpm","number","Measured heart rate resolved using the source descriptor.","bpm","value","sample"),
  ]},
  hrv:{hrv:[
    field("timestamp","number","UTC epoch milliseconds of the HRV reading.","ms","occurredAt","sample"),
    field("hrv_ms","number","Recorded HRV reading.","ms","value","sample"),
  ]},
  detail:{split:[
    field("duration","number","Recorded split duration.","s","value","sample"),
    field("distance","number","Recorded split distance.","m","distance","fit_attribute"),
  ]},
  sleep_context:{nap:[
    field("duration","number","Recorded nap duration without requiring a night session.","s","value","sample"),
    field("source_code","integer","Nap source: 0 automatic, 1 manual device, 2 manual Garmin Connect.",null,"napSource","fit_attribute"),
  ]},
};
