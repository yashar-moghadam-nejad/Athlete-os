// Explicit reviewed field allowlist from the pinned FIT SDK profile. Do not generate from arbitrary stored payloads.
import type {Field} from "./registry.ts";
export const fitDatasetNames=["fit_zone_summary","fit_zones","fit_activity","fit_sessions","fit_sessions_arrays","fit_laps","fit_laps_arrays","fit_lengths","fit_lengths_arrays","fit_samples","fit_samples_arrays","fit_events","fit_sets","fit_sets_arrays","fit_jumps","fit_splits","fit_splits_arrays","fit_split_summaries","fit_split_summari_arrays","fit_climbs","fit_totals","fit_weight","fit_blood_pressure","fit_monitoring","fit_monitoring_arrays","fit_monitoring_hr","fit_spo2","fit_hr","fit_hr_arrays","fit_stress","fit_max_met","fit_body_battery","fit_body_battery_arrays","fit_steps","fit_steps_arrays","fit_hsa_spo2","fit_hsa_spo2_arrays","fit_hsa_stress","fit_hsa_stress_arrays","fit_hsa_respiration","fit_hsa_respirati_arrays","fit_hsa_heart","fit_hsa_heart_arrays","fit_wrist_temperature","fit_wrist_tempera_arrays","fit_sleep_level","fit_dive_summary","fit_hrv_arrays","fit_beat_intervals","fit_beat_interval_arrays","fit_hrv_status","fit_hrv_values","fit_respiration","fit_sleep_assessment","fit_sleep_disruption","fit_sleep_severity","fit_nap_events","fit_skin_temp","fit_zone_targets","fit_sport","fit_hr_zones","fit_speed_zones","fit_cadence_zones","fit_power_zones","fit_met_zones","fit_training_targets","fit_dive_gas","fit_goals","fit_weather","fit_weather_alerts","fit_gyro","fit_gyro_arrays","fit_acceleration","fit_acceleration_arrays","fit_magnetic","fit_magnetic_arrays","fit_barometer","fit_barometer_arrays","fit_segment_laps","fit_segment_laps_arrays","fit_workouts","fit_workout_sessions","fit_workout_steps","fit_exercise_codes","fit_schedule","fit_monitoring_info","fit_monitoring_in_arrays","fit_hsa_events","fit_hsa_acceleration","fit_hsa_accelerat_arrays","fit_hsa_gyro","fit_hsa_gyro_arrays","fit_accel_features","fit_raw_bbi","fit_raw_bbi_arrays","fit_shot_summary","fit_shot_samples","fit_tank_updates","fit_tank_summary"] as const;
export const fitDefinitions:Readonly<Record<string,{series:string;indexed:boolean;fields:Field[]}>>=Object.freeze({
  "fit_zone_summary": {
    "series": "timeInZoneMesgs",
    "indexed": false,
    "fields": [
      {
        "id": "timestamp",
        "type": "timestamp",
        "unit": "ISO-8601",
        "definition": "FIT 21.223.0 timeInZoneMesgs.timestamp",
        "source": "GarminSample.attributes.timestamp",
        "nullable": true
      },
      {
        "id": "maxHeartRate",
        "type": "number",
        "unit": null,
        "definition": "FIT 21.223.0 timeInZoneMesgs.maxHeartRate",
        "source": "GarminSample.attributes.maxHeartRate",
        "nullable": true
      },
      {
        "id": "restingHeartRate",
        "type": "number",
        "unit": null,
        "definition": "FIT 21.223.0 timeInZoneMesgs.restingHeartRate",
        "source": "GarminSample.attributes.restingHeartRate",
        "nullable": true
      },
      {
        "id": "thresholdHeartRate",
        "type": "number",
        "unit": null,
        "definition": "FIT 21.223.0 timeInZoneMesgs.thresholdHeartRate",
        "source": "GarminSample.attributes.thresholdHeartRate",
        "nullable": true
      },
      {
        "id": "functionalThresholdPower",
        "type": "number",
        "unit": null,
        "definition": "FIT 21.223.0 timeInZoneMesgs.functionalThresholdPower",
        "source": "GarminSample.attributes.functionalThresholdPower",
        "nullable": true
      },
      {
        "id": "hrCalcType",
        "type": "string",
        "unit": null,
        "definition": "FIT 21.223.0 timeInZoneMesgs.hrCalcType; SDK provider code or decoded label",
        "source": "GarminSample.attributes.hrCalcType",
        "nullable": true
      },
      {
        "id": "pwrCalcType",
        "type": "string",
        "unit": null,
        "definition": "FIT 21.223.0 timeInZoneMesgs.pwrCalcType; SDK provider code or decoded label",
        "source": "GarminSample.attributes.pwrCalcType",
        "nullable": true
      }
    ]
  },
  "fit_zones": {
    "series": "timeInZoneMesgs",
    "indexed": true,
    "fields": [
      {
        "id": "zone_index",
        "type": "integer",
        "unit": "count",
        "definition": "Zero-based index within each original array; no alignment between unrelated arrays is inferred.",
        "source": "GarminSample.attributes array index",
        "nullable": false
      },
      {
        "id": "timeInHrZone",
        "type": "number",
        "unit": "s",
        "definition": "FIT 21.223.0 timeInZoneMesgs.timeInHrZone at the original array index",
        "source": "GarminSample.attributes.timeInHrZone",
        "nullable": true
      },
      {
        "id": "timeInSpeedZone",
        "type": "number",
        "unit": "s",
        "definition": "FIT 21.223.0 timeInZoneMesgs.timeInSpeedZone at the original array index",
        "source": "GarminSample.attributes.timeInSpeedZone",
        "nullable": true
      },
      {
        "id": "timeInCadenceZone",
        "type": "number",
        "unit": "s",
        "definition": "FIT 21.223.0 timeInZoneMesgs.timeInCadenceZone at the original array index",
        "source": "GarminSample.attributes.timeInCadenceZone",
        "nullable": true
      },
      {
        "id": "timeInPowerZone",
        "type": "number",
        "unit": "s",
        "definition": "FIT 21.223.0 timeInZoneMesgs.timeInPowerZone at the original array index",
        "source": "GarminSample.attributes.timeInPowerZone",
        "nullable": true
      },
      {
        "id": "hrZoneHighBoundary",
        "type": "number",
        "unit": "bpm",
        "definition": "FIT 21.223.0 timeInZoneMesgs.hrZoneHighBoundary at the original array index",
        "source": "GarminSample.attributes.hrZoneHighBoundary",
        "nullable": true
      },
      {
        "id": "speedZoneHighBoundary",
        "type": "number",
        "unit": "m/s",
        "definition": "FIT 21.223.0 timeInZoneMesgs.speedZoneHighBoundary at the original array index",
        "source": "GarminSample.attributes.speedZoneHighBoundary",
        "nullable": true
      },
      {
        "id": "cadenceZoneHighBondary",
        "type": "number",
        "unit": "rpm",
        "definition": "FIT 21.223.0 timeInZoneMesgs.cadenceZoneHighBondary at the original array index",
        "source": "GarminSample.attributes.cadenceZoneHighBondary",
        "nullable": true
      },
      {
        "id": "powerZoneHighBoundary",
        "type": "number",
        "unit": "W",
        "definition": "FIT 21.223.0 timeInZoneMesgs.powerZoneHighBoundary at the original array index",
        "source": "GarminSample.attributes.powerZoneHighBoundary",
        "nullable": true
      }
    ]
  },
  "fit_activity": {
    "series": "activityMesgs",
    "indexed": false,
    "fields": [
      {
        "id": "timestamp",
        "type": "timestamp",
        "unit": "ISO-8601",
        "definition": "FIT 21.223.0 activityMesgs.timestamp",
        "source": "GarminSample.attributes.timestamp",
        "nullable": true
      },
      {
        "id": "totalTimerTime",
        "type": "number",
        "unit": "s",
        "definition": "FIT 21.223.0 activityMesgs.totalTimerTime",
        "source": "GarminSample.attributes.totalTimerTime",
        "nullable": true
      },
      {
        "id": "numSessions",
        "type": "number",
        "unit": null,
        "definition": "FIT 21.223.0 activityMesgs.numSessions",
        "source": "GarminSample.attributes.numSessions",
        "nullable": true
      },
      {
        "id": "type",
        "type": "string",
        "unit": null,
        "definition": "FIT 21.223.0 activityMesgs.type; provider code, not an inferred label",
        "source": "GarminSample.attributes.type",
        "nullable": true
      },
      {
        "id": "event",
        "type": "string",
        "unit": null,
        "definition": "FIT 21.223.0 activityMesgs.event; provider code, not an inferred label",
        "source": "GarminSample.attributes.event",
        "nullable": true
      },
      {
        "id": "eventType",
        "type": "string",
        "unit": null,
        "definition": "FIT 21.223.0 activityMesgs.eventType; provider code, not an inferred label",
        "source": "GarminSample.attributes.eventType",
        "nullable": true
      }
    ]
  },
  "fit_sessions": {
    "series": "sessionMesgs",
    "indexed": false,
    "fields": [
      {
        "id": "timestamp",
        "type": "timestamp",
        "unit": "ISO-8601",
        "definition": "FIT 21.223.0 sessionMesgs.timestamp",
        "source": "GarminSample.attributes.timestamp",
        "nullable": true
      },
      {
        "id": "event",
        "type": "string",
        "unit": null,
        "definition": "FIT 21.223.0 sessionMesgs.event; provider code, not an inferred label",
        "source": "GarminSample.attributes.event",
        "nullable": true
      },
      {
        "id": "eventType",
        "type": "string",
        "unit": null,
        "definition": "FIT 21.223.0 sessionMesgs.eventType; provider code, not an inferred label",
        "source": "GarminSample.attributes.eventType",
        "nullable": true
      },
      {
        "id": "startTime",
        "type": "timestamp",
        "unit": "ISO-8601",
        "definition": "FIT 21.223.0 sessionMesgs.startTime",
        "source": "GarminSample.attributes.startTime",
        "nullable": true
      },
      {
        "id": "sport",
        "type": "string",
        "unit": null,
        "definition": "FIT 21.223.0 sessionMesgs.sport; provider code, not an inferred label",
        "source": "GarminSample.attributes.sport",
        "nullable": true
      },
      {
        "id": "subSport",
        "type": "string",
        "unit": null,
        "definition": "FIT 21.223.0 sessionMesgs.subSport; provider code, not an inferred label",
        "source": "GarminSample.attributes.subSport",
        "nullable": true
      },
      {
        "id": "totalElapsedTime",
        "type": "number",
        "unit": "s",
        "definition": "FIT 21.223.0 sessionMesgs.totalElapsedTime",
        "source": "GarminSample.attributes.totalElapsedTime",
        "nullable": true
      },
      {
        "id": "totalTimerTime",
        "type": "number",
        "unit": "s",
        "definition": "FIT 21.223.0 sessionMesgs.totalTimerTime",
        "source": "GarminSample.attributes.totalTimerTime",
        "nullable": true
      },
      {
        "id": "totalDistance",
        "type": "number",
        "unit": "m",
        "definition": "FIT 21.223.0 sessionMesgs.totalDistance",
        "source": "GarminSample.attributes.totalDistance",
        "nullable": true
      },
      {
        "id": "totalCycles",
        "type": "number",
        "unit": "cycles",
        "definition": "FIT 21.223.0 sessionMesgs.totalCycles",
        "source": "GarminSample.attributes.totalCycles",
        "nullable": true
      },
      {
        "id": "totalReps",
        "type": "number",
        "unit": "reps",
        "definition": "FIT 21.223.0 sessionMesgs.totalReps (expanded subfield of totalCycles)",
        "source": "GarminSample.attributes.totalReps",
        "nullable": true
      },
      {
        "id": "totalStrides",
        "type": "number",
        "unit": "strides",
        "definition": "FIT 21.223.0 sessionMesgs.totalStrides (expanded subfield of totalCycles)",
        "source": "GarminSample.attributes.totalStrides",
        "nullable": true
      },
      {
        "id": "totalStrokes",
        "type": "number",
        "unit": "strokes",
        "definition": "FIT 21.223.0 sessionMesgs.totalStrokes (expanded subfield of totalCycles)",
        "source": "GarminSample.attributes.totalStrokes",
        "nullable": true
      },
      {
        "id": "totalPushes",
        "type": "number",
        "unit": "pushes",
        "definition": "FIT 21.223.0 sessionMesgs.totalPushes (expanded subfield of totalCycles)",
        "source": "GarminSample.attributes.totalPushes",
        "nullable": true
      },
      {
        "id": "totalCalories",
        "type": "number",
        "unit": "kcal",
        "definition": "FIT 21.223.0 sessionMesgs.totalCalories",
        "source": "GarminSample.attributes.totalCalories",
        "nullable": true
      },
      {
        "id": "totalFatCalories",
        "type": "number",
        "unit": "kcal",
        "definition": "FIT 21.223.0 sessionMesgs.totalFatCalories",
        "source": "GarminSample.attributes.totalFatCalories",
        "nullable": true
      },
      {
        "id": "avgSpeed",
        "type": "number",
        "unit": "m/s",
        "definition": "FIT 21.223.0 sessionMesgs.avgSpeed",
        "source": "GarminSample.attributes.avgSpeed",
        "nullable": true
      },
      {
        "id": "maxSpeed",
        "type": "number",
        "unit": "m/s",
        "definition": "FIT 21.223.0 sessionMesgs.maxSpeed",
        "source": "GarminSample.attributes.maxSpeed",
        "nullable": true
      },
      {
        "id": "avgHeartRate",
        "type": "number",
        "unit": "bpm",
        "definition": "FIT 21.223.0 sessionMesgs.avgHeartRate",
        "source": "GarminSample.attributes.avgHeartRate",
        "nullable": true
      },
      {
        "id": "maxHeartRate",
        "type": "number",
        "unit": "bpm",
        "definition": "FIT 21.223.0 sessionMesgs.maxHeartRate",
        "source": "GarminSample.attributes.maxHeartRate",
        "nullable": true
      },
      {
        "id": "avgCadence",
        "type": "number",
        "unit": "rpm",
        "definition": "FIT 21.223.0 sessionMesgs.avgCadence",
        "source": "GarminSample.attributes.avgCadence",
        "nullable": true
      },
      {
        "id": "avgRunningCadence",
        "type": "number",
        "unit": "strides/min",
        "definition": "FIT 21.223.0 sessionMesgs.avgRunningCadence (expanded subfield of avgCadence)",
        "source": "GarminSample.attributes.avgRunningCadence",
        "nullable": true
      },
      {
        "id": "avgSwimmingCadence",
        "type": "number",
        "unit": "strokes/min",
        "definition": "FIT 21.223.0 sessionMesgs.avgSwimmingCadence (expanded subfield of avgCadence)",
        "source": "GarminSample.attributes.avgSwimmingCadence",
        "nullable": true
      },
      {
        "id": "avgPaddlesportCadence",
        "type": "number",
        "unit": "strokes/min",
        "definition": "FIT 21.223.0 sessionMesgs.avgPaddlesportCadence (expanded subfield of avgCadence)",
        "source": "GarminSample.attributes.avgPaddlesportCadence",
        "nullable": true
      },
      {
        "id": "avgPushCadence",
        "type": "number",
        "unit": "pushes/min",
        "definition": "FIT 21.223.0 sessionMesgs.avgPushCadence (expanded subfield of avgCadence)",
        "source": "GarminSample.attributes.avgPushCadence",
        "nullable": true
      },
      {
        "id": "maxCadence",
        "type": "number",
        "unit": "rpm",
        "definition": "FIT 21.223.0 sessionMesgs.maxCadence",
        "source": "GarminSample.attributes.maxCadence",
        "nullable": true
      },
      {
        "id": "maxRunningCadence",
        "type": "number",
        "unit": "strides/min",
        "definition": "FIT 21.223.0 sessionMesgs.maxRunningCadence (expanded subfield of maxCadence)",
        "source": "GarminSample.attributes.maxRunningCadence",
        "nullable": true
      },
      {
        "id": "maxSwimmingCadence",
        "type": "number",
        "unit": "strokes/min",
        "definition": "FIT 21.223.0 sessionMesgs.maxSwimmingCadence (expanded subfield of maxCadence)",
        "source": "GarminSample.attributes.maxSwimmingCadence",
        "nullable": true
      },
      {
        "id": "maxPaddlesportCadence",
        "type": "number",
        "unit": "strokes/min",
        "definition": "FIT 21.223.0 sessionMesgs.maxPaddlesportCadence (expanded subfield of maxCadence)",
        "source": "GarminSample.attributes.maxPaddlesportCadence",
        "nullable": true
      },
      {
        "id": "maxPushCadence",
        "type": "number",
        "unit": "pushes/min",
        "definition": "FIT 21.223.0 sessionMesgs.maxPushCadence (expanded subfield of maxCadence)",
        "source": "GarminSample.attributes.maxPushCadence",
        "nullable": true
      },
      {
        "id": "avgPower",
        "type": "number",
        "unit": "W",
        "definition": "FIT 21.223.0 sessionMesgs.avgPower",
        "source": "GarminSample.attributes.avgPower",
        "nullable": true
      },
      {
        "id": "maxPower",
        "type": "number",
        "unit": "W",
        "definition": "FIT 21.223.0 sessionMesgs.maxPower",
        "source": "GarminSample.attributes.maxPower",
        "nullable": true
      },
      {
        "id": "totalAscent",
        "type": "number",
        "unit": "m",
        "definition": "FIT 21.223.0 sessionMesgs.totalAscent",
        "source": "GarminSample.attributes.totalAscent",
        "nullable": true
      },
      {
        "id": "totalDescent",
        "type": "number",
        "unit": "m",
        "definition": "FIT 21.223.0 sessionMesgs.totalDescent",
        "source": "GarminSample.attributes.totalDescent",
        "nullable": true
      },
      {
        "id": "totalTrainingEffect",
        "type": "number",
        "unit": null,
        "definition": "FIT 21.223.0 sessionMesgs.totalTrainingEffect",
        "source": "GarminSample.attributes.totalTrainingEffect",
        "nullable": true
      },
      {
        "id": "firstLapIndex",
        "type": "number",
        "unit": null,
        "definition": "FIT 21.223.0 sessionMesgs.firstLapIndex",
        "source": "GarminSample.attributes.firstLapIndex",
        "nullable": true
      },
      {
        "id": "numLaps",
        "type": "number",
        "unit": null,
        "definition": "FIT 21.223.0 sessionMesgs.numLaps",
        "source": "GarminSample.attributes.numLaps",
        "nullable": true
      },
      {
        "id": "trigger",
        "type": "string",
        "unit": null,
        "definition": "FIT 21.223.0 sessionMesgs.trigger; provider code, not an inferred label",
        "source": "GarminSample.attributes.trigger",
        "nullable": true
      },
      {
        "id": "numLengths",
        "type": "number",
        "unit": "lengths",
        "definition": "FIT 21.223.0 sessionMesgs.numLengths",
        "source": "GarminSample.attributes.numLengths",
        "nullable": true
      },
      {
        "id": "normalizedPower",
        "type": "number",
        "unit": "W",
        "definition": "FIT 21.223.0 sessionMesgs.normalizedPower",
        "source": "GarminSample.attributes.normalizedPower",
        "nullable": true
      },
      {
        "id": "trainingStressScore",
        "type": "number",
        "unit": "tss",
        "definition": "FIT 21.223.0 sessionMesgs.trainingStressScore",
        "source": "GarminSample.attributes.trainingStressScore",
        "nullable": true
      },
      {
        "id": "intensityFactor",
        "type": "number",
        "unit": "if",
        "definition": "FIT 21.223.0 sessionMesgs.intensityFactor",
        "source": "GarminSample.attributes.intensityFactor",
        "nullable": true
      },
      {
        "id": "avgStrokeCount",
        "type": "number",
        "unit": "strokes/lap",
        "definition": "FIT 21.223.0 sessionMesgs.avgStrokeCount",
        "source": "GarminSample.attributes.avgStrokeCount",
        "nullable": true
      },
      {
        "id": "avgStrokeDistance",
        "type": "number",
        "unit": "m",
        "definition": "FIT 21.223.0 sessionMesgs.avgStrokeDistance",
        "source": "GarminSample.attributes.avgStrokeDistance",
        "nullable": true
      },
      {
        "id": "swimStroke",
        "type": "string",
        "unit": "swim_stroke",
        "definition": "FIT 21.223.0 sessionMesgs.swimStroke; provider code, not an inferred label",
        "source": "GarminSample.attributes.swimStroke",
        "nullable": true
      },
      {
        "id": "poolLength",
        "type": "number",
        "unit": "m",
        "definition": "FIT 21.223.0 sessionMesgs.poolLength",
        "source": "GarminSample.attributes.poolLength",
        "nullable": true
      },
      {
        "id": "thresholdPower",
        "type": "number",
        "unit": "W",
        "definition": "FIT 21.223.0 sessionMesgs.thresholdPower",
        "source": "GarminSample.attributes.thresholdPower",
        "nullable": true
      },
      {
        "id": "numActiveLengths",
        "type": "number",
        "unit": "lengths",
        "definition": "FIT 21.223.0 sessionMesgs.numActiveLengths",
        "source": "GarminSample.attributes.numActiveLengths",
        "nullable": true
      },
      {
        "id": "totalWork",
        "type": "number",
        "unit": "J",
        "definition": "FIT 21.223.0 sessionMesgs.totalWork",
        "source": "GarminSample.attributes.totalWork",
        "nullable": true
      },
      {
        "id": "avgAltitude",
        "type": "number",
        "unit": "m",
        "definition": "FIT 21.223.0 sessionMesgs.avgAltitude",
        "source": "GarminSample.attributes.avgAltitude",
        "nullable": true
      },
      {
        "id": "maxAltitude",
        "type": "number",
        "unit": "m",
        "definition": "FIT 21.223.0 sessionMesgs.maxAltitude",
        "source": "GarminSample.attributes.maxAltitude",
        "nullable": true
      },
      {
        "id": "avgGrade",
        "type": "number",
        "unit": "%",
        "definition": "FIT 21.223.0 sessionMesgs.avgGrade",
        "source": "GarminSample.attributes.avgGrade",
        "nullable": true
      },
      {
        "id": "avgPosGrade",
        "type": "number",
        "unit": "%",
        "definition": "FIT 21.223.0 sessionMesgs.avgPosGrade",
        "source": "GarminSample.attributes.avgPosGrade",
        "nullable": true
      },
      {
        "id": "avgNegGrade",
        "type": "number",
        "unit": "%",
        "definition": "FIT 21.223.0 sessionMesgs.avgNegGrade",
        "source": "GarminSample.attributes.avgNegGrade",
        "nullable": true
      },
      {
        "id": "maxPosGrade",
        "type": "number",
        "unit": "%",
        "definition": "FIT 21.223.0 sessionMesgs.maxPosGrade",
        "source": "GarminSample.attributes.maxPosGrade",
        "nullable": true
      },
      {
        "id": "maxNegGrade",
        "type": "number",
        "unit": "%",
        "definition": "FIT 21.223.0 sessionMesgs.maxNegGrade",
        "source": "GarminSample.attributes.maxNegGrade",
        "nullable": true
      },
      {
        "id": "avgTemperature",
        "type": "number",
        "unit": "°C",
        "definition": "FIT 21.223.0 sessionMesgs.avgTemperature",
        "source": "GarminSample.attributes.avgTemperature",
        "nullable": true
      },
      {
        "id": "maxTemperature",
        "type": "number",
        "unit": "°C",
        "definition": "FIT 21.223.0 sessionMesgs.maxTemperature",
        "source": "GarminSample.attributes.maxTemperature",
        "nullable": true
      },
      {
        "id": "totalMovingTime",
        "type": "number",
        "unit": "s",
        "definition": "FIT 21.223.0 sessionMesgs.totalMovingTime",
        "source": "GarminSample.attributes.totalMovingTime",
        "nullable": true
      },
      {
        "id": "avgPosVerticalSpeed",
        "type": "number",
        "unit": "m/s",
        "definition": "FIT 21.223.0 sessionMesgs.avgPosVerticalSpeed",
        "source": "GarminSample.attributes.avgPosVerticalSpeed",
        "nullable": true
      },
      {
        "id": "avgNegVerticalSpeed",
        "type": "number",
        "unit": "m/s",
        "definition": "FIT 21.223.0 sessionMesgs.avgNegVerticalSpeed",
        "source": "GarminSample.attributes.avgNegVerticalSpeed",
        "nullable": true
      },
      {
        "id": "maxPosVerticalSpeed",
        "type": "number",
        "unit": "m/s",
        "definition": "FIT 21.223.0 sessionMesgs.maxPosVerticalSpeed",
        "source": "GarminSample.attributes.maxPosVerticalSpeed",
        "nullable": true
      },
      {
        "id": "maxNegVerticalSpeed",
        "type": "number",
        "unit": "m/s",
        "definition": "FIT 21.223.0 sessionMesgs.maxNegVerticalSpeed",
        "source": "GarminSample.attributes.maxNegVerticalSpeed",
        "nullable": true
      },
      {
        "id": "minHeartRate",
        "type": "number",
        "unit": "bpm",
        "definition": "FIT 21.223.0 sessionMesgs.minHeartRate",
        "source": "GarminSample.attributes.minHeartRate",
        "nullable": true
      },
      {
        "id": "avgLapTime",
        "type": "number",
        "unit": "s",
        "definition": "FIT 21.223.0 sessionMesgs.avgLapTime",
        "source": "GarminSample.attributes.avgLapTime",
        "nullable": true
      },
      {
        "id": "bestLapIndex",
        "type": "number",
        "unit": null,
        "definition": "FIT 21.223.0 sessionMesgs.bestLapIndex",
        "source": "GarminSample.attributes.bestLapIndex",
        "nullable": true
      },
      {
        "id": "minAltitude",
        "type": "number",
        "unit": "m",
        "definition": "FIT 21.223.0 sessionMesgs.minAltitude",
        "source": "GarminSample.attributes.minAltitude",
        "nullable": true
      },
      {
        "id": "activeTime",
        "type": "number",
        "unit": "s",
        "definition": "FIT 21.223.0 sessionMesgs.activeTime",
        "source": "GarminSample.attributes.activeTime",
        "nullable": true
      },
      {
        "id": "avgStrokesPerLength",
        "type": "number",
        "unit": "strokes/length",
        "definition": "FIT 21.223.0 sessionMesgs.avgStrokesPerLength",
        "source": "GarminSample.attributes.avgStrokesPerLength",
        "nullable": true
      },
      {
        "id": "avgSwolf",
        "type": "number",
        "unit": null,
        "definition": "FIT 21.223.0 sessionMesgs.avgSwolf",
        "source": "GarminSample.attributes.avgSwolf",
        "nullable": true
      },
      {
        "id": "playerScore",
        "type": "number",
        "unit": null,
        "definition": "FIT 21.223.0 sessionMesgs.playerScore",
        "source": "GarminSample.attributes.playerScore",
        "nullable": true
      },
      {
        "id": "opponentScore",
        "type": "number",
        "unit": null,
        "definition": "FIT 21.223.0 sessionMesgs.opponentScore",
        "source": "GarminSample.attributes.opponentScore",
        "nullable": true
      },
      {
        "id": "maxBallSpeed",
        "type": "number",
        "unit": "m/s",
        "definition": "FIT 21.223.0 sessionMesgs.maxBallSpeed",
        "source": "GarminSample.attributes.maxBallSpeed",
        "nullable": true
      },
      {
        "id": "avgBallSpeed",
        "type": "number",
        "unit": "m/s",
        "definition": "FIT 21.223.0 sessionMesgs.avgBallSpeed",
        "source": "GarminSample.attributes.avgBallSpeed",
        "nullable": true
      },
      {
        "id": "avgVerticalOscillation",
        "type": "number",
        "unit": "mm",
        "definition": "FIT 21.223.0 sessionMesgs.avgVerticalOscillation",
        "source": "GarminSample.attributes.avgVerticalOscillation",
        "nullable": true
      },
      {
        "id": "avgStanceTimePercent",
        "type": "number",
        "unit": "percent",
        "definition": "FIT 21.223.0 sessionMesgs.avgStanceTimePercent",
        "source": "GarminSample.attributes.avgStanceTimePercent",
        "nullable": true
      },
      {
        "id": "avgStanceTime",
        "type": "number",
        "unit": "ms",
        "definition": "FIT 21.223.0 sessionMesgs.avgStanceTime",
        "source": "GarminSample.attributes.avgStanceTime",
        "nullable": true
      },
      {
        "id": "avgFractionalCadence",
        "type": "number",
        "unit": "rpm",
        "definition": "FIT 21.223.0 sessionMesgs.avgFractionalCadence",
        "source": "GarminSample.attributes.avgFractionalCadence",
        "nullable": true
      },
      {
        "id": "maxFractionalCadence",
        "type": "number",
        "unit": "rpm",
        "definition": "FIT 21.223.0 sessionMesgs.maxFractionalCadence",
        "source": "GarminSample.attributes.maxFractionalCadence",
        "nullable": true
      },
      {
        "id": "totalFractionalCycles",
        "type": "number",
        "unit": "cycles",
        "definition": "FIT 21.223.0 sessionMesgs.totalFractionalCycles",
        "source": "GarminSample.attributes.totalFractionalCycles",
        "nullable": true
      },
      {
        "id": "avgLeftTorqueEffectiveness",
        "type": "number",
        "unit": "percent",
        "definition": "FIT 21.223.0 sessionMesgs.avgLeftTorqueEffectiveness",
        "source": "GarminSample.attributes.avgLeftTorqueEffectiveness",
        "nullable": true
      },
      {
        "id": "avgRightTorqueEffectiveness",
        "type": "number",
        "unit": "percent",
        "definition": "FIT 21.223.0 sessionMesgs.avgRightTorqueEffectiveness",
        "source": "GarminSample.attributes.avgRightTorqueEffectiveness",
        "nullable": true
      },
      {
        "id": "avgLeftPedalSmoothness",
        "type": "number",
        "unit": "percent",
        "definition": "FIT 21.223.0 sessionMesgs.avgLeftPedalSmoothness",
        "source": "GarminSample.attributes.avgLeftPedalSmoothness",
        "nullable": true
      },
      {
        "id": "avgRightPedalSmoothness",
        "type": "number",
        "unit": "percent",
        "definition": "FIT 21.223.0 sessionMesgs.avgRightPedalSmoothness",
        "source": "GarminSample.attributes.avgRightPedalSmoothness",
        "nullable": true
      },
      {
        "id": "avgCombinedPedalSmoothness",
        "type": "number",
        "unit": "percent",
        "definition": "FIT 21.223.0 sessionMesgs.avgCombinedPedalSmoothness",
        "source": "GarminSample.attributes.avgCombinedPedalSmoothness",
        "nullable": true
      },
      {
        "id": "numSegmentLaps",
        "type": "number",
        "unit": null,
        "definition": "FIT 21.223.0 sessionMesgs.numSegmentLaps",
        "source": "GarminSample.attributes.numSegmentLaps",
        "nullable": true
      },
      {
        "id": "frontGearShiftCount",
        "type": "number",
        "unit": null,
        "definition": "FIT 21.223.0 sessionMesgs.frontGearShiftCount",
        "source": "GarminSample.attributes.frontGearShiftCount",
        "nullable": true
      },
      {
        "id": "rearGearShiftCount",
        "type": "number",
        "unit": null,
        "definition": "FIT 21.223.0 sessionMesgs.rearGearShiftCount",
        "source": "GarminSample.attributes.rearGearShiftCount",
        "nullable": true
      },
      {
        "id": "timeStanding",
        "type": "number",
        "unit": "s",
        "definition": "FIT 21.223.0 sessionMesgs.timeStanding",
        "source": "GarminSample.attributes.timeStanding",
        "nullable": true
      },
      {
        "id": "standCount",
        "type": "number",
        "unit": null,
        "definition": "FIT 21.223.0 sessionMesgs.standCount",
        "source": "GarminSample.attributes.standCount",
        "nullable": true
      },
      {
        "id": "avgLeftPco",
        "type": "number",
        "unit": "mm",
        "definition": "FIT 21.223.0 sessionMesgs.avgLeftPco",
        "source": "GarminSample.attributes.avgLeftPco",
        "nullable": true
      },
      {
        "id": "avgRightPco",
        "type": "number",
        "unit": "mm",
        "definition": "FIT 21.223.0 sessionMesgs.avgRightPco",
        "source": "GarminSample.attributes.avgRightPco",
        "nullable": true
      },
      {
        "id": "enhancedAvgSpeed",
        "type": "number",
        "unit": "m/s",
        "definition": "FIT 21.223.0 sessionMesgs.enhancedAvgSpeed",
        "source": "GarminSample.attributes.enhancedAvgSpeed",
        "nullable": true
      },
      {
        "id": "enhancedMaxSpeed",
        "type": "number",
        "unit": "m/s",
        "definition": "FIT 21.223.0 sessionMesgs.enhancedMaxSpeed",
        "source": "GarminSample.attributes.enhancedMaxSpeed",
        "nullable": true
      },
      {
        "id": "enhancedAvgAltitude",
        "type": "number",
        "unit": "m",
        "definition": "FIT 21.223.0 sessionMesgs.enhancedAvgAltitude",
        "source": "GarminSample.attributes.enhancedAvgAltitude",
        "nullable": true
      },
      {
        "id": "enhancedMinAltitude",
        "type": "number",
        "unit": "m",
        "definition": "FIT 21.223.0 sessionMesgs.enhancedMinAltitude",
        "source": "GarminSample.attributes.enhancedMinAltitude",
        "nullable": true
      },
      {
        "id": "enhancedMaxAltitude",
        "type": "number",
        "unit": "m",
        "definition": "FIT 21.223.0 sessionMesgs.enhancedMaxAltitude",
        "source": "GarminSample.attributes.enhancedMaxAltitude",
        "nullable": true
      },
      {
        "id": "avgLevMotorPower",
        "type": "number",
        "unit": "W",
        "definition": "FIT 21.223.0 sessionMesgs.avgLevMotorPower",
        "source": "GarminSample.attributes.avgLevMotorPower",
        "nullable": true
      },
      {
        "id": "maxLevMotorPower",
        "type": "number",
        "unit": "W",
        "definition": "FIT 21.223.0 sessionMesgs.maxLevMotorPower",
        "source": "GarminSample.attributes.maxLevMotorPower",
        "nullable": true
      },
      {
        "id": "levBatteryConsumption",
        "type": "number",
        "unit": "percent",
        "definition": "FIT 21.223.0 sessionMesgs.levBatteryConsumption",
        "source": "GarminSample.attributes.levBatteryConsumption",
        "nullable": true
      },
      {
        "id": "avgVerticalRatio",
        "type": "number",
        "unit": "percent",
        "definition": "FIT 21.223.0 sessionMesgs.avgVerticalRatio",
        "source": "GarminSample.attributes.avgVerticalRatio",
        "nullable": true
      },
      {
        "id": "avgStanceTimeBalance",
        "type": "number",
        "unit": "percent",
        "definition": "FIT 21.223.0 sessionMesgs.avgStanceTimeBalance",
        "source": "GarminSample.attributes.avgStanceTimeBalance",
        "nullable": true
      },
      {
        "id": "avgStepLength",
        "type": "number",
        "unit": "mm",
        "definition": "FIT 21.223.0 sessionMesgs.avgStepLength",
        "source": "GarminSample.attributes.avgStepLength",
        "nullable": true
      },
      {
        "id": "totalAnaerobicTrainingEffect",
        "type": "number",
        "unit": null,
        "definition": "FIT 21.223.0 sessionMesgs.totalAnaerobicTrainingEffect",
        "source": "GarminSample.attributes.totalAnaerobicTrainingEffect",
        "nullable": true
      },
      {
        "id": "avgVam",
        "type": "number",
        "unit": "m/s",
        "definition": "FIT 21.223.0 sessionMesgs.avgVam",
        "source": "GarminSample.attributes.avgVam",
        "nullable": true
      },
      {
        "id": "avgDepth",
        "type": "number",
        "unit": "m",
        "definition": "FIT 21.223.0 sessionMesgs.avgDepth",
        "source": "GarminSample.attributes.avgDepth",
        "nullable": true
      },
      {
        "id": "maxDepth",
        "type": "number",
        "unit": "m",
        "definition": "FIT 21.223.0 sessionMesgs.maxDepth",
        "source": "GarminSample.attributes.maxDepth",
        "nullable": true
      },
      {
        "id": "surfaceInterval",
        "type": "number",
        "unit": "s",
        "definition": "FIT 21.223.0 sessionMesgs.surfaceInterval",
        "source": "GarminSample.attributes.surfaceInterval",
        "nullable": true
      },
      {
        "id": "startCns",
        "type": "number",
        "unit": "percent",
        "definition": "FIT 21.223.0 sessionMesgs.startCns",
        "source": "GarminSample.attributes.startCns",
        "nullable": true
      },
      {
        "id": "endCns",
        "type": "number",
        "unit": "percent",
        "definition": "FIT 21.223.0 sessionMesgs.endCns",
        "source": "GarminSample.attributes.endCns",
        "nullable": true
      },
      {
        "id": "startN2",
        "type": "number",
        "unit": "percent",
        "definition": "FIT 21.223.0 sessionMesgs.startN2",
        "source": "GarminSample.attributes.startN2",
        "nullable": true
      },
      {
        "id": "endN2",
        "type": "number",
        "unit": "percent",
        "definition": "FIT 21.223.0 sessionMesgs.endN2",
        "source": "GarminSample.attributes.endN2",
        "nullable": true
      },
      {
        "id": "avgRespirationRate",
        "type": "number",
        "unit": null,
        "definition": "FIT 21.223.0 sessionMesgs.avgRespirationRate",
        "source": "GarminSample.attributes.avgRespirationRate",
        "nullable": true
      },
      {
        "id": "maxRespirationRate",
        "type": "number",
        "unit": null,
        "definition": "FIT 21.223.0 sessionMesgs.maxRespirationRate",
        "source": "GarminSample.attributes.maxRespirationRate",
        "nullable": true
      },
      {
        "id": "minRespirationRate",
        "type": "number",
        "unit": null,
        "definition": "FIT 21.223.0 sessionMesgs.minRespirationRate",
        "source": "GarminSample.attributes.minRespirationRate",
        "nullable": true
      },
      {
        "id": "minTemperature",
        "type": "number",
        "unit": "°C",
        "definition": "FIT 21.223.0 sessionMesgs.minTemperature",
        "source": "GarminSample.attributes.minTemperature",
        "nullable": true
      },
      {
        "id": "o2Toxicity",
        "type": "number",
        "unit": "OTUs",
        "definition": "FIT 21.223.0 sessionMesgs.o2Toxicity",
        "source": "GarminSample.attributes.o2Toxicity",
        "nullable": true
      },
      {
        "id": "diveNumber",
        "type": "number",
        "unit": null,
        "definition": "FIT 21.223.0 sessionMesgs.diveNumber",
        "source": "GarminSample.attributes.diveNumber",
        "nullable": true
      },
      {
        "id": "trainingLoadPeak",
        "type": "number",
        "unit": null,
        "definition": "FIT 21.223.0 sessionMesgs.trainingLoadPeak",
        "source": "GarminSample.attributes.trainingLoadPeak",
        "nullable": true
      },
      {
        "id": "enhancedAvgRespirationRate",
        "type": "number",
        "unit": "Breaths/min",
        "definition": "FIT 21.223.0 sessionMesgs.enhancedAvgRespirationRate",
        "source": "GarminSample.attributes.enhancedAvgRespirationRate",
        "nullable": true
      },
      {
        "id": "enhancedMaxRespirationRate",
        "type": "number",
        "unit": "Breaths/min",
        "definition": "FIT 21.223.0 sessionMesgs.enhancedMaxRespirationRate",
        "source": "GarminSample.attributes.enhancedMaxRespirationRate",
        "nullable": true
      },
      {
        "id": "enhancedMinRespirationRate",
        "type": "number",
        "unit": null,
        "definition": "FIT 21.223.0 sessionMesgs.enhancedMinRespirationRate",
        "source": "GarminSample.attributes.enhancedMinRespirationRate",
        "nullable": true
      },
      {
        "id": "totalGrit",
        "type": "number",
        "unit": "kGrit",
        "definition": "FIT 21.223.0 sessionMesgs.totalGrit",
        "source": "GarminSample.attributes.totalGrit",
        "nullable": true
      },
      {
        "id": "totalFlow",
        "type": "number",
        "unit": "Flow",
        "definition": "FIT 21.223.0 sessionMesgs.totalFlow",
        "source": "GarminSample.attributes.totalFlow",
        "nullable": true
      },
      {
        "id": "jumpCount",
        "type": "number",
        "unit": null,
        "definition": "FIT 21.223.0 sessionMesgs.jumpCount",
        "source": "GarminSample.attributes.jumpCount",
        "nullable": true
      },
      {
        "id": "avgGrit",
        "type": "number",
        "unit": "kGrit",
        "definition": "FIT 21.223.0 sessionMesgs.avgGrit",
        "source": "GarminSample.attributes.avgGrit",
        "nullable": true
      },
      {
        "id": "avgFlow",
        "type": "number",
        "unit": "Flow",
        "definition": "FIT 21.223.0 sessionMesgs.avgFlow",
        "source": "GarminSample.attributes.avgFlow",
        "nullable": true
      },
      {
        "id": "workoutFeel",
        "type": "number",
        "unit": null,
        "definition": "FIT 21.223.0 sessionMesgs.workoutFeel",
        "source": "GarminSample.attributes.workoutFeel",
        "nullable": true
      },
      {
        "id": "workoutRpe",
        "type": "number",
        "unit": null,
        "definition": "FIT 21.223.0 sessionMesgs.workoutRpe",
        "source": "GarminSample.attributes.workoutRpe",
        "nullable": true
      },
      {
        "id": "avgSpo2",
        "type": "number",
        "unit": "percent",
        "definition": "FIT 21.223.0 sessionMesgs.avgSpo2",
        "source": "GarminSample.attributes.avgSpo2",
        "nullable": true
      },
      {
        "id": "avgStress",
        "type": "number",
        "unit": "percent",
        "definition": "FIT 21.223.0 sessionMesgs.avgStress",
        "source": "GarminSample.attributes.avgStress",
        "nullable": true
      },
      {
        "id": "metabolicCalories",
        "type": "number",
        "unit": "kcal",
        "definition": "FIT 21.223.0 sessionMesgs.metabolicCalories",
        "source": "GarminSample.attributes.metabolicCalories",
        "nullable": true
      },
      {
        "id": "sdrrHrv",
        "type": "number",
        "unit": "mS",
        "definition": "FIT 21.223.0 sessionMesgs.sdrrHrv",
        "source": "GarminSample.attributes.sdrrHrv",
        "nullable": true
      },
      {
        "id": "rmssdHrv",
        "type": "number",
        "unit": "mS",
        "definition": "FIT 21.223.0 sessionMesgs.rmssdHrv",
        "source": "GarminSample.attributes.rmssdHrv",
        "nullable": true
      },
      {
        "id": "totalFractionalAscent",
        "type": "number",
        "unit": "m",
        "definition": "FIT 21.223.0 sessionMesgs.totalFractionalAscent",
        "source": "GarminSample.attributes.totalFractionalAscent",
        "nullable": true
      },
      {
        "id": "totalFractionalDescent",
        "type": "number",
        "unit": "m",
        "definition": "FIT 21.223.0 sessionMesgs.totalFractionalDescent",
        "source": "GarminSample.attributes.totalFractionalDescent",
        "nullable": true
      },
      {
        "id": "avgCoreTemperature",
        "type": "number",
        "unit": "°C",
        "definition": "FIT 21.223.0 sessionMesgs.avgCoreTemperature",
        "source": "GarminSample.attributes.avgCoreTemperature",
        "nullable": true
      },
      {
        "id": "minCoreTemperature",
        "type": "number",
        "unit": "°C",
        "definition": "FIT 21.223.0 sessionMesgs.minCoreTemperature",
        "source": "GarminSample.attributes.minCoreTemperature",
        "nullable": true
      },
      {
        "id": "maxCoreTemperature",
        "type": "number",
        "unit": "°C",
        "definition": "FIT 21.223.0 sessionMesgs.maxCoreTemperature",
        "source": "GarminSample.attributes.maxCoreTemperature",
        "nullable": true
      },
      {
        "id": "avgGradeAdjustedSpeed",
        "type": "number",
        "unit": "m/s",
        "definition": "FIT 21.223.0 sessionMesgs.avgGradeAdjustedSpeed",
        "source": "GarminSample.attributes.avgGradeAdjustedSpeed",
        "nullable": true
      },
      {
        "id": "leftRightBalance",
        "type": "string",
        "unit": null,
        "definition": "FIT 21.223.0 sessionMesgs.leftRightBalance; SDK provider code or decoded label; encoded semantics; do not interpret as physical units",
        "source": "GarminSample.attributes.leftRightBalance",
        "nullable": true
      },
      {
        "id": "poolLengthUnit",
        "type": "string",
        "unit": null,
        "definition": "FIT 21.223.0 sessionMesgs.poolLengthUnit; SDK provider code or decoded label",
        "source": "GarminSample.attributes.poolLengthUnit",
        "nullable": true
      }
    ]
  },
  "fit_sessions_arrays": {
    "series": "sessionMesgs",
    "indexed": true,
    "fields": [
      {
        "id": "element_index",
        "type": "integer",
        "unit": "count",
        "definition": "Zero-based index within each original array; no alignment between unrelated arrays is inferred.",
        "source": "GarminSample.attributes array index",
        "nullable": false
      },
      {
        "id": "timeInHrZone",
        "type": "number",
        "unit": "s",
        "definition": "FIT 21.223.0 sessionMesgs.timeInHrZone at the original array index",
        "source": "GarminSample.attributes.timeInHrZone",
        "nullable": true
      },
      {
        "id": "timeInSpeedZone",
        "type": "number",
        "unit": "s",
        "definition": "FIT 21.223.0 sessionMesgs.timeInSpeedZone at the original array index",
        "source": "GarminSample.attributes.timeInSpeedZone",
        "nullable": true
      },
      {
        "id": "timeInCadenceZone",
        "type": "number",
        "unit": "s",
        "definition": "FIT 21.223.0 sessionMesgs.timeInCadenceZone at the original array index",
        "source": "GarminSample.attributes.timeInCadenceZone",
        "nullable": true
      },
      {
        "id": "timeInPowerZone",
        "type": "number",
        "unit": "s",
        "definition": "FIT 21.223.0 sessionMesgs.timeInPowerZone at the original array index",
        "source": "GarminSample.attributes.timeInPowerZone",
        "nullable": true
      },
      {
        "id": "strokeCount",
        "type": "number",
        "unit": "counts",
        "definition": "FIT 21.223.0 sessionMesgs.strokeCount at the original array index",
        "source": "GarminSample.attributes.strokeCount",
        "nullable": true
      },
      {
        "id": "zoneCount",
        "type": "number",
        "unit": "counts",
        "definition": "FIT 21.223.0 sessionMesgs.zoneCount at the original array index",
        "source": "GarminSample.attributes.zoneCount",
        "nullable": true
      },
      {
        "id": "avgTotalHemoglobinConc",
        "type": "number",
        "unit": "g/dL",
        "definition": "FIT 21.223.0 sessionMesgs.avgTotalHemoglobinConc at the original array index",
        "source": "GarminSample.attributes.avgTotalHemoglobinConc",
        "nullable": true
      },
      {
        "id": "minTotalHemoglobinConc",
        "type": "number",
        "unit": "g/dL",
        "definition": "FIT 21.223.0 sessionMesgs.minTotalHemoglobinConc at the original array index",
        "source": "GarminSample.attributes.minTotalHemoglobinConc",
        "nullable": true
      },
      {
        "id": "maxTotalHemoglobinConc",
        "type": "number",
        "unit": "g/dL",
        "definition": "FIT 21.223.0 sessionMesgs.maxTotalHemoglobinConc at the original array index",
        "source": "GarminSample.attributes.maxTotalHemoglobinConc",
        "nullable": true
      },
      {
        "id": "avgSaturatedHemoglobinPercent",
        "type": "number",
        "unit": "%",
        "definition": "FIT 21.223.0 sessionMesgs.avgSaturatedHemoglobinPercent at the original array index",
        "source": "GarminSample.attributes.avgSaturatedHemoglobinPercent",
        "nullable": true
      },
      {
        "id": "minSaturatedHemoglobinPercent",
        "type": "number",
        "unit": "%",
        "definition": "FIT 21.223.0 sessionMesgs.minSaturatedHemoglobinPercent at the original array index",
        "source": "GarminSample.attributes.minSaturatedHemoglobinPercent",
        "nullable": true
      },
      {
        "id": "maxSaturatedHemoglobinPercent",
        "type": "number",
        "unit": "%",
        "definition": "FIT 21.223.0 sessionMesgs.maxSaturatedHemoglobinPercent at the original array index",
        "source": "GarminSample.attributes.maxSaturatedHemoglobinPercent",
        "nullable": true
      },
      {
        "id": "avgLeftPowerPhase",
        "type": "number",
        "unit": "degrees",
        "definition": "FIT 21.223.0 sessionMesgs.avgLeftPowerPhase at the original array index",
        "source": "GarminSample.attributes.avgLeftPowerPhase",
        "nullable": true
      },
      {
        "id": "avgLeftPowerPhasePeak",
        "type": "number",
        "unit": "degrees",
        "definition": "FIT 21.223.0 sessionMesgs.avgLeftPowerPhasePeak at the original array index",
        "source": "GarminSample.attributes.avgLeftPowerPhasePeak",
        "nullable": true
      },
      {
        "id": "avgRightPowerPhase",
        "type": "number",
        "unit": "degrees",
        "definition": "FIT 21.223.0 sessionMesgs.avgRightPowerPhase at the original array index",
        "source": "GarminSample.attributes.avgRightPowerPhase",
        "nullable": true
      },
      {
        "id": "avgRightPowerPhasePeak",
        "type": "number",
        "unit": "degrees",
        "definition": "FIT 21.223.0 sessionMesgs.avgRightPowerPhasePeak at the original array index",
        "source": "GarminSample.attributes.avgRightPowerPhasePeak",
        "nullable": true
      },
      {
        "id": "avgPowerPosition",
        "type": "number",
        "unit": "W",
        "definition": "FIT 21.223.0 sessionMesgs.avgPowerPosition at the original array index",
        "source": "GarminSample.attributes.avgPowerPosition",
        "nullable": true
      },
      {
        "id": "maxPowerPosition",
        "type": "number",
        "unit": "W",
        "definition": "FIT 21.223.0 sessionMesgs.maxPowerPosition at the original array index",
        "source": "GarminSample.attributes.maxPowerPosition",
        "nullable": true
      },
      {
        "id": "avgCadencePosition",
        "type": "number",
        "unit": "rpm",
        "definition": "FIT 21.223.0 sessionMesgs.avgCadencePosition at the original array index",
        "source": "GarminSample.attributes.avgCadencePosition",
        "nullable": true
      },
      {
        "id": "maxCadencePosition",
        "type": "number",
        "unit": "rpm",
        "definition": "FIT 21.223.0 sessionMesgs.maxCadencePosition at the original array index",
        "source": "GarminSample.attributes.maxCadencePosition",
        "nullable": true
      }
    ]
  },
  "fit_laps": {
    "series": "lapMesgs",
    "indexed": false,
    "fields": [
      {
        "id": "timestamp",
        "type": "timestamp",
        "unit": "ISO-8601",
        "definition": "FIT 21.223.0 lapMesgs.timestamp",
        "source": "GarminSample.attributes.timestamp",
        "nullable": true
      },
      {
        "id": "event",
        "type": "string",
        "unit": null,
        "definition": "FIT 21.223.0 lapMesgs.event; provider code, not an inferred label",
        "source": "GarminSample.attributes.event",
        "nullable": true
      },
      {
        "id": "eventType",
        "type": "string",
        "unit": null,
        "definition": "FIT 21.223.0 lapMesgs.eventType; provider code, not an inferred label",
        "source": "GarminSample.attributes.eventType",
        "nullable": true
      },
      {
        "id": "startTime",
        "type": "timestamp",
        "unit": "ISO-8601",
        "definition": "FIT 21.223.0 lapMesgs.startTime",
        "source": "GarminSample.attributes.startTime",
        "nullable": true
      },
      {
        "id": "totalElapsedTime",
        "type": "number",
        "unit": "s",
        "definition": "FIT 21.223.0 lapMesgs.totalElapsedTime",
        "source": "GarminSample.attributes.totalElapsedTime",
        "nullable": true
      },
      {
        "id": "totalTimerTime",
        "type": "number",
        "unit": "s",
        "definition": "FIT 21.223.0 lapMesgs.totalTimerTime",
        "source": "GarminSample.attributes.totalTimerTime",
        "nullable": true
      },
      {
        "id": "totalDistance",
        "type": "number",
        "unit": "m",
        "definition": "FIT 21.223.0 lapMesgs.totalDistance",
        "source": "GarminSample.attributes.totalDistance",
        "nullable": true
      },
      {
        "id": "totalCycles",
        "type": "number",
        "unit": "cycles",
        "definition": "FIT 21.223.0 lapMesgs.totalCycles",
        "source": "GarminSample.attributes.totalCycles",
        "nullable": true
      },
      {
        "id": "totalStrides",
        "type": "number",
        "unit": "strides",
        "definition": "FIT 21.223.0 lapMesgs.totalStrides (expanded subfield of totalCycles)",
        "source": "GarminSample.attributes.totalStrides",
        "nullable": true
      },
      {
        "id": "totalStrokes",
        "type": "number",
        "unit": "strokes",
        "definition": "FIT 21.223.0 lapMesgs.totalStrokes (expanded subfield of totalCycles)",
        "source": "GarminSample.attributes.totalStrokes",
        "nullable": true
      },
      {
        "id": "totalPushes",
        "type": "number",
        "unit": "pushes",
        "definition": "FIT 21.223.0 lapMesgs.totalPushes (expanded subfield of totalCycles)",
        "source": "GarminSample.attributes.totalPushes",
        "nullable": true
      },
      {
        "id": "totalCalories",
        "type": "number",
        "unit": "kcal",
        "definition": "FIT 21.223.0 lapMesgs.totalCalories",
        "source": "GarminSample.attributes.totalCalories",
        "nullable": true
      },
      {
        "id": "totalFatCalories",
        "type": "number",
        "unit": "kcal",
        "definition": "FIT 21.223.0 lapMesgs.totalFatCalories",
        "source": "GarminSample.attributes.totalFatCalories",
        "nullable": true
      },
      {
        "id": "avgSpeed",
        "type": "number",
        "unit": "m/s",
        "definition": "FIT 21.223.0 lapMesgs.avgSpeed",
        "source": "GarminSample.attributes.avgSpeed",
        "nullable": true
      },
      {
        "id": "maxSpeed",
        "type": "number",
        "unit": "m/s",
        "definition": "FIT 21.223.0 lapMesgs.maxSpeed",
        "source": "GarminSample.attributes.maxSpeed",
        "nullable": true
      },
      {
        "id": "avgHeartRate",
        "type": "number",
        "unit": "bpm",
        "definition": "FIT 21.223.0 lapMesgs.avgHeartRate",
        "source": "GarminSample.attributes.avgHeartRate",
        "nullable": true
      },
      {
        "id": "maxHeartRate",
        "type": "number",
        "unit": "bpm",
        "definition": "FIT 21.223.0 lapMesgs.maxHeartRate",
        "source": "GarminSample.attributes.maxHeartRate",
        "nullable": true
      },
      {
        "id": "avgCadence",
        "type": "number",
        "unit": "rpm",
        "definition": "FIT 21.223.0 lapMesgs.avgCadence",
        "source": "GarminSample.attributes.avgCadence",
        "nullable": true
      },
      {
        "id": "avgRunningCadence",
        "type": "number",
        "unit": "strides/min",
        "definition": "FIT 21.223.0 lapMesgs.avgRunningCadence (expanded subfield of avgCadence)",
        "source": "GarminSample.attributes.avgRunningCadence",
        "nullable": true
      },
      {
        "id": "avgSwimmingCadence",
        "type": "number",
        "unit": "strokes/min",
        "definition": "FIT 21.223.0 lapMesgs.avgSwimmingCadence (expanded subfield of avgCadence)",
        "source": "GarminSample.attributes.avgSwimmingCadence",
        "nullable": true
      },
      {
        "id": "avgPaddlesportCadence",
        "type": "number",
        "unit": "strokes/min",
        "definition": "FIT 21.223.0 lapMesgs.avgPaddlesportCadence (expanded subfield of avgCadence)",
        "source": "GarminSample.attributes.avgPaddlesportCadence",
        "nullable": true
      },
      {
        "id": "avgPushCadence",
        "type": "number",
        "unit": "pushes/min",
        "definition": "FIT 21.223.0 lapMesgs.avgPushCadence (expanded subfield of avgCadence)",
        "source": "GarminSample.attributes.avgPushCadence",
        "nullable": true
      },
      {
        "id": "maxCadence",
        "type": "number",
        "unit": "rpm",
        "definition": "FIT 21.223.0 lapMesgs.maxCadence",
        "source": "GarminSample.attributes.maxCadence",
        "nullable": true
      },
      {
        "id": "maxRunningCadence",
        "type": "number",
        "unit": "strides/min",
        "definition": "FIT 21.223.0 lapMesgs.maxRunningCadence (expanded subfield of maxCadence)",
        "source": "GarminSample.attributes.maxRunningCadence",
        "nullable": true
      },
      {
        "id": "maxSwimmingCadence",
        "type": "number",
        "unit": "strokes/min",
        "definition": "FIT 21.223.0 lapMesgs.maxSwimmingCadence (expanded subfield of maxCadence)",
        "source": "GarminSample.attributes.maxSwimmingCadence",
        "nullable": true
      },
      {
        "id": "maxPaddlesportCadence",
        "type": "number",
        "unit": "strokes/min",
        "definition": "FIT 21.223.0 lapMesgs.maxPaddlesportCadence (expanded subfield of maxCadence)",
        "source": "GarminSample.attributes.maxPaddlesportCadence",
        "nullable": true
      },
      {
        "id": "maxPushCadence",
        "type": "number",
        "unit": "pushes/min",
        "definition": "FIT 21.223.0 lapMesgs.maxPushCadence (expanded subfield of maxCadence)",
        "source": "GarminSample.attributes.maxPushCadence",
        "nullable": true
      },
      {
        "id": "avgPower",
        "type": "number",
        "unit": "W",
        "definition": "FIT 21.223.0 lapMesgs.avgPower",
        "source": "GarminSample.attributes.avgPower",
        "nullable": true
      },
      {
        "id": "maxPower",
        "type": "number",
        "unit": "W",
        "definition": "FIT 21.223.0 lapMesgs.maxPower",
        "source": "GarminSample.attributes.maxPower",
        "nullable": true
      },
      {
        "id": "totalAscent",
        "type": "number",
        "unit": "m",
        "definition": "FIT 21.223.0 lapMesgs.totalAscent",
        "source": "GarminSample.attributes.totalAscent",
        "nullable": true
      },
      {
        "id": "totalDescent",
        "type": "number",
        "unit": "m",
        "definition": "FIT 21.223.0 lapMesgs.totalDescent",
        "source": "GarminSample.attributes.totalDescent",
        "nullable": true
      },
      {
        "id": "intensity",
        "type": "string",
        "unit": null,
        "definition": "FIT 21.223.0 lapMesgs.intensity; provider code, not an inferred label",
        "source": "GarminSample.attributes.intensity",
        "nullable": true
      },
      {
        "id": "lapTrigger",
        "type": "string",
        "unit": null,
        "definition": "FIT 21.223.0 lapMesgs.lapTrigger; provider code, not an inferred label",
        "source": "GarminSample.attributes.lapTrigger",
        "nullable": true
      },
      {
        "id": "sport",
        "type": "string",
        "unit": null,
        "definition": "FIT 21.223.0 lapMesgs.sport; provider code, not an inferred label",
        "source": "GarminSample.attributes.sport",
        "nullable": true
      },
      {
        "id": "numLengths",
        "type": "number",
        "unit": "lengths",
        "definition": "FIT 21.223.0 lapMesgs.numLengths",
        "source": "GarminSample.attributes.numLengths",
        "nullable": true
      },
      {
        "id": "normalizedPower",
        "type": "number",
        "unit": "W",
        "definition": "FIT 21.223.0 lapMesgs.normalizedPower",
        "source": "GarminSample.attributes.normalizedPower",
        "nullable": true
      },
      {
        "id": "firstLengthIndex",
        "type": "number",
        "unit": null,
        "definition": "FIT 21.223.0 lapMesgs.firstLengthIndex",
        "source": "GarminSample.attributes.firstLengthIndex",
        "nullable": true
      },
      {
        "id": "avgStrokeDistance",
        "type": "number",
        "unit": "m",
        "definition": "FIT 21.223.0 lapMesgs.avgStrokeDistance",
        "source": "GarminSample.attributes.avgStrokeDistance",
        "nullable": true
      },
      {
        "id": "swimStroke",
        "type": "string",
        "unit": null,
        "definition": "FIT 21.223.0 lapMesgs.swimStroke; provider code, not an inferred label",
        "source": "GarminSample.attributes.swimStroke",
        "nullable": true
      },
      {
        "id": "subSport",
        "type": "string",
        "unit": null,
        "definition": "FIT 21.223.0 lapMesgs.subSport; provider code, not an inferred label",
        "source": "GarminSample.attributes.subSport",
        "nullable": true
      },
      {
        "id": "numActiveLengths",
        "type": "number",
        "unit": "lengths",
        "definition": "FIT 21.223.0 lapMesgs.numActiveLengths",
        "source": "GarminSample.attributes.numActiveLengths",
        "nullable": true
      },
      {
        "id": "totalWork",
        "type": "number",
        "unit": "J",
        "definition": "FIT 21.223.0 lapMesgs.totalWork",
        "source": "GarminSample.attributes.totalWork",
        "nullable": true
      },
      {
        "id": "avgAltitude",
        "type": "number",
        "unit": "m",
        "definition": "FIT 21.223.0 lapMesgs.avgAltitude",
        "source": "GarminSample.attributes.avgAltitude",
        "nullable": true
      },
      {
        "id": "maxAltitude",
        "type": "number",
        "unit": "m",
        "definition": "FIT 21.223.0 lapMesgs.maxAltitude",
        "source": "GarminSample.attributes.maxAltitude",
        "nullable": true
      },
      {
        "id": "avgGrade",
        "type": "number",
        "unit": "%",
        "definition": "FIT 21.223.0 lapMesgs.avgGrade",
        "source": "GarminSample.attributes.avgGrade",
        "nullable": true
      },
      {
        "id": "avgPosGrade",
        "type": "number",
        "unit": "%",
        "definition": "FIT 21.223.0 lapMesgs.avgPosGrade",
        "source": "GarminSample.attributes.avgPosGrade",
        "nullable": true
      },
      {
        "id": "avgNegGrade",
        "type": "number",
        "unit": "%",
        "definition": "FIT 21.223.0 lapMesgs.avgNegGrade",
        "source": "GarminSample.attributes.avgNegGrade",
        "nullable": true
      },
      {
        "id": "maxPosGrade",
        "type": "number",
        "unit": "%",
        "definition": "FIT 21.223.0 lapMesgs.maxPosGrade",
        "source": "GarminSample.attributes.maxPosGrade",
        "nullable": true
      },
      {
        "id": "maxNegGrade",
        "type": "number",
        "unit": "%",
        "definition": "FIT 21.223.0 lapMesgs.maxNegGrade",
        "source": "GarminSample.attributes.maxNegGrade",
        "nullable": true
      },
      {
        "id": "avgTemperature",
        "type": "number",
        "unit": "°C",
        "definition": "FIT 21.223.0 lapMesgs.avgTemperature",
        "source": "GarminSample.attributes.avgTemperature",
        "nullable": true
      },
      {
        "id": "maxTemperature",
        "type": "number",
        "unit": "°C",
        "definition": "FIT 21.223.0 lapMesgs.maxTemperature",
        "source": "GarminSample.attributes.maxTemperature",
        "nullable": true
      },
      {
        "id": "totalMovingTime",
        "type": "number",
        "unit": "s",
        "definition": "FIT 21.223.0 lapMesgs.totalMovingTime",
        "source": "GarminSample.attributes.totalMovingTime",
        "nullable": true
      },
      {
        "id": "avgPosVerticalSpeed",
        "type": "number",
        "unit": "m/s",
        "definition": "FIT 21.223.0 lapMesgs.avgPosVerticalSpeed",
        "source": "GarminSample.attributes.avgPosVerticalSpeed",
        "nullable": true
      },
      {
        "id": "avgNegVerticalSpeed",
        "type": "number",
        "unit": "m/s",
        "definition": "FIT 21.223.0 lapMesgs.avgNegVerticalSpeed",
        "source": "GarminSample.attributes.avgNegVerticalSpeed",
        "nullable": true
      },
      {
        "id": "maxPosVerticalSpeed",
        "type": "number",
        "unit": "m/s",
        "definition": "FIT 21.223.0 lapMesgs.maxPosVerticalSpeed",
        "source": "GarminSample.attributes.maxPosVerticalSpeed",
        "nullable": true
      },
      {
        "id": "maxNegVerticalSpeed",
        "type": "number",
        "unit": "m/s",
        "definition": "FIT 21.223.0 lapMesgs.maxNegVerticalSpeed",
        "source": "GarminSample.attributes.maxNegVerticalSpeed",
        "nullable": true
      },
      {
        "id": "repetitionNum",
        "type": "number",
        "unit": null,
        "definition": "FIT 21.223.0 lapMesgs.repetitionNum",
        "source": "GarminSample.attributes.repetitionNum",
        "nullable": true
      },
      {
        "id": "minAltitude",
        "type": "number",
        "unit": "m",
        "definition": "FIT 21.223.0 lapMesgs.minAltitude",
        "source": "GarminSample.attributes.minAltitude",
        "nullable": true
      },
      {
        "id": "minHeartRate",
        "type": "number",
        "unit": "bpm",
        "definition": "FIT 21.223.0 lapMesgs.minHeartRate",
        "source": "GarminSample.attributes.minHeartRate",
        "nullable": true
      },
      {
        "id": "activeTime",
        "type": "number",
        "unit": "s",
        "definition": "FIT 21.223.0 lapMesgs.activeTime",
        "source": "GarminSample.attributes.activeTime",
        "nullable": true
      },
      {
        "id": "avgSwolf",
        "type": "number",
        "unit": null,
        "definition": "FIT 21.223.0 lapMesgs.avgSwolf",
        "source": "GarminSample.attributes.avgSwolf",
        "nullable": true
      },
      {
        "id": "opponentScore",
        "type": "number",
        "unit": null,
        "definition": "FIT 21.223.0 lapMesgs.opponentScore",
        "source": "GarminSample.attributes.opponentScore",
        "nullable": true
      },
      {
        "id": "avgVerticalOscillation",
        "type": "number",
        "unit": "mm",
        "definition": "FIT 21.223.0 lapMesgs.avgVerticalOscillation",
        "source": "GarminSample.attributes.avgVerticalOscillation",
        "nullable": true
      },
      {
        "id": "avgStanceTimePercent",
        "type": "number",
        "unit": "percent",
        "definition": "FIT 21.223.0 lapMesgs.avgStanceTimePercent",
        "source": "GarminSample.attributes.avgStanceTimePercent",
        "nullable": true
      },
      {
        "id": "avgStanceTime",
        "type": "number",
        "unit": "ms",
        "definition": "FIT 21.223.0 lapMesgs.avgStanceTime",
        "source": "GarminSample.attributes.avgStanceTime",
        "nullable": true
      },
      {
        "id": "avgFractionalCadence",
        "type": "number",
        "unit": "rpm",
        "definition": "FIT 21.223.0 lapMesgs.avgFractionalCadence",
        "source": "GarminSample.attributes.avgFractionalCadence",
        "nullable": true
      },
      {
        "id": "maxFractionalCadence",
        "type": "number",
        "unit": "rpm",
        "definition": "FIT 21.223.0 lapMesgs.maxFractionalCadence",
        "source": "GarminSample.attributes.maxFractionalCadence",
        "nullable": true
      },
      {
        "id": "totalFractionalCycles",
        "type": "number",
        "unit": "cycles",
        "definition": "FIT 21.223.0 lapMesgs.totalFractionalCycles",
        "source": "GarminSample.attributes.totalFractionalCycles",
        "nullable": true
      },
      {
        "id": "playerScore",
        "type": "number",
        "unit": null,
        "definition": "FIT 21.223.0 lapMesgs.playerScore",
        "source": "GarminSample.attributes.playerScore",
        "nullable": true
      },
      {
        "id": "avgStrokesPerLength",
        "type": "number",
        "unit": "strokes / length",
        "definition": "FIT 21.223.0 lapMesgs.avgStrokesPerLength",
        "source": "GarminSample.attributes.avgStrokesPerLength",
        "nullable": true
      },
      {
        "id": "avgLeftTorqueEffectiveness",
        "type": "number",
        "unit": "percent",
        "definition": "FIT 21.223.0 lapMesgs.avgLeftTorqueEffectiveness",
        "source": "GarminSample.attributes.avgLeftTorqueEffectiveness",
        "nullable": true
      },
      {
        "id": "avgRightTorqueEffectiveness",
        "type": "number",
        "unit": "percent",
        "definition": "FIT 21.223.0 lapMesgs.avgRightTorqueEffectiveness",
        "source": "GarminSample.attributes.avgRightTorqueEffectiveness",
        "nullable": true
      },
      {
        "id": "avgLeftPedalSmoothness",
        "type": "number",
        "unit": "percent",
        "definition": "FIT 21.223.0 lapMesgs.avgLeftPedalSmoothness",
        "source": "GarminSample.attributes.avgLeftPedalSmoothness",
        "nullable": true
      },
      {
        "id": "avgRightPedalSmoothness",
        "type": "number",
        "unit": "percent",
        "definition": "FIT 21.223.0 lapMesgs.avgRightPedalSmoothness",
        "source": "GarminSample.attributes.avgRightPedalSmoothness",
        "nullable": true
      },
      {
        "id": "avgCombinedPedalSmoothness",
        "type": "number",
        "unit": "percent",
        "definition": "FIT 21.223.0 lapMesgs.avgCombinedPedalSmoothness",
        "source": "GarminSample.attributes.avgCombinedPedalSmoothness",
        "nullable": true
      },
      {
        "id": "frontGearShiftCount",
        "type": "number",
        "unit": null,
        "definition": "FIT 21.223.0 lapMesgs.frontGearShiftCount",
        "source": "GarminSample.attributes.frontGearShiftCount",
        "nullable": true
      },
      {
        "id": "rearGearShiftCount",
        "type": "number",
        "unit": null,
        "definition": "FIT 21.223.0 lapMesgs.rearGearShiftCount",
        "source": "GarminSample.attributes.rearGearShiftCount",
        "nullable": true
      },
      {
        "id": "timeStanding",
        "type": "number",
        "unit": "s",
        "definition": "FIT 21.223.0 lapMesgs.timeStanding",
        "source": "GarminSample.attributes.timeStanding",
        "nullable": true
      },
      {
        "id": "standCount",
        "type": "number",
        "unit": null,
        "definition": "FIT 21.223.0 lapMesgs.standCount",
        "source": "GarminSample.attributes.standCount",
        "nullable": true
      },
      {
        "id": "avgLeftPco",
        "type": "number",
        "unit": "mm",
        "definition": "FIT 21.223.0 lapMesgs.avgLeftPco",
        "source": "GarminSample.attributes.avgLeftPco",
        "nullable": true
      },
      {
        "id": "avgRightPco",
        "type": "number",
        "unit": "mm",
        "definition": "FIT 21.223.0 lapMesgs.avgRightPco",
        "source": "GarminSample.attributes.avgRightPco",
        "nullable": true
      },
      {
        "id": "enhancedAvgSpeed",
        "type": "number",
        "unit": "m/s",
        "definition": "FIT 21.223.0 lapMesgs.enhancedAvgSpeed",
        "source": "GarminSample.attributes.enhancedAvgSpeed",
        "nullable": true
      },
      {
        "id": "enhancedMaxSpeed",
        "type": "number",
        "unit": "m/s",
        "definition": "FIT 21.223.0 lapMesgs.enhancedMaxSpeed",
        "source": "GarminSample.attributes.enhancedMaxSpeed",
        "nullable": true
      },
      {
        "id": "enhancedAvgAltitude",
        "type": "number",
        "unit": "m",
        "definition": "FIT 21.223.0 lapMesgs.enhancedAvgAltitude",
        "source": "GarminSample.attributes.enhancedAvgAltitude",
        "nullable": true
      },
      {
        "id": "enhancedMinAltitude",
        "type": "number",
        "unit": "m",
        "definition": "FIT 21.223.0 lapMesgs.enhancedMinAltitude",
        "source": "GarminSample.attributes.enhancedMinAltitude",
        "nullable": true
      },
      {
        "id": "enhancedMaxAltitude",
        "type": "number",
        "unit": "m",
        "definition": "FIT 21.223.0 lapMesgs.enhancedMaxAltitude",
        "source": "GarminSample.attributes.enhancedMaxAltitude",
        "nullable": true
      },
      {
        "id": "avgLevMotorPower",
        "type": "number",
        "unit": "W",
        "definition": "FIT 21.223.0 lapMesgs.avgLevMotorPower",
        "source": "GarminSample.attributes.avgLevMotorPower",
        "nullable": true
      },
      {
        "id": "maxLevMotorPower",
        "type": "number",
        "unit": "W",
        "definition": "FIT 21.223.0 lapMesgs.maxLevMotorPower",
        "source": "GarminSample.attributes.maxLevMotorPower",
        "nullable": true
      },
      {
        "id": "levBatteryConsumption",
        "type": "number",
        "unit": "percent",
        "definition": "FIT 21.223.0 lapMesgs.levBatteryConsumption",
        "source": "GarminSample.attributes.levBatteryConsumption",
        "nullable": true
      },
      {
        "id": "avgVerticalRatio",
        "type": "number",
        "unit": "percent",
        "definition": "FIT 21.223.0 lapMesgs.avgVerticalRatio",
        "source": "GarminSample.attributes.avgVerticalRatio",
        "nullable": true
      },
      {
        "id": "avgStanceTimeBalance",
        "type": "number",
        "unit": "percent",
        "definition": "FIT 21.223.0 lapMesgs.avgStanceTimeBalance",
        "source": "GarminSample.attributes.avgStanceTimeBalance",
        "nullable": true
      },
      {
        "id": "avgStepLength",
        "type": "number",
        "unit": "mm",
        "definition": "FIT 21.223.0 lapMesgs.avgStepLength",
        "source": "GarminSample.attributes.avgStepLength",
        "nullable": true
      },
      {
        "id": "avgVam",
        "type": "number",
        "unit": "m/s",
        "definition": "FIT 21.223.0 lapMesgs.avgVam",
        "source": "GarminSample.attributes.avgVam",
        "nullable": true
      },
      {
        "id": "avgDepth",
        "type": "number",
        "unit": "m",
        "definition": "FIT 21.223.0 lapMesgs.avgDepth",
        "source": "GarminSample.attributes.avgDepth",
        "nullable": true
      },
      {
        "id": "maxDepth",
        "type": "number",
        "unit": "m",
        "definition": "FIT 21.223.0 lapMesgs.maxDepth",
        "source": "GarminSample.attributes.maxDepth",
        "nullable": true
      },
      {
        "id": "minTemperature",
        "type": "number",
        "unit": "°C",
        "definition": "FIT 21.223.0 lapMesgs.minTemperature",
        "source": "GarminSample.attributes.minTemperature",
        "nullable": true
      },
      {
        "id": "enhancedAvgRespirationRate",
        "type": "number",
        "unit": "Breaths/min",
        "definition": "FIT 21.223.0 lapMesgs.enhancedAvgRespirationRate",
        "source": "GarminSample.attributes.enhancedAvgRespirationRate",
        "nullable": true
      },
      {
        "id": "enhancedMaxRespirationRate",
        "type": "number",
        "unit": "Breaths/min",
        "definition": "FIT 21.223.0 lapMesgs.enhancedMaxRespirationRate",
        "source": "GarminSample.attributes.enhancedMaxRespirationRate",
        "nullable": true
      },
      {
        "id": "avgRespirationRate",
        "type": "number",
        "unit": null,
        "definition": "FIT 21.223.0 lapMesgs.avgRespirationRate",
        "source": "GarminSample.attributes.avgRespirationRate",
        "nullable": true
      },
      {
        "id": "maxRespirationRate",
        "type": "number",
        "unit": null,
        "definition": "FIT 21.223.0 lapMesgs.maxRespirationRate",
        "source": "GarminSample.attributes.maxRespirationRate",
        "nullable": true
      },
      {
        "id": "totalGrit",
        "type": "number",
        "unit": "kGrit",
        "definition": "FIT 21.223.0 lapMesgs.totalGrit",
        "source": "GarminSample.attributes.totalGrit",
        "nullable": true
      },
      {
        "id": "totalFlow",
        "type": "number",
        "unit": "Flow",
        "definition": "FIT 21.223.0 lapMesgs.totalFlow",
        "source": "GarminSample.attributes.totalFlow",
        "nullable": true
      },
      {
        "id": "jumpCount",
        "type": "number",
        "unit": null,
        "definition": "FIT 21.223.0 lapMesgs.jumpCount",
        "source": "GarminSample.attributes.jumpCount",
        "nullable": true
      },
      {
        "id": "avgGrit",
        "type": "number",
        "unit": "kGrit",
        "definition": "FIT 21.223.0 lapMesgs.avgGrit",
        "source": "GarminSample.attributes.avgGrit",
        "nullable": true
      },
      {
        "id": "avgFlow",
        "type": "number",
        "unit": "Flow",
        "definition": "FIT 21.223.0 lapMesgs.avgFlow",
        "source": "GarminSample.attributes.avgFlow",
        "nullable": true
      },
      {
        "id": "metabolicCalories",
        "type": "number",
        "unit": "kcal",
        "definition": "FIT 21.223.0 lapMesgs.metabolicCalories",
        "source": "GarminSample.attributes.metabolicCalories",
        "nullable": true
      },
      {
        "id": "totalFractionalAscent",
        "type": "number",
        "unit": "m",
        "definition": "FIT 21.223.0 lapMesgs.totalFractionalAscent",
        "source": "GarminSample.attributes.totalFractionalAscent",
        "nullable": true
      },
      {
        "id": "totalFractionalDescent",
        "type": "number",
        "unit": "m",
        "definition": "FIT 21.223.0 lapMesgs.totalFractionalDescent",
        "source": "GarminSample.attributes.totalFractionalDescent",
        "nullable": true
      },
      {
        "id": "avgCoreTemperature",
        "type": "number",
        "unit": "°C",
        "definition": "FIT 21.223.0 lapMesgs.avgCoreTemperature",
        "source": "GarminSample.attributes.avgCoreTemperature",
        "nullable": true
      },
      {
        "id": "minCoreTemperature",
        "type": "number",
        "unit": "°C",
        "definition": "FIT 21.223.0 lapMesgs.minCoreTemperature",
        "source": "GarminSample.attributes.minCoreTemperature",
        "nullable": true
      },
      {
        "id": "maxCoreTemperature",
        "type": "number",
        "unit": "°C",
        "definition": "FIT 21.223.0 lapMesgs.maxCoreTemperature",
        "source": "GarminSample.attributes.maxCoreTemperature",
        "nullable": true
      },
      {
        "id": "avgGradeAdjustedSpeed",
        "type": "number",
        "unit": "m/s",
        "definition": "FIT 21.223.0 lapMesgs.avgGradeAdjustedSpeed",
        "source": "GarminSample.attributes.avgGradeAdjustedSpeed",
        "nullable": true
      },
      {
        "id": "leftRightBalance",
        "type": "string",
        "unit": null,
        "definition": "FIT 21.223.0 lapMesgs.leftRightBalance; SDK provider code or decoded label; encoded semantics; do not interpret as physical units",
        "source": "GarminSample.attributes.leftRightBalance",
        "nullable": true
      }
    ]
  },
  "fit_laps_arrays": {
    "series": "lapMesgs",
    "indexed": true,
    "fields": [
      {
        "id": "element_index",
        "type": "integer",
        "unit": "count",
        "definition": "Zero-based index within each original array; no alignment between unrelated arrays is inferred.",
        "source": "GarminSample.attributes array index",
        "nullable": false
      },
      {
        "id": "timeInHrZone",
        "type": "number",
        "unit": "s",
        "definition": "FIT 21.223.0 lapMesgs.timeInHrZone at the original array index",
        "source": "GarminSample.attributes.timeInHrZone",
        "nullable": true
      },
      {
        "id": "timeInSpeedZone",
        "type": "number",
        "unit": "s",
        "definition": "FIT 21.223.0 lapMesgs.timeInSpeedZone at the original array index",
        "source": "GarminSample.attributes.timeInSpeedZone",
        "nullable": true
      },
      {
        "id": "timeInCadenceZone",
        "type": "number",
        "unit": "s",
        "definition": "FIT 21.223.0 lapMesgs.timeInCadenceZone at the original array index",
        "source": "GarminSample.attributes.timeInCadenceZone",
        "nullable": true
      },
      {
        "id": "timeInPowerZone",
        "type": "number",
        "unit": "s",
        "definition": "FIT 21.223.0 lapMesgs.timeInPowerZone at the original array index",
        "source": "GarminSample.attributes.timeInPowerZone",
        "nullable": true
      },
      {
        "id": "strokeCount",
        "type": "number",
        "unit": "counts",
        "definition": "FIT 21.223.0 lapMesgs.strokeCount at the original array index",
        "source": "GarminSample.attributes.strokeCount",
        "nullable": true
      },
      {
        "id": "zoneCount",
        "type": "number",
        "unit": "counts",
        "definition": "FIT 21.223.0 lapMesgs.zoneCount at the original array index",
        "source": "GarminSample.attributes.zoneCount",
        "nullable": true
      },
      {
        "id": "avgTotalHemoglobinConc",
        "type": "number",
        "unit": "g/dL",
        "definition": "FIT 21.223.0 lapMesgs.avgTotalHemoglobinConc at the original array index",
        "source": "GarminSample.attributes.avgTotalHemoglobinConc",
        "nullable": true
      },
      {
        "id": "minTotalHemoglobinConc",
        "type": "number",
        "unit": "g/dL",
        "definition": "FIT 21.223.0 lapMesgs.minTotalHemoglobinConc at the original array index",
        "source": "GarminSample.attributes.minTotalHemoglobinConc",
        "nullable": true
      },
      {
        "id": "maxTotalHemoglobinConc",
        "type": "number",
        "unit": "g/dL",
        "definition": "FIT 21.223.0 lapMesgs.maxTotalHemoglobinConc at the original array index",
        "source": "GarminSample.attributes.maxTotalHemoglobinConc",
        "nullable": true
      },
      {
        "id": "avgSaturatedHemoglobinPercent",
        "type": "number",
        "unit": "%",
        "definition": "FIT 21.223.0 lapMesgs.avgSaturatedHemoglobinPercent at the original array index",
        "source": "GarminSample.attributes.avgSaturatedHemoglobinPercent",
        "nullable": true
      },
      {
        "id": "minSaturatedHemoglobinPercent",
        "type": "number",
        "unit": "%",
        "definition": "FIT 21.223.0 lapMesgs.minSaturatedHemoglobinPercent at the original array index",
        "source": "GarminSample.attributes.minSaturatedHemoglobinPercent",
        "nullable": true
      },
      {
        "id": "maxSaturatedHemoglobinPercent",
        "type": "number",
        "unit": "%",
        "definition": "FIT 21.223.0 lapMesgs.maxSaturatedHemoglobinPercent at the original array index",
        "source": "GarminSample.attributes.maxSaturatedHemoglobinPercent",
        "nullable": true
      },
      {
        "id": "avgLeftPowerPhase",
        "type": "number",
        "unit": "degrees",
        "definition": "FIT 21.223.0 lapMesgs.avgLeftPowerPhase at the original array index",
        "source": "GarminSample.attributes.avgLeftPowerPhase",
        "nullable": true
      },
      {
        "id": "avgLeftPowerPhasePeak",
        "type": "number",
        "unit": "degrees",
        "definition": "FIT 21.223.0 lapMesgs.avgLeftPowerPhasePeak at the original array index",
        "source": "GarminSample.attributes.avgLeftPowerPhasePeak",
        "nullable": true
      },
      {
        "id": "avgRightPowerPhase",
        "type": "number",
        "unit": "degrees",
        "definition": "FIT 21.223.0 lapMesgs.avgRightPowerPhase at the original array index",
        "source": "GarminSample.attributes.avgRightPowerPhase",
        "nullable": true
      },
      {
        "id": "avgRightPowerPhasePeak",
        "type": "number",
        "unit": "degrees",
        "definition": "FIT 21.223.0 lapMesgs.avgRightPowerPhasePeak at the original array index",
        "source": "GarminSample.attributes.avgRightPowerPhasePeak",
        "nullable": true
      },
      {
        "id": "avgPowerPosition",
        "type": "number",
        "unit": "W",
        "definition": "FIT 21.223.0 lapMesgs.avgPowerPosition at the original array index",
        "source": "GarminSample.attributes.avgPowerPosition",
        "nullable": true
      },
      {
        "id": "maxPowerPosition",
        "type": "number",
        "unit": "W",
        "definition": "FIT 21.223.0 lapMesgs.maxPowerPosition at the original array index",
        "source": "GarminSample.attributes.maxPowerPosition",
        "nullable": true
      },
      {
        "id": "avgCadencePosition",
        "type": "number",
        "unit": "rpm",
        "definition": "FIT 21.223.0 lapMesgs.avgCadencePosition at the original array index",
        "source": "GarminSample.attributes.avgCadencePosition",
        "nullable": true
      },
      {
        "id": "maxCadencePosition",
        "type": "number",
        "unit": "rpm",
        "definition": "FIT 21.223.0 lapMesgs.maxCadencePosition at the original array index",
        "source": "GarminSample.attributes.maxCadencePosition",
        "nullable": true
      }
    ]
  },
  "fit_lengths": {
    "series": "lengthMesgs",
    "indexed": false,
    "fields": [
      {
        "id": "timestamp",
        "type": "timestamp",
        "unit": "ISO-8601",
        "definition": "FIT 21.223.0 lengthMesgs.timestamp",
        "source": "GarminSample.attributes.timestamp",
        "nullable": true
      },
      {
        "id": "event",
        "type": "string",
        "unit": null,
        "definition": "FIT 21.223.0 lengthMesgs.event; provider code, not an inferred label",
        "source": "GarminSample.attributes.event",
        "nullable": true
      },
      {
        "id": "eventType",
        "type": "string",
        "unit": null,
        "definition": "FIT 21.223.0 lengthMesgs.eventType; provider code, not an inferred label",
        "source": "GarminSample.attributes.eventType",
        "nullable": true
      },
      {
        "id": "startTime",
        "type": "timestamp",
        "unit": "ISO-8601",
        "definition": "FIT 21.223.0 lengthMesgs.startTime",
        "source": "GarminSample.attributes.startTime",
        "nullable": true
      },
      {
        "id": "totalElapsedTime",
        "type": "number",
        "unit": "s",
        "definition": "FIT 21.223.0 lengthMesgs.totalElapsedTime",
        "source": "GarminSample.attributes.totalElapsedTime",
        "nullable": true
      },
      {
        "id": "totalTimerTime",
        "type": "number",
        "unit": "s",
        "definition": "FIT 21.223.0 lengthMesgs.totalTimerTime",
        "source": "GarminSample.attributes.totalTimerTime",
        "nullable": true
      },
      {
        "id": "totalStrokes",
        "type": "number",
        "unit": "strokes",
        "definition": "FIT 21.223.0 lengthMesgs.totalStrokes",
        "source": "GarminSample.attributes.totalStrokes",
        "nullable": true
      },
      {
        "id": "avgSpeed",
        "type": "number",
        "unit": "m/s",
        "definition": "FIT 21.223.0 lengthMesgs.avgSpeed",
        "source": "GarminSample.attributes.avgSpeed",
        "nullable": true
      },
      {
        "id": "swimStroke",
        "type": "string",
        "unit": "swim_stroke",
        "definition": "FIT 21.223.0 lengthMesgs.swimStroke; provider code, not an inferred label",
        "source": "GarminSample.attributes.swimStroke",
        "nullable": true
      },
      {
        "id": "avgSwimmingCadence",
        "type": "number",
        "unit": "strokes/min",
        "definition": "FIT 21.223.0 lengthMesgs.avgSwimmingCadence",
        "source": "GarminSample.attributes.avgSwimmingCadence",
        "nullable": true
      },
      {
        "id": "totalCalories",
        "type": "number",
        "unit": "kcal",
        "definition": "FIT 21.223.0 lengthMesgs.totalCalories",
        "source": "GarminSample.attributes.totalCalories",
        "nullable": true
      },
      {
        "id": "lengthType",
        "type": "string",
        "unit": null,
        "definition": "FIT 21.223.0 lengthMesgs.lengthType; provider code, not an inferred label",
        "source": "GarminSample.attributes.lengthType",
        "nullable": true
      },
      {
        "id": "playerScore",
        "type": "number",
        "unit": null,
        "definition": "FIT 21.223.0 lengthMesgs.playerScore",
        "source": "GarminSample.attributes.playerScore",
        "nullable": true
      },
      {
        "id": "opponentScore",
        "type": "number",
        "unit": null,
        "definition": "FIT 21.223.0 lengthMesgs.opponentScore",
        "source": "GarminSample.attributes.opponentScore",
        "nullable": true
      },
      {
        "id": "enhancedAvgRespirationRate",
        "type": "number",
        "unit": "Breaths/min",
        "definition": "FIT 21.223.0 lengthMesgs.enhancedAvgRespirationRate",
        "source": "GarminSample.attributes.enhancedAvgRespirationRate",
        "nullable": true
      },
      {
        "id": "enhancedMaxRespirationRate",
        "type": "number",
        "unit": "Breaths/min",
        "definition": "FIT 21.223.0 lengthMesgs.enhancedMaxRespirationRate",
        "source": "GarminSample.attributes.enhancedMaxRespirationRate",
        "nullable": true
      },
      {
        "id": "avgRespirationRate",
        "type": "number",
        "unit": null,
        "definition": "FIT 21.223.0 lengthMesgs.avgRespirationRate",
        "source": "GarminSample.attributes.avgRespirationRate",
        "nullable": true
      },
      {
        "id": "maxRespirationRate",
        "type": "number",
        "unit": null,
        "definition": "FIT 21.223.0 lengthMesgs.maxRespirationRate",
        "source": "GarminSample.attributes.maxRespirationRate",
        "nullable": true
      },
      {
        "id": "metabolicCalories",
        "type": "number",
        "unit": "kcal",
        "definition": "FIT 21.223.0 lengthMesgs.metabolicCalories",
        "source": "GarminSample.attributes.metabolicCalories",
        "nullable": true
      }
    ]
  },
  "fit_lengths_arrays": {
    "series": "lengthMesgs",
    "indexed": true,
    "fields": [
      {
        "id": "element_index",
        "type": "integer",
        "unit": "count",
        "definition": "Zero-based index within each original array; no alignment between unrelated arrays is inferred.",
        "source": "GarminSample.attributes array index",
        "nullable": false
      },
      {
        "id": "strokeCount",
        "type": "number",
        "unit": "counts",
        "definition": "FIT 21.223.0 lengthMesgs.strokeCount at the original array index",
        "source": "GarminSample.attributes.strokeCount",
        "nullable": true
      },
      {
        "id": "zoneCount",
        "type": "number",
        "unit": "counts",
        "definition": "FIT 21.223.0 lengthMesgs.zoneCount at the original array index",
        "source": "GarminSample.attributes.zoneCount",
        "nullable": true
      }
    ]
  },
  "fit_samples": {
    "series": "recordMesgs",
    "indexed": false,
    "fields": [
      {
        "id": "timestamp",
        "type": "timestamp",
        "unit": "ISO-8601",
        "definition": "FIT 21.223.0 recordMesgs.timestamp",
        "source": "GarminSample.attributes.timestamp",
        "nullable": true
      },
      {
        "id": "altitude",
        "type": "number",
        "unit": "m",
        "definition": "FIT 21.223.0 recordMesgs.altitude",
        "source": "GarminSample.attributes.altitude",
        "nullable": true
      },
      {
        "id": "heartRate",
        "type": "number",
        "unit": "bpm",
        "definition": "FIT 21.223.0 recordMesgs.heartRate",
        "source": "GarminSample.attributes.heartRate",
        "nullable": true
      },
      {
        "id": "cadence",
        "type": "number",
        "unit": "rpm",
        "definition": "FIT 21.223.0 recordMesgs.cadence",
        "source": "GarminSample.attributes.cadence",
        "nullable": true
      },
      {
        "id": "distance",
        "type": "number",
        "unit": "m",
        "definition": "FIT 21.223.0 recordMesgs.distance",
        "source": "GarminSample.attributes.distance",
        "nullable": true
      },
      {
        "id": "speed",
        "type": "number",
        "unit": "m/s",
        "definition": "FIT 21.223.0 recordMesgs.speed",
        "source": "GarminSample.attributes.speed",
        "nullable": true
      },
      {
        "id": "power",
        "type": "number",
        "unit": "W",
        "definition": "FIT 21.223.0 recordMesgs.power",
        "source": "GarminSample.attributes.power",
        "nullable": true
      },
      {
        "id": "grade",
        "type": "number",
        "unit": "%",
        "definition": "FIT 21.223.0 recordMesgs.grade",
        "source": "GarminSample.attributes.grade",
        "nullable": true
      },
      {
        "id": "resistance",
        "type": "number",
        "unit": null,
        "definition": "FIT 21.223.0 recordMesgs.resistance",
        "source": "GarminSample.attributes.resistance",
        "nullable": true
      },
      {
        "id": "timeFromCourse",
        "type": "number",
        "unit": "s",
        "definition": "FIT 21.223.0 recordMesgs.timeFromCourse",
        "source": "GarminSample.attributes.timeFromCourse",
        "nullable": true
      },
      {
        "id": "cycleLength",
        "type": "number",
        "unit": "m",
        "definition": "FIT 21.223.0 recordMesgs.cycleLength",
        "source": "GarminSample.attributes.cycleLength",
        "nullable": true
      },
      {
        "id": "temperature",
        "type": "number",
        "unit": "°C",
        "definition": "FIT 21.223.0 recordMesgs.temperature",
        "source": "GarminSample.attributes.temperature",
        "nullable": true
      },
      {
        "id": "cycles",
        "type": "number",
        "unit": "cycles",
        "definition": "FIT 21.223.0 recordMesgs.cycles",
        "source": "GarminSample.attributes.cycles",
        "nullable": true
      },
      {
        "id": "totalCycles",
        "type": "number",
        "unit": "cycles",
        "definition": "FIT 21.223.0 recordMesgs.totalCycles",
        "source": "GarminSample.attributes.totalCycles",
        "nullable": true
      },
      {
        "id": "accumulatedPower",
        "type": "number",
        "unit": "W",
        "definition": "FIT 21.223.0 recordMesgs.accumulatedPower",
        "source": "GarminSample.attributes.accumulatedPower",
        "nullable": true
      },
      {
        "id": "verticalSpeed",
        "type": "number",
        "unit": "m/s",
        "definition": "FIT 21.223.0 recordMesgs.verticalSpeed",
        "source": "GarminSample.attributes.verticalSpeed",
        "nullable": true
      },
      {
        "id": "calories",
        "type": "number",
        "unit": "kcal",
        "definition": "FIT 21.223.0 recordMesgs.calories",
        "source": "GarminSample.attributes.calories",
        "nullable": true
      },
      {
        "id": "verticalOscillation",
        "type": "number",
        "unit": "mm",
        "definition": "FIT 21.223.0 recordMesgs.verticalOscillation",
        "source": "GarminSample.attributes.verticalOscillation",
        "nullable": true
      },
      {
        "id": "stanceTimePercent",
        "type": "number",
        "unit": "percent",
        "definition": "FIT 21.223.0 recordMesgs.stanceTimePercent",
        "source": "GarminSample.attributes.stanceTimePercent",
        "nullable": true
      },
      {
        "id": "stanceTime",
        "type": "number",
        "unit": "ms",
        "definition": "FIT 21.223.0 recordMesgs.stanceTime",
        "source": "GarminSample.attributes.stanceTime",
        "nullable": true
      },
      {
        "id": "activityType",
        "type": "string",
        "unit": null,
        "definition": "FIT 21.223.0 recordMesgs.activityType; provider code, not an inferred label",
        "source": "GarminSample.attributes.activityType",
        "nullable": true
      },
      {
        "id": "leftTorqueEffectiveness",
        "type": "number",
        "unit": "percent",
        "definition": "FIT 21.223.0 recordMesgs.leftTorqueEffectiveness",
        "source": "GarminSample.attributes.leftTorqueEffectiveness",
        "nullable": true
      },
      {
        "id": "rightTorqueEffectiveness",
        "type": "number",
        "unit": "percent",
        "definition": "FIT 21.223.0 recordMesgs.rightTorqueEffectiveness",
        "source": "GarminSample.attributes.rightTorqueEffectiveness",
        "nullable": true
      },
      {
        "id": "leftPedalSmoothness",
        "type": "number",
        "unit": "percent",
        "definition": "FIT 21.223.0 recordMesgs.leftPedalSmoothness",
        "source": "GarminSample.attributes.leftPedalSmoothness",
        "nullable": true
      },
      {
        "id": "rightPedalSmoothness",
        "type": "number",
        "unit": "percent",
        "definition": "FIT 21.223.0 recordMesgs.rightPedalSmoothness",
        "source": "GarminSample.attributes.rightPedalSmoothness",
        "nullable": true
      },
      {
        "id": "combinedPedalSmoothness",
        "type": "number",
        "unit": "percent",
        "definition": "FIT 21.223.0 recordMesgs.combinedPedalSmoothness",
        "source": "GarminSample.attributes.combinedPedalSmoothness",
        "nullable": true
      },
      {
        "id": "strokeType",
        "type": "string",
        "unit": null,
        "definition": "FIT 21.223.0 recordMesgs.strokeType; provider code, not an inferred label",
        "source": "GarminSample.attributes.strokeType",
        "nullable": true
      },
      {
        "id": "zone",
        "type": "number",
        "unit": null,
        "definition": "FIT 21.223.0 recordMesgs.zone",
        "source": "GarminSample.attributes.zone",
        "nullable": true
      },
      {
        "id": "ballSpeed",
        "type": "number",
        "unit": "m/s",
        "definition": "FIT 21.223.0 recordMesgs.ballSpeed",
        "source": "GarminSample.attributes.ballSpeed",
        "nullable": true
      },
      {
        "id": "cadence256",
        "type": "number",
        "unit": "rpm",
        "definition": "FIT 21.223.0 recordMesgs.cadence256",
        "source": "GarminSample.attributes.cadence256",
        "nullable": true
      },
      {
        "id": "fractionalCadence",
        "type": "number",
        "unit": "rpm",
        "definition": "FIT 21.223.0 recordMesgs.fractionalCadence",
        "source": "GarminSample.attributes.fractionalCadence",
        "nullable": true
      },
      {
        "id": "totalHemoglobinConc",
        "type": "number",
        "unit": "g/dL",
        "definition": "FIT 21.223.0 recordMesgs.totalHemoglobinConc",
        "source": "GarminSample.attributes.totalHemoglobinConc",
        "nullable": true
      },
      {
        "id": "totalHemoglobinConcMin",
        "type": "number",
        "unit": "g/dL",
        "definition": "FIT 21.223.0 recordMesgs.totalHemoglobinConcMin",
        "source": "GarminSample.attributes.totalHemoglobinConcMin",
        "nullable": true
      },
      {
        "id": "totalHemoglobinConcMax",
        "type": "number",
        "unit": "g/dL",
        "definition": "FIT 21.223.0 recordMesgs.totalHemoglobinConcMax",
        "source": "GarminSample.attributes.totalHemoglobinConcMax",
        "nullable": true
      },
      {
        "id": "saturatedHemoglobinPercent",
        "type": "number",
        "unit": "%",
        "definition": "FIT 21.223.0 recordMesgs.saturatedHemoglobinPercent",
        "source": "GarminSample.attributes.saturatedHemoglobinPercent",
        "nullable": true
      },
      {
        "id": "saturatedHemoglobinPercentMin",
        "type": "number",
        "unit": "%",
        "definition": "FIT 21.223.0 recordMesgs.saturatedHemoglobinPercentMin",
        "source": "GarminSample.attributes.saturatedHemoglobinPercentMin",
        "nullable": true
      },
      {
        "id": "saturatedHemoglobinPercentMax",
        "type": "number",
        "unit": "%",
        "definition": "FIT 21.223.0 recordMesgs.saturatedHemoglobinPercentMax",
        "source": "GarminSample.attributes.saturatedHemoglobinPercentMax",
        "nullable": true
      },
      {
        "id": "leftPco",
        "type": "number",
        "unit": "mm",
        "definition": "FIT 21.223.0 recordMesgs.leftPco",
        "source": "GarminSample.attributes.leftPco",
        "nullable": true
      },
      {
        "id": "rightPco",
        "type": "number",
        "unit": "mm",
        "definition": "FIT 21.223.0 recordMesgs.rightPco",
        "source": "GarminSample.attributes.rightPco",
        "nullable": true
      },
      {
        "id": "enhancedSpeed",
        "type": "number",
        "unit": "m/s",
        "definition": "FIT 21.223.0 recordMesgs.enhancedSpeed",
        "source": "GarminSample.attributes.enhancedSpeed",
        "nullable": true
      },
      {
        "id": "enhancedAltitude",
        "type": "number",
        "unit": "m",
        "definition": "FIT 21.223.0 recordMesgs.enhancedAltitude",
        "source": "GarminSample.attributes.enhancedAltitude",
        "nullable": true
      },
      {
        "id": "batterySoc",
        "type": "number",
        "unit": "percent",
        "definition": "FIT 21.223.0 recordMesgs.batterySoc",
        "source": "GarminSample.attributes.batterySoc",
        "nullable": true
      },
      {
        "id": "motorPower",
        "type": "number",
        "unit": "W",
        "definition": "FIT 21.223.0 recordMesgs.motorPower",
        "source": "GarminSample.attributes.motorPower",
        "nullable": true
      },
      {
        "id": "verticalRatio",
        "type": "number",
        "unit": "percent",
        "definition": "FIT 21.223.0 recordMesgs.verticalRatio",
        "source": "GarminSample.attributes.verticalRatio",
        "nullable": true
      },
      {
        "id": "stanceTimeBalance",
        "type": "number",
        "unit": "percent",
        "definition": "FIT 21.223.0 recordMesgs.stanceTimeBalance",
        "source": "GarminSample.attributes.stanceTimeBalance",
        "nullable": true
      },
      {
        "id": "stepLength",
        "type": "number",
        "unit": "mm",
        "definition": "FIT 21.223.0 recordMesgs.stepLength",
        "source": "GarminSample.attributes.stepLength",
        "nullable": true
      },
      {
        "id": "cycleLength16",
        "type": "number",
        "unit": "m",
        "definition": "FIT 21.223.0 recordMesgs.cycleLength16",
        "source": "GarminSample.attributes.cycleLength16",
        "nullable": true
      },
      {
        "id": "absolutePressure",
        "type": "number",
        "unit": "Pa",
        "definition": "FIT 21.223.0 recordMesgs.absolutePressure",
        "source": "GarminSample.attributes.absolutePressure",
        "nullable": true
      },
      {
        "id": "depth",
        "type": "number",
        "unit": "m",
        "definition": "FIT 21.223.0 recordMesgs.depth",
        "source": "GarminSample.attributes.depth",
        "nullable": true
      },
      {
        "id": "nextStopDepth",
        "type": "number",
        "unit": "m",
        "definition": "FIT 21.223.0 recordMesgs.nextStopDepth",
        "source": "GarminSample.attributes.nextStopDepth",
        "nullable": true
      },
      {
        "id": "nextStopTime",
        "type": "number",
        "unit": "s",
        "definition": "FIT 21.223.0 recordMesgs.nextStopTime",
        "source": "GarminSample.attributes.nextStopTime",
        "nullable": true
      },
      {
        "id": "timeToSurface",
        "type": "number",
        "unit": "s",
        "definition": "FIT 21.223.0 recordMesgs.timeToSurface",
        "source": "GarminSample.attributes.timeToSurface",
        "nullable": true
      },
      {
        "id": "ndlTime",
        "type": "number",
        "unit": "s",
        "definition": "FIT 21.223.0 recordMesgs.ndlTime",
        "source": "GarminSample.attributes.ndlTime",
        "nullable": true
      },
      {
        "id": "cnsLoad",
        "type": "number",
        "unit": "percent",
        "definition": "FIT 21.223.0 recordMesgs.cnsLoad",
        "source": "GarminSample.attributes.cnsLoad",
        "nullable": true
      },
      {
        "id": "n2Load",
        "type": "number",
        "unit": "percent",
        "definition": "FIT 21.223.0 recordMesgs.n2Load",
        "source": "GarminSample.attributes.n2Load",
        "nullable": true
      },
      {
        "id": "respirationRate",
        "type": "number",
        "unit": "s",
        "definition": "FIT 21.223.0 recordMesgs.respirationRate",
        "source": "GarminSample.attributes.respirationRate",
        "nullable": true
      },
      {
        "id": "enhancedRespirationRate",
        "type": "number",
        "unit": "Breaths/min",
        "definition": "FIT 21.223.0 recordMesgs.enhancedRespirationRate",
        "source": "GarminSample.attributes.enhancedRespirationRate",
        "nullable": true
      },
      {
        "id": "grit",
        "type": "number",
        "unit": null,
        "definition": "FIT 21.223.0 recordMesgs.grit",
        "source": "GarminSample.attributes.grit",
        "nullable": true
      },
      {
        "id": "flow",
        "type": "number",
        "unit": null,
        "definition": "FIT 21.223.0 recordMesgs.flow",
        "source": "GarminSample.attributes.flow",
        "nullable": true
      },
      {
        "id": "currentStress",
        "type": "number",
        "unit": null,
        "definition": "FIT 21.223.0 recordMesgs.currentStress",
        "source": "GarminSample.attributes.currentStress",
        "nullable": true
      },
      {
        "id": "ebikeTravelRange",
        "type": "number",
        "unit": "km",
        "definition": "FIT 21.223.0 recordMesgs.ebikeTravelRange",
        "source": "GarminSample.attributes.ebikeTravelRange",
        "nullable": true
      },
      {
        "id": "ebikeBatteryLevel",
        "type": "number",
        "unit": "percent",
        "definition": "FIT 21.223.0 recordMesgs.ebikeBatteryLevel",
        "source": "GarminSample.attributes.ebikeBatteryLevel",
        "nullable": true
      },
      {
        "id": "ebikeAssistMode",
        "type": "number",
        "unit": "depends on sensor",
        "definition": "FIT 21.223.0 recordMesgs.ebikeAssistMode",
        "source": "GarminSample.attributes.ebikeAssistMode",
        "nullable": true
      },
      {
        "id": "ebikeAssistLevelPercent",
        "type": "number",
        "unit": "percent",
        "definition": "FIT 21.223.0 recordMesgs.ebikeAssistLevelPercent",
        "source": "GarminSample.attributes.ebikeAssistLevelPercent",
        "nullable": true
      },
      {
        "id": "airTimeRemaining",
        "type": "number",
        "unit": "s",
        "definition": "FIT 21.223.0 recordMesgs.airTimeRemaining",
        "source": "GarminSample.attributes.airTimeRemaining",
        "nullable": true
      },
      {
        "id": "pressureSac",
        "type": "number",
        "unit": "bar/min",
        "definition": "FIT 21.223.0 recordMesgs.pressureSac",
        "source": "GarminSample.attributes.pressureSac",
        "nullable": true
      },
      {
        "id": "volumeSac",
        "type": "number",
        "unit": "L/min",
        "definition": "FIT 21.223.0 recordMesgs.volumeSac",
        "source": "GarminSample.attributes.volumeSac",
        "nullable": true
      },
      {
        "id": "rmv",
        "type": "number",
        "unit": "L/min",
        "definition": "FIT 21.223.0 recordMesgs.rmv",
        "source": "GarminSample.attributes.rmv",
        "nullable": true
      },
      {
        "id": "ascentRate",
        "type": "number",
        "unit": "m/s",
        "definition": "FIT 21.223.0 recordMesgs.ascentRate",
        "source": "GarminSample.attributes.ascentRate",
        "nullable": true
      },
      {
        "id": "po2",
        "type": "number",
        "unit": "percent",
        "definition": "FIT 21.223.0 recordMesgs.po2",
        "source": "GarminSample.attributes.po2",
        "nullable": true
      },
      {
        "id": "coreTemperature",
        "type": "number",
        "unit": "°C",
        "definition": "FIT 21.223.0 recordMesgs.coreTemperature",
        "source": "GarminSample.attributes.coreTemperature",
        "nullable": true
      },
      {
        "id": "leftRightBalance",
        "type": "string",
        "unit": null,
        "definition": "FIT 21.223.0 recordMesgs.leftRightBalance; SDK provider code or decoded label; encoded semantics; do not interpret as physical units",
        "source": "GarminSample.attributes.leftRightBalance",
        "nullable": true
      }
    ]
  },
  "fit_samples_arrays": {
    "series": "recordMesgs",
    "indexed": true,
    "fields": [
      {
        "id": "element_index",
        "type": "integer",
        "unit": "count",
        "definition": "Zero-based index within each original array; no alignment between unrelated arrays is inferred.",
        "source": "GarminSample.attributes array index",
        "nullable": false
      },
      {
        "id": "speed1s",
        "type": "number",
        "unit": "m/s",
        "definition": "FIT 21.223.0 recordMesgs.speed1s at the original array index",
        "source": "GarminSample.attributes.speed1s",
        "nullable": true
      },
      {
        "id": "leftPowerPhase",
        "type": "number",
        "unit": "degrees",
        "definition": "FIT 21.223.0 recordMesgs.leftPowerPhase at the original array index",
        "source": "GarminSample.attributes.leftPowerPhase",
        "nullable": true
      },
      {
        "id": "leftPowerPhasePeak",
        "type": "number",
        "unit": "degrees",
        "definition": "FIT 21.223.0 recordMesgs.leftPowerPhasePeak at the original array index",
        "source": "GarminSample.attributes.leftPowerPhasePeak",
        "nullable": true
      },
      {
        "id": "rightPowerPhase",
        "type": "number",
        "unit": "degrees",
        "definition": "FIT 21.223.0 recordMesgs.rightPowerPhase at the original array index",
        "source": "GarminSample.attributes.rightPowerPhase",
        "nullable": true
      },
      {
        "id": "rightPowerPhasePeak",
        "type": "number",
        "unit": "degrees",
        "definition": "FIT 21.223.0 recordMesgs.rightPowerPhasePeak at the original array index",
        "source": "GarminSample.attributes.rightPowerPhasePeak",
        "nullable": true
      }
    ]
  },
  "fit_events": {
    "series": "eventMesgs",
    "indexed": false,
    "fields": [
      {
        "id": "timestamp",
        "type": "timestamp",
        "unit": "ISO-8601",
        "definition": "FIT 21.223.0 eventMesgs.timestamp",
        "source": "GarminSample.attributes.timestamp",
        "nullable": true
      },
      {
        "id": "event",
        "type": "string",
        "unit": null,
        "definition": "FIT 21.223.0 eventMesgs.event; provider code, not an inferred label",
        "source": "GarminSample.attributes.event",
        "nullable": true
      },
      {
        "id": "eventType",
        "type": "string",
        "unit": null,
        "definition": "FIT 21.223.0 eventMesgs.eventType; provider code, not an inferred label",
        "source": "GarminSample.attributes.eventType",
        "nullable": true
      },
      {
        "id": "batteryLevel",
        "type": "number",
        "unit": "V",
        "definition": "FIT 21.223.0 eventMesgs.batteryLevel (expanded subfield of data)",
        "source": "GarminSample.attributes.batteryLevel",
        "nullable": true
      },
      {
        "id": "virtualPartnerSpeed",
        "type": "number",
        "unit": "m/s",
        "definition": "FIT 21.223.0 eventMesgs.virtualPartnerSpeed (expanded subfield of data)",
        "source": "GarminSample.attributes.virtualPartnerSpeed",
        "nullable": true
      },
      {
        "id": "hrHighAlert",
        "type": "number",
        "unit": "bpm",
        "definition": "FIT 21.223.0 eventMesgs.hrHighAlert (expanded subfield of data)",
        "source": "GarminSample.attributes.hrHighAlert",
        "nullable": true
      },
      {
        "id": "hrLowAlert",
        "type": "number",
        "unit": "bpm",
        "definition": "FIT 21.223.0 eventMesgs.hrLowAlert (expanded subfield of data)",
        "source": "GarminSample.attributes.hrLowAlert",
        "nullable": true
      },
      {
        "id": "speedHighAlert",
        "type": "number",
        "unit": "m/s",
        "definition": "FIT 21.223.0 eventMesgs.speedHighAlert (expanded subfield of data)",
        "source": "GarminSample.attributes.speedHighAlert",
        "nullable": true
      },
      {
        "id": "speedLowAlert",
        "type": "number",
        "unit": "m/s",
        "definition": "FIT 21.223.0 eventMesgs.speedLowAlert (expanded subfield of data)",
        "source": "GarminSample.attributes.speedLowAlert",
        "nullable": true
      },
      {
        "id": "cadHighAlert",
        "type": "number",
        "unit": "rpm",
        "definition": "FIT 21.223.0 eventMesgs.cadHighAlert (expanded subfield of data)",
        "source": "GarminSample.attributes.cadHighAlert",
        "nullable": true
      },
      {
        "id": "cadLowAlert",
        "type": "number",
        "unit": "rpm",
        "definition": "FIT 21.223.0 eventMesgs.cadLowAlert (expanded subfield of data)",
        "source": "GarminSample.attributes.cadLowAlert",
        "nullable": true
      },
      {
        "id": "powerHighAlert",
        "type": "number",
        "unit": "W",
        "definition": "FIT 21.223.0 eventMesgs.powerHighAlert (expanded subfield of data)",
        "source": "GarminSample.attributes.powerHighAlert",
        "nullable": true
      },
      {
        "id": "powerLowAlert",
        "type": "number",
        "unit": "W",
        "definition": "FIT 21.223.0 eventMesgs.powerLowAlert (expanded subfield of data)",
        "source": "GarminSample.attributes.powerLowAlert",
        "nullable": true
      },
      {
        "id": "timeDurationAlert",
        "type": "number",
        "unit": "s",
        "definition": "FIT 21.223.0 eventMesgs.timeDurationAlert (expanded subfield of data)",
        "source": "GarminSample.attributes.timeDurationAlert",
        "nullable": true
      },
      {
        "id": "distanceDurationAlert",
        "type": "number",
        "unit": "m",
        "definition": "FIT 21.223.0 eventMesgs.distanceDurationAlert (expanded subfield of data)",
        "source": "GarminSample.attributes.distanceDurationAlert",
        "nullable": true
      },
      {
        "id": "calorieDurationAlert",
        "type": "number",
        "unit": "calories",
        "definition": "FIT 21.223.0 eventMesgs.calorieDurationAlert (expanded subfield of data)",
        "source": "GarminSample.attributes.calorieDurationAlert",
        "nullable": true
      },
      {
        "id": "autoActivityDetectDuration",
        "type": "number",
        "unit": "min",
        "definition": "FIT 21.223.0 eventMesgs.autoActivityDetectDuration (expanded subfield of data)",
        "source": "GarminSample.attributes.autoActivityDetectDuration",
        "nullable": true
      },
      {
        "id": "score",
        "type": "number",
        "unit": null,
        "definition": "FIT 21.223.0 eventMesgs.score",
        "source": "GarminSample.attributes.score",
        "nullable": true
      },
      {
        "id": "opponentScore",
        "type": "number",
        "unit": null,
        "definition": "FIT 21.223.0 eventMesgs.opponentScore",
        "source": "GarminSample.attributes.opponentScore",
        "nullable": true
      },
      {
        "id": "frontGearNum",
        "type": "number",
        "unit": null,
        "definition": "FIT 21.223.0 eventMesgs.frontGearNum",
        "source": "GarminSample.attributes.frontGearNum",
        "nullable": true
      },
      {
        "id": "frontGear",
        "type": "number",
        "unit": null,
        "definition": "FIT 21.223.0 eventMesgs.frontGear",
        "source": "GarminSample.attributes.frontGear",
        "nullable": true
      },
      {
        "id": "rearGearNum",
        "type": "number",
        "unit": null,
        "definition": "FIT 21.223.0 eventMesgs.rearGearNum",
        "source": "GarminSample.attributes.rearGearNum",
        "nullable": true
      },
      {
        "id": "rearGear",
        "type": "number",
        "unit": null,
        "definition": "FIT 21.223.0 eventMesgs.rearGear",
        "source": "GarminSample.attributes.rearGear",
        "nullable": true
      },
      {
        "id": "activityType",
        "type": "string",
        "unit": null,
        "definition": "FIT 21.223.0 eventMesgs.activityType; provider code, not an inferred label",
        "source": "GarminSample.attributes.activityType",
        "nullable": true
      },
      {
        "id": "startTimestamp",
        "type": "timestamp",
        "unit": "ISO-8601",
        "definition": "FIT 21.223.0 eventMesgs.startTimestamp",
        "source": "GarminSample.attributes.startTimestamp",
        "nullable": true
      },
      {
        "id": "autoActivityDetectStartTimestamp",
        "type": "timestamp",
        "unit": "ISO-8601",
        "definition": "FIT 21.223.0 eventMesgs.autoActivityDetectStartTimestamp (expanded subfield of startTimestamp)",
        "source": "GarminSample.attributes.autoActivityDetectStartTimestamp",
        "nullable": true
      },
      {
        "id": "radarThreatCount",
        "type": "number",
        "unit": null,
        "definition": "FIT 21.223.0 eventMesgs.radarThreatCount",
        "source": "GarminSample.attributes.radarThreatCount",
        "nullable": true
      },
      {
        "id": "radarThreatAvgApproachSpeed",
        "type": "number",
        "unit": "m/s",
        "definition": "FIT 21.223.0 eventMesgs.radarThreatAvgApproachSpeed",
        "source": "GarminSample.attributes.radarThreatAvgApproachSpeed",
        "nullable": true
      },
      {
        "id": "radarThreatMaxApproachSpeed",
        "type": "number",
        "unit": "m/s",
        "definition": "FIT 21.223.0 eventMesgs.radarThreatMaxApproachSpeed",
        "source": "GarminSample.attributes.radarThreatMaxApproachSpeed",
        "nullable": true
      },
      {
        "id": "timerTrigger",
        "type": "string",
        "unit": null,
        "definition": "FIT 21.223.0 eventMesgs.timerTrigger (expanded subfield of data); SDK provider code or decoded label",
        "source": "GarminSample.attributes.timerTrigger",
        "nullable": true
      },
      {
        "id": "fitnessEquipmentState",
        "type": "string",
        "unit": null,
        "definition": "FIT 21.223.0 eventMesgs.fitnessEquipmentState (expanded subfield of data); SDK provider code or decoded label",
        "source": "GarminSample.attributes.fitnessEquipmentState",
        "nullable": true
      },
      {
        "id": "riderPosition",
        "type": "string",
        "unit": null,
        "definition": "FIT 21.223.0 eventMesgs.riderPosition (expanded subfield of data); SDK provider code or decoded label",
        "source": "GarminSample.attributes.riderPosition",
        "nullable": true
      },
      {
        "id": "commTimeout",
        "type": "string",
        "unit": null,
        "definition": "FIT 21.223.0 eventMesgs.commTimeout (expanded subfield of data); SDK provider code or decoded label",
        "source": "GarminSample.attributes.commTimeout",
        "nullable": true
      },
      {
        "id": "diveAlert",
        "type": "string",
        "unit": null,
        "definition": "FIT 21.223.0 eventMesgs.diveAlert (expanded subfield of data); SDK provider code or decoded label",
        "source": "GarminSample.attributes.diveAlert",
        "nullable": true
      },
      {
        "id": "radarThreatLevelMax",
        "type": "string",
        "unit": null,
        "definition": "FIT 21.223.0 eventMesgs.radarThreatLevelMax; SDK provider code or decoded label",
        "source": "GarminSample.attributes.radarThreatLevelMax",
        "nullable": true
      }
    ]
  },
  "fit_sets": {
    "series": "setMesgs",
    "indexed": false,
    "fields": [
      {
        "id": "timestamp",
        "type": "timestamp",
        "unit": "ISO-8601",
        "definition": "FIT 21.223.0 setMesgs.timestamp",
        "source": "GarminSample.attributes.timestamp",
        "nullable": true
      },
      {
        "id": "duration",
        "type": "number",
        "unit": "s",
        "definition": "FIT 21.223.0 setMesgs.duration",
        "source": "GarminSample.attributes.duration",
        "nullable": true
      },
      {
        "id": "repetitions",
        "type": "number",
        "unit": null,
        "definition": "FIT 21.223.0 setMesgs.repetitions",
        "source": "GarminSample.attributes.repetitions",
        "nullable": true
      },
      {
        "id": "weight",
        "type": "number",
        "unit": "kg",
        "definition": "FIT 21.223.0 setMesgs.weight",
        "source": "GarminSample.attributes.weight",
        "nullable": true
      },
      {
        "id": "setType",
        "type": "string",
        "unit": null,
        "definition": "FIT 21.223.0 setMesgs.setType; provider code, not an inferred label",
        "source": "GarminSample.attributes.setType",
        "nullable": true
      },
      {
        "id": "startTime",
        "type": "timestamp",
        "unit": "ISO-8601",
        "definition": "FIT 21.223.0 setMesgs.startTime",
        "source": "GarminSample.attributes.startTime",
        "nullable": true
      },
      {
        "id": "weightDisplayUnit",
        "type": "string",
        "unit": null,
        "definition": "FIT 21.223.0 setMesgs.weightDisplayUnit; provider code, not an inferred label",
        "source": "GarminSample.attributes.weightDisplayUnit",
        "nullable": true
      }
    ]
  },
  "fit_sets_arrays": {
    "series": "setMesgs",
    "indexed": true,
    "fields": [
      {
        "id": "element_index",
        "type": "integer",
        "unit": "count",
        "definition": "Zero-based index within each original array; no alignment between unrelated arrays is inferred.",
        "source": "GarminSample.attributes array index",
        "nullable": false
      },
      {
        "id": "category",
        "type": "string",
        "unit": null,
        "definition": "FIT 21.223.0 setMesgs.category at the original array index; provider code, not an inferred label",
        "source": "GarminSample.attributes.category",
        "nullable": true
      },
      {
        "id": "categorySubtype",
        "type": "number",
        "unit": null,
        "definition": "FIT 21.223.0 setMesgs.categorySubtype at the original array index",
        "source": "GarminSample.attributes.categorySubtype",
        "nullable": true
      }
    ]
  },
  "fit_jumps": {
    "series": "jumpMesgs",
    "indexed": false,
    "fields": [
      {
        "id": "timestamp",
        "type": "timestamp",
        "unit": "ISO-8601",
        "definition": "FIT 21.223.0 jumpMesgs.timestamp",
        "source": "GarminSample.attributes.timestamp",
        "nullable": true
      },
      {
        "id": "distance",
        "type": "number",
        "unit": "m",
        "definition": "FIT 21.223.0 jumpMesgs.distance",
        "source": "GarminSample.attributes.distance",
        "nullable": true
      },
      {
        "id": "height",
        "type": "number",
        "unit": "m",
        "definition": "FIT 21.223.0 jumpMesgs.height",
        "source": "GarminSample.attributes.height",
        "nullable": true
      },
      {
        "id": "rotations",
        "type": "number",
        "unit": null,
        "definition": "FIT 21.223.0 jumpMesgs.rotations",
        "source": "GarminSample.attributes.rotations",
        "nullable": true
      },
      {
        "id": "hangTime",
        "type": "number",
        "unit": "s",
        "definition": "FIT 21.223.0 jumpMesgs.hangTime",
        "source": "GarminSample.attributes.hangTime",
        "nullable": true
      },
      {
        "id": "score",
        "type": "number",
        "unit": null,
        "definition": "FIT 21.223.0 jumpMesgs.score",
        "source": "GarminSample.attributes.score",
        "nullable": true
      },
      {
        "id": "speed",
        "type": "number",
        "unit": "m/s",
        "definition": "FIT 21.223.0 jumpMesgs.speed",
        "source": "GarminSample.attributes.speed",
        "nullable": true
      },
      {
        "id": "enhancedSpeed",
        "type": "number",
        "unit": "m/s",
        "definition": "FIT 21.223.0 jumpMesgs.enhancedSpeed",
        "source": "GarminSample.attributes.enhancedSpeed",
        "nullable": true
      }
    ]
  },
  "fit_splits": {
    "series": "splitMesgs",
    "indexed": false,
    "fields": [
      {
        "id": "timestamp",
        "type": "timestamp",
        "unit": "ISO-8601",
        "definition": "FIT 21.223.0 splitMesgs.timestamp",
        "source": "GarminSample.attributes.timestamp",
        "nullable": true
      },
      {
        "id": "totalElapsedTime",
        "type": "number",
        "unit": "s",
        "definition": "FIT 21.223.0 splitMesgs.totalElapsedTime",
        "source": "GarminSample.attributes.totalElapsedTime",
        "nullable": true
      },
      {
        "id": "totalTimerTime",
        "type": "number",
        "unit": "s",
        "definition": "FIT 21.223.0 splitMesgs.totalTimerTime",
        "source": "GarminSample.attributes.totalTimerTime",
        "nullable": true
      },
      {
        "id": "totalDistance",
        "type": "number",
        "unit": "m",
        "definition": "FIT 21.223.0 splitMesgs.totalDistance",
        "source": "GarminSample.attributes.totalDistance",
        "nullable": true
      },
      {
        "id": "avgSpeed",
        "type": "number",
        "unit": "m/s",
        "definition": "FIT 21.223.0 splitMesgs.avgSpeed",
        "source": "GarminSample.attributes.avgSpeed",
        "nullable": true
      },
      {
        "id": "startTime",
        "type": "timestamp",
        "unit": "ISO-8601",
        "definition": "FIT 21.223.0 splitMesgs.startTime",
        "source": "GarminSample.attributes.startTime",
        "nullable": true
      },
      {
        "id": "sport",
        "type": "string",
        "unit": null,
        "definition": "FIT 21.223.0 splitMesgs.sport; provider code, not an inferred label",
        "source": "GarminSample.attributes.sport",
        "nullable": true
      },
      {
        "id": "subSport",
        "type": "string",
        "unit": null,
        "definition": "FIT 21.223.0 splitMesgs.subSport; provider code, not an inferred label",
        "source": "GarminSample.attributes.subSport",
        "nullable": true
      },
      {
        "id": "totalAscent",
        "type": "number",
        "unit": "m",
        "definition": "FIT 21.223.0 splitMesgs.totalAscent",
        "source": "GarminSample.attributes.totalAscent",
        "nullable": true
      },
      {
        "id": "totalDescent",
        "type": "number",
        "unit": "m",
        "definition": "FIT 21.223.0 splitMesgs.totalDescent",
        "source": "GarminSample.attributes.totalDescent",
        "nullable": true
      },
      {
        "id": "avgHeartRate",
        "type": "number",
        "unit": "bpm",
        "definition": "FIT 21.223.0 splitMesgs.avgHeartRate",
        "source": "GarminSample.attributes.avgHeartRate",
        "nullable": true
      },
      {
        "id": "maxHeartRate",
        "type": "number",
        "unit": "bpm",
        "definition": "FIT 21.223.0 splitMesgs.maxHeartRate",
        "source": "GarminSample.attributes.maxHeartRate",
        "nullable": true
      },
      {
        "id": "maxSpeed",
        "type": "number",
        "unit": "m/s",
        "definition": "FIT 21.223.0 splitMesgs.maxSpeed",
        "source": "GarminSample.attributes.maxSpeed",
        "nullable": true
      },
      {
        "id": "avgVertSpeed",
        "type": "number",
        "unit": "m/s",
        "definition": "FIT 21.223.0 splitMesgs.avgVertSpeed",
        "source": "GarminSample.attributes.avgVertSpeed",
        "nullable": true
      },
      {
        "id": "endTime",
        "type": "timestamp",
        "unit": "ISO-8601",
        "definition": "FIT 21.223.0 splitMesgs.endTime",
        "source": "GarminSample.attributes.endTime",
        "nullable": true
      },
      {
        "id": "totalCalories",
        "type": "number",
        "unit": "kcal",
        "definition": "FIT 21.223.0 splitMesgs.totalCalories",
        "source": "GarminSample.attributes.totalCalories",
        "nullable": true
      },
      {
        "id": "avgCadence",
        "type": "number",
        "unit": "rpm",
        "definition": "FIT 21.223.0 splitMesgs.avgCadence",
        "source": "GarminSample.attributes.avgCadence",
        "nullable": true
      },
      {
        "id": "avgRunningCadence",
        "type": "number",
        "unit": "strides/min",
        "definition": "FIT 21.223.0 splitMesgs.avgRunningCadence (expanded subfield of avgCadence)",
        "source": "GarminSample.attributes.avgRunningCadence",
        "nullable": true
      },
      {
        "id": "avgSwimmingCadence",
        "type": "number",
        "unit": "strokes/min",
        "definition": "FIT 21.223.0 splitMesgs.avgSwimmingCadence (expanded subfield of avgCadence)",
        "source": "GarminSample.attributes.avgSwimmingCadence",
        "nullable": true
      },
      {
        "id": "avgPaddlesportCadence",
        "type": "number",
        "unit": "strokes/min",
        "definition": "FIT 21.223.0 splitMesgs.avgPaddlesportCadence (expanded subfield of avgCadence)",
        "source": "GarminSample.attributes.avgPaddlesportCadence",
        "nullable": true
      },
      {
        "id": "avgPushCadence",
        "type": "number",
        "unit": "pushes/min",
        "definition": "FIT 21.223.0 splitMesgs.avgPushCadence (expanded subfield of avgCadence)",
        "source": "GarminSample.attributes.avgPushCadence",
        "nullable": true
      },
      {
        "id": "maxCadence",
        "type": "number",
        "unit": "rpm",
        "definition": "FIT 21.223.0 splitMesgs.maxCadence",
        "source": "GarminSample.attributes.maxCadence",
        "nullable": true
      },
      {
        "id": "maxRunningCadence",
        "type": "number",
        "unit": "strides/min",
        "definition": "FIT 21.223.0 splitMesgs.maxRunningCadence (expanded subfield of maxCadence)",
        "source": "GarminSample.attributes.maxRunningCadence",
        "nullable": true
      },
      {
        "id": "maxSwimmingCadence",
        "type": "number",
        "unit": "strokes/min",
        "definition": "FIT 21.223.0 splitMesgs.maxSwimmingCadence (expanded subfield of maxCadence)",
        "source": "GarminSample.attributes.maxSwimmingCadence",
        "nullable": true
      },
      {
        "id": "maxPaddlesportCadence",
        "type": "number",
        "unit": "strokes/min",
        "definition": "FIT 21.223.0 splitMesgs.maxPaddlesportCadence (expanded subfield of maxCadence)",
        "source": "GarminSample.attributes.maxPaddlesportCadence",
        "nullable": true
      },
      {
        "id": "maxPushCadence",
        "type": "number",
        "unit": "pushes/min",
        "definition": "FIT 21.223.0 splitMesgs.maxPushCadence (expanded subfield of maxCadence)",
        "source": "GarminSample.attributes.maxPushCadence",
        "nullable": true
      },
      {
        "id": "totalCycles",
        "type": "number",
        "unit": "cycles",
        "definition": "FIT 21.223.0 splitMesgs.totalCycles",
        "source": "GarminSample.attributes.totalCycles",
        "nullable": true
      },
      {
        "id": "totalStrides",
        "type": "number",
        "unit": "strides",
        "definition": "FIT 21.223.0 splitMesgs.totalStrides (expanded subfield of totalCycles)",
        "source": "GarminSample.attributes.totalStrides",
        "nullable": true
      },
      {
        "id": "totalStrokes",
        "type": "number",
        "unit": "strokes",
        "definition": "FIT 21.223.0 splitMesgs.totalStrokes (expanded subfield of totalCycles)",
        "source": "GarminSample.attributes.totalStrokes",
        "nullable": true
      },
      {
        "id": "totalReps",
        "type": "number",
        "unit": "reps",
        "definition": "FIT 21.223.0 splitMesgs.totalReps (expanded subfield of totalCycles)",
        "source": "GarminSample.attributes.totalReps",
        "nullable": true
      },
      {
        "id": "totalPushes",
        "type": "number",
        "unit": "pushes",
        "definition": "FIT 21.223.0 splitMesgs.totalPushes (expanded subfield of totalCycles)",
        "source": "GarminSample.attributes.totalPushes",
        "nullable": true
      },
      {
        "id": "avgTemperature",
        "type": "number",
        "unit": "°C",
        "definition": "FIT 21.223.0 splitMesgs.avgTemperature",
        "source": "GarminSample.attributes.avgTemperature",
        "nullable": true
      },
      {
        "id": "maxTemperature",
        "type": "number",
        "unit": "°C",
        "definition": "FIT 21.223.0 splitMesgs.maxTemperature",
        "source": "GarminSample.attributes.maxTemperature",
        "nullable": true
      },
      {
        "id": "minTemperature",
        "type": "number",
        "unit": "°C",
        "definition": "FIT 21.223.0 splitMesgs.minTemperature",
        "source": "GarminSample.attributes.minTemperature",
        "nullable": true
      },
      {
        "id": "avgVerticalOscillation",
        "type": "number",
        "unit": "mm",
        "definition": "FIT 21.223.0 splitMesgs.avgVerticalOscillation",
        "source": "GarminSample.attributes.avgVerticalOscillation",
        "nullable": true
      },
      {
        "id": "avgVerticalRatio",
        "type": "number",
        "unit": "percent",
        "definition": "FIT 21.223.0 splitMesgs.avgVerticalRatio",
        "source": "GarminSample.attributes.avgVerticalRatio",
        "nullable": true
      },
      {
        "id": "avgStanceTime",
        "type": "number",
        "unit": "ms",
        "definition": "FIT 21.223.0 splitMesgs.avgStanceTime",
        "source": "GarminSample.attributes.avgStanceTime",
        "nullable": true
      },
      {
        "id": "avgStanceTimeBalance",
        "type": "number",
        "unit": "percent",
        "definition": "FIT 21.223.0 splitMesgs.avgStanceTimeBalance",
        "source": "GarminSample.attributes.avgStanceTimeBalance",
        "nullable": true
      },
      {
        "id": "avgStepLength",
        "type": "number",
        "unit": "mm",
        "definition": "FIT 21.223.0 splitMesgs.avgStepLength",
        "source": "GarminSample.attributes.avgStepLength",
        "nullable": true
      },
      {
        "id": "avgPower",
        "type": "number",
        "unit": "W",
        "definition": "FIT 21.223.0 splitMesgs.avgPower",
        "source": "GarminSample.attributes.avgPower",
        "nullable": true
      },
      {
        "id": "maxPower",
        "type": "number",
        "unit": "W",
        "definition": "FIT 21.223.0 splitMesgs.maxPower",
        "source": "GarminSample.attributes.maxPower",
        "nullable": true
      },
      {
        "id": "normalizedPower",
        "type": "number",
        "unit": "W",
        "definition": "FIT 21.223.0 splitMesgs.normalizedPower",
        "source": "GarminSample.attributes.normalizedPower",
        "nullable": true
      },
      {
        "id": "timeStanding",
        "type": "number",
        "unit": "s",
        "definition": "FIT 21.223.0 splitMesgs.timeStanding",
        "source": "GarminSample.attributes.timeStanding",
        "nullable": true
      },
      {
        "id": "avgLeftPco",
        "type": "number",
        "unit": "mm",
        "definition": "FIT 21.223.0 splitMesgs.avgLeftPco",
        "source": "GarminSample.attributes.avgLeftPco",
        "nullable": true
      },
      {
        "id": "avgRightPco",
        "type": "number",
        "unit": "mm",
        "definition": "FIT 21.223.0 splitMesgs.avgRightPco",
        "source": "GarminSample.attributes.avgRightPco",
        "nullable": true
      },
      {
        "id": "avgLeftTorqueEffectiveness",
        "type": "number",
        "unit": "percent",
        "definition": "FIT 21.223.0 splitMesgs.avgLeftTorqueEffectiveness",
        "source": "GarminSample.attributes.avgLeftTorqueEffectiveness",
        "nullable": true
      },
      {
        "id": "avgRightTorqueEffectiveness",
        "type": "number",
        "unit": "percent",
        "definition": "FIT 21.223.0 splitMesgs.avgRightTorqueEffectiveness",
        "source": "GarminSample.attributes.avgRightTorqueEffectiveness",
        "nullable": true
      },
      {
        "id": "avgLeftPedalSmoothness",
        "type": "number",
        "unit": "percent",
        "definition": "FIT 21.223.0 splitMesgs.avgLeftPedalSmoothness",
        "source": "GarminSample.attributes.avgLeftPedalSmoothness",
        "nullable": true
      },
      {
        "id": "avgRightPedalSmoothness",
        "type": "number",
        "unit": "percent",
        "definition": "FIT 21.223.0 splitMesgs.avgRightPedalSmoothness",
        "source": "GarminSample.attributes.avgRightPedalSmoothness",
        "nullable": true
      },
      {
        "id": "avgCombinedPedalSmoothness",
        "type": "number",
        "unit": "percent",
        "definition": "FIT 21.223.0 splitMesgs.avgCombinedPedalSmoothness",
        "source": "GarminSample.attributes.avgCombinedPedalSmoothness",
        "nullable": true
      },
      {
        "id": "avgFlow",
        "type": "number",
        "unit": "Flow",
        "definition": "FIT 21.223.0 splitMesgs.avgFlow",
        "source": "GarminSample.attributes.avgFlow",
        "nullable": true
      },
      {
        "id": "totalGrit",
        "type": "number",
        "unit": "kGrit",
        "definition": "FIT 21.223.0 splitMesgs.totalGrit",
        "source": "GarminSample.attributes.totalGrit",
        "nullable": true
      },
      {
        "id": "swimStroke",
        "type": "string",
        "unit": null,
        "definition": "FIT 21.223.0 splitMesgs.swimStroke; provider code, not an inferred label",
        "source": "GarminSample.attributes.swimStroke",
        "nullable": true
      },
      {
        "id": "numActiveLengths",
        "type": "number",
        "unit": "lengths",
        "definition": "FIT 21.223.0 splitMesgs.numActiveLengths",
        "source": "GarminSample.attributes.numActiveLengths",
        "nullable": true
      },
      {
        "id": "avgSwolf",
        "type": "number",
        "unit": null,
        "definition": "FIT 21.223.0 splitMesgs.avgSwolf",
        "source": "GarminSample.attributes.avgSwolf",
        "nullable": true
      },
      {
        "id": "avgStrokeDistance",
        "type": "number",
        "unit": "m",
        "definition": "FIT 21.223.0 splitMesgs.avgStrokeDistance",
        "source": "GarminSample.attributes.avgStrokeDistance",
        "nullable": true
      },
      {
        "id": "avgStrokesPerLength",
        "type": "number",
        "unit": "strokes / length",
        "definition": "FIT 21.223.0 splitMesgs.avgStrokesPerLength",
        "source": "GarminSample.attributes.avgStrokesPerLength",
        "nullable": true
      },
      {
        "id": "firstLapIndex",
        "type": "number",
        "unit": null,
        "definition": "FIT 21.223.0 splitMesgs.firstLapIndex",
        "source": "GarminSample.attributes.firstLapIndex",
        "nullable": true
      },
      {
        "id": "numLaps",
        "type": "number",
        "unit": null,
        "definition": "FIT 21.223.0 splitMesgs.numLaps",
        "source": "GarminSample.attributes.numLaps",
        "nullable": true
      },
      {
        "id": "climbGradeValue",
        "type": "number",
        "unit": null,
        "definition": "FIT 21.223.0 splitMesgs.climbGradeValue",
        "source": "GarminSample.attributes.climbGradeValue",
        "nullable": true
      },
      {
        "id": "numFalls",
        "type": "number",
        "unit": null,
        "definition": "FIT 21.223.0 splitMesgs.numFalls",
        "source": "GarminSample.attributes.numFalls",
        "nullable": true
      },
      {
        "id": "startElevation",
        "type": "number",
        "unit": "m",
        "definition": "FIT 21.223.0 splitMesgs.startElevation",
        "source": "GarminSample.attributes.startElevation",
        "nullable": true
      },
      {
        "id": "activeTime",
        "type": "number",
        "unit": "s",
        "definition": "FIT 21.223.0 splitMesgs.activeTime",
        "source": "GarminSample.attributes.activeTime",
        "nullable": true
      },
      {
        "id": "metabolicCalories",
        "type": "number",
        "unit": "kcal",
        "definition": "FIT 21.223.0 splitMesgs.metabolicCalories",
        "source": "GarminSample.attributes.metabolicCalories",
        "nullable": true
      },
      {
        "id": "totalFractionalAscent",
        "type": "number",
        "unit": "m",
        "definition": "FIT 21.223.0 splitMesgs.totalFractionalAscent",
        "source": "GarminSample.attributes.totalFractionalAscent",
        "nullable": true
      },
      {
        "id": "totalFractionalDescent",
        "type": "number",
        "unit": "m",
        "definition": "FIT 21.223.0 splitMesgs.totalFractionalDescent",
        "source": "GarminSample.attributes.totalFractionalDescent",
        "nullable": true
      },
      {
        "id": "avgGrade",
        "type": "number",
        "unit": "%",
        "definition": "FIT 21.223.0 splitMesgs.avgGrade",
        "source": "GarminSample.attributes.avgGrade",
        "nullable": true
      },
      {
        "id": "maxGrade",
        "type": "number",
        "unit": "%",
        "definition": "FIT 21.223.0 splitMesgs.maxGrade",
        "source": "GarminSample.attributes.maxGrade",
        "nullable": true
      },
      {
        "id": "minCadence",
        "type": "number",
        "unit": "rpm",
        "definition": "FIT 21.223.0 splitMesgs.minCadence",
        "source": "GarminSample.attributes.minCadence",
        "nullable": true
      },
      {
        "id": "minRunningCadence",
        "type": "number",
        "unit": "strides/min",
        "definition": "FIT 21.223.0 splitMesgs.minRunningCadence (expanded subfield of minCadence)",
        "source": "GarminSample.attributes.minRunningCadence",
        "nullable": true
      },
      {
        "id": "minSwimmingCadence",
        "type": "number",
        "unit": "strokes/min",
        "definition": "FIT 21.223.0 splitMesgs.minSwimmingCadence (expanded subfield of minCadence)",
        "source": "GarminSample.attributes.minSwimmingCadence",
        "nullable": true
      },
      {
        "id": "minPaddlesportCadence",
        "type": "number",
        "unit": "strokes/min",
        "definition": "FIT 21.223.0 splitMesgs.minPaddlesportCadence (expanded subfield of minCadence)",
        "source": "GarminSample.attributes.minPaddlesportCadence",
        "nullable": true
      },
      {
        "id": "minPushCadence",
        "type": "number",
        "unit": "pushes/min",
        "definition": "FIT 21.223.0 splitMesgs.minPushCadence (expanded subfield of minCadence)",
        "source": "GarminSample.attributes.minPushCadence",
        "nullable": true
      },
      {
        "id": "avgGradeAdjustedSpeed",
        "type": "number",
        "unit": "m/s",
        "definition": "FIT 21.223.0 splitMesgs.avgGradeAdjustedSpeed",
        "source": "GarminSample.attributes.avgGradeAdjustedSpeed",
        "nullable": true
      },
      {
        "id": "avgStress",
        "type": "number",
        "unit": null,
        "definition": "FIT 21.223.0 splitMesgs.avgStress",
        "source": "GarminSample.attributes.avgStress",
        "nullable": true
      },
      {
        "id": "avgVam",
        "type": "number",
        "unit": "m/s",
        "definition": "FIT 21.223.0 splitMesgs.avgVam",
        "source": "GarminSample.attributes.avgVam",
        "nullable": true
      },
      {
        "id": "jumpCount",
        "type": "number",
        "unit": null,
        "definition": "FIT 21.223.0 splitMesgs.jumpCount",
        "source": "GarminSample.attributes.jumpCount",
        "nullable": true
      },
      {
        "id": "totalMovingTime",
        "type": "number",
        "unit": "s",
        "definition": "FIT 21.223.0 splitMesgs.totalMovingTime",
        "source": "GarminSample.attributes.totalMovingTime",
        "nullable": true
      },
      {
        "id": "avgAscentRate",
        "type": "number",
        "unit": "m/s",
        "definition": "FIT 21.223.0 splitMesgs.avgAscentRate",
        "source": "GarminSample.attributes.avgAscentRate",
        "nullable": true
      },
      {
        "id": "maxAscentRate",
        "type": "number",
        "unit": "m/s",
        "definition": "FIT 21.223.0 splitMesgs.maxAscentRate",
        "source": "GarminSample.attributes.maxAscentRate",
        "nullable": true
      },
      {
        "id": "avgDescentRate",
        "type": "number",
        "unit": "m/s",
        "definition": "FIT 21.223.0 splitMesgs.avgDescentRate",
        "source": "GarminSample.attributes.avgDescentRate",
        "nullable": true
      },
      {
        "id": "maxDescentRate",
        "type": "number",
        "unit": "m/s",
        "definition": "FIT 21.223.0 splitMesgs.maxDescentRate",
        "source": "GarminSample.attributes.maxDescentRate",
        "nullable": true
      },
      {
        "id": "totalAscentTime",
        "type": "number",
        "unit": "s",
        "definition": "FIT 21.223.0 splitMesgs.totalAscentTime",
        "source": "GarminSample.attributes.totalAscentTime",
        "nullable": true
      },
      {
        "id": "totalDescentTime",
        "type": "number",
        "unit": "s",
        "definition": "FIT 21.223.0 splitMesgs.totalDescentTime",
        "source": "GarminSample.attributes.totalDescentTime",
        "nullable": true
      },
      {
        "id": "totalHangTime",
        "type": "number",
        "unit": "s",
        "definition": "FIT 21.223.0 splitMesgs.totalHangTime",
        "source": "GarminSample.attributes.totalHangTime",
        "nullable": true
      },
      {
        "id": "avgDepth",
        "type": "number",
        "unit": "m",
        "definition": "FIT 21.223.0 splitMesgs.avgDepth",
        "source": "GarminSample.attributes.avgDepth",
        "nullable": true
      },
      {
        "id": "maxDepth",
        "type": "number",
        "unit": "m",
        "definition": "FIT 21.223.0 splitMesgs.maxDepth",
        "source": "GarminSample.attributes.maxDepth",
        "nullable": true
      },
      {
        "id": "minHeartRate",
        "type": "number",
        "unit": "bpm",
        "definition": "FIT 21.223.0 splitMesgs.minHeartRate",
        "source": "GarminSample.attributes.minHeartRate",
        "nullable": true
      },
      {
        "id": "surfaceInterval",
        "type": "number",
        "unit": "s",
        "definition": "FIT 21.223.0 splitMesgs.surfaceInterval",
        "source": "GarminSample.attributes.surfaceInterval",
        "nullable": true
      },
      {
        "id": "totalFractionalCycles",
        "type": "number",
        "unit": "cycles",
        "definition": "FIT 21.223.0 splitMesgs.totalFractionalCycles",
        "source": "GarminSample.attributes.totalFractionalCycles",
        "nullable": true
      },
      {
        "id": "avgStanceTimePercent",
        "type": "number",
        "unit": "percent",
        "definition": "FIT 21.223.0 splitMesgs.avgStanceTimePercent",
        "source": "GarminSample.attributes.avgStanceTimePercent",
        "nullable": true
      },
      {
        "id": "totalAnaerobicTrainingEffect",
        "type": "number",
        "unit": null,
        "definition": "FIT 21.223.0 splitMesgs.totalAnaerobicTrainingEffect",
        "source": "GarminSample.attributes.totalAnaerobicTrainingEffect",
        "nullable": true
      },
      {
        "id": "frontGearShiftCount",
        "type": "number",
        "unit": null,
        "definition": "FIT 21.223.0 splitMesgs.frontGearShiftCount",
        "source": "GarminSample.attributes.frontGearShiftCount",
        "nullable": true
      },
      {
        "id": "rearGearShiftCount",
        "type": "number",
        "unit": null,
        "definition": "FIT 21.223.0 splitMesgs.rearGearShiftCount",
        "source": "GarminSample.attributes.rearGearShiftCount",
        "nullable": true
      },
      {
        "id": "splitType",
        "type": "string",
        "unit": null,
        "definition": "FIT 21.223.0 splitMesgs.splitType; SDK provider code or decoded label",
        "source": "GarminSample.attributes.splitType",
        "nullable": true
      },
      {
        "id": "leftRightBalance",
        "type": "string",
        "unit": null,
        "definition": "FIT 21.223.0 splitMesgs.leftRightBalance; SDK provider code or decoded label; encoded semantics; do not interpret as physical units",
        "source": "GarminSample.attributes.leftRightBalance",
        "nullable": true
      },
      {
        "id": "climbGradingScale",
        "type": "string",
        "unit": null,
        "definition": "FIT 21.223.0 splitMesgs.climbGradingScale; SDK provider code or decoded label",
        "source": "GarminSample.attributes.climbGradingScale",
        "nullable": true
      },
      {
        "id": "climbGradeYds",
        "type": "string",
        "unit": null,
        "definition": "FIT 21.223.0 splitMesgs.climbGradeYds (expanded subfield of climbGradeValue); SDK provider code or decoded label",
        "source": "GarminSample.attributes.climbGradeYds",
        "nullable": true
      },
      {
        "id": "climbGradeUiaa",
        "type": "string",
        "unit": null,
        "definition": "FIT 21.223.0 splitMesgs.climbGradeUiaa (expanded subfield of climbGradeValue); SDK provider code or decoded label",
        "source": "GarminSample.attributes.climbGradeUiaa",
        "nullable": true
      },
      {
        "id": "climbGradeFrench",
        "type": "string",
        "unit": null,
        "definition": "FIT 21.223.0 splitMesgs.climbGradeFrench (expanded subfield of climbGradeValue); SDK provider code or decoded label",
        "source": "GarminSample.attributes.climbGradeFrench",
        "nullable": true
      },
      {
        "id": "climbGradeBritishAdjectival",
        "type": "string",
        "unit": null,
        "definition": "FIT 21.223.0 splitMesgs.climbGradeBritishAdjectival (expanded subfield of climbGradeValue); SDK provider code or decoded label",
        "source": "GarminSample.attributes.climbGradeBritishAdjectival",
        "nullable": true
      },
      {
        "id": "climbGradeBritishTechnical",
        "type": "string",
        "unit": null,
        "definition": "FIT 21.223.0 splitMesgs.climbGradeBritishTechnical (expanded subfield of climbGradeValue); SDK provider code or decoded label",
        "source": "GarminSample.attributes.climbGradeBritishTechnical",
        "nullable": true
      },
      {
        "id": "climbGradeEwbank",
        "type": "string",
        "unit": null,
        "definition": "FIT 21.223.0 splitMesgs.climbGradeEwbank (expanded subfield of climbGradeValue); SDK provider code or decoded label",
        "source": "GarminSample.attributes.climbGradeEwbank",
        "nullable": true
      },
      {
        "id": "climbGradeBrazilian",
        "type": "string",
        "unit": null,
        "definition": "FIT 21.223.0 splitMesgs.climbGradeBrazilian (expanded subfield of climbGradeValue); SDK provider code or decoded label",
        "source": "GarminSample.attributes.climbGradeBrazilian",
        "nullable": true
      },
      {
        "id": "climbGradeSaxon",
        "type": "string",
        "unit": null,
        "definition": "FIT 21.223.0 splitMesgs.climbGradeSaxon (expanded subfield of climbGradeValue); SDK provider code or decoded label",
        "source": "GarminSample.attributes.climbGradeSaxon",
        "nullable": true
      },
      {
        "id": "climbGradeVermin",
        "type": "string",
        "unit": null,
        "definition": "FIT 21.223.0 splitMesgs.climbGradeVermin (expanded subfield of climbGradeValue); SDK provider code or decoded label",
        "source": "GarminSample.attributes.climbGradeVermin",
        "nullable": true
      },
      {
        "id": "climbGradeFont",
        "type": "string",
        "unit": null,
        "definition": "FIT 21.223.0 splitMesgs.climbGradeFont (expanded subfield of climbGradeValue); SDK provider code or decoded label",
        "source": "GarminSample.attributes.climbGradeFont",
        "nullable": true
      },
      {
        "id": "climbGradeDankyu",
        "type": "string",
        "unit": null,
        "definition": "FIT 21.223.0 splitMesgs.climbGradeDankyu (expanded subfield of climbGradeValue); SDK provider code or decoded label",
        "source": "GarminSample.attributes.climbGradeDankyu",
        "nullable": true
      },
      {
        "id": "status",
        "type": "string",
        "unit": null,
        "definition": "FIT 21.223.0 splitMesgs.status; SDK provider code or decoded label",
        "source": "GarminSample.attributes.status",
        "nullable": true
      },
      {
        "id": "climbSend",
        "type": "boolean",
        "unit": null,
        "definition": "FIT 21.223.0 splitMesgs.climbSend; explicit boolean or SDK 0/1 or true/false label",
        "source": "GarminSample.attributes.climbSend",
        "nullable": true
      },
      {
        "id": "diveSectionType",
        "type": "string",
        "unit": null,
        "definition": "FIT 21.223.0 splitMesgs.diveSectionType; SDK provider code or decoded label",
        "source": "GarminSample.attributes.diveSectionType",
        "nullable": true
      },
      {
        "id": "apneaDiscipline",
        "type": "string",
        "unit": null,
        "definition": "FIT 21.223.0 splitMesgs.apneaDiscipline; SDK provider code or decoded label",
        "source": "GarminSample.attributes.apneaDiscipline",
        "nullable": true
      }
    ]
  },
  "fit_splits_arrays": {
    "series": "splitMesgs",
    "indexed": true,
    "fields": [
      {
        "id": "element_index",
        "type": "integer",
        "unit": "count",
        "definition": "Zero-based index within each original array; no alignment between unrelated arrays is inferred.",
        "source": "GarminSample.attributes array index",
        "nullable": false
      },
      {
        "id": "avgLeftPowerPhase",
        "type": "number",
        "unit": "degrees",
        "definition": "FIT 21.223.0 splitMesgs.avgLeftPowerPhase at the original array index",
        "source": "GarminSample.attributes.avgLeftPowerPhase",
        "nullable": true
      },
      {
        "id": "avgLeftPowerPhasePeak",
        "type": "number",
        "unit": "degrees",
        "definition": "FIT 21.223.0 splitMesgs.avgLeftPowerPhasePeak at the original array index",
        "source": "GarminSample.attributes.avgLeftPowerPhasePeak",
        "nullable": true
      },
      {
        "id": "avgRightPowerPhase",
        "type": "number",
        "unit": "degrees",
        "definition": "FIT 21.223.0 splitMesgs.avgRightPowerPhase at the original array index",
        "source": "GarminSample.attributes.avgRightPowerPhase",
        "nullable": true
      },
      {
        "id": "avgRightPowerPhasePeak",
        "type": "number",
        "unit": "degrees",
        "definition": "FIT 21.223.0 splitMesgs.avgRightPowerPhasePeak at the original array index",
        "source": "GarminSample.attributes.avgRightPowerPhasePeak",
        "nullable": true
      },
      {
        "id": "avgPowerPosition",
        "type": "number",
        "unit": "W",
        "definition": "FIT 21.223.0 splitMesgs.avgPowerPosition at the original array index",
        "source": "GarminSample.attributes.avgPowerPosition",
        "nullable": true
      },
      {
        "id": "maxPowerPosition",
        "type": "number",
        "unit": "W",
        "definition": "FIT 21.223.0 splitMesgs.maxPowerPosition at the original array index",
        "source": "GarminSample.attributes.maxPowerPosition",
        "nullable": true
      }
    ]
  },
  "fit_split_summaries": {
    "series": "splitSummaryMesgs",
    "indexed": false,
    "fields": [
      {
        "id": "timestamp",
        "type": "timestamp",
        "unit": "ISO-8601",
        "definition": "FIT 21.223.0 splitSummaryMesgs.timestamp",
        "source": "GarminSample.attributes.timestamp",
        "nullable": true
      },
      {
        "id": "sport",
        "type": "string",
        "unit": null,
        "definition": "FIT 21.223.0 splitSummaryMesgs.sport; provider code, not an inferred label",
        "source": "GarminSample.attributes.sport",
        "nullable": true
      },
      {
        "id": "subSport",
        "type": "string",
        "unit": null,
        "definition": "FIT 21.223.0 splitSummaryMesgs.subSport; provider code, not an inferred label",
        "source": "GarminSample.attributes.subSport",
        "nullable": true
      },
      {
        "id": "numSplits",
        "type": "number",
        "unit": null,
        "definition": "FIT 21.223.0 splitSummaryMesgs.numSplits",
        "source": "GarminSample.attributes.numSplits",
        "nullable": true
      },
      {
        "id": "totalTimerTime",
        "type": "number",
        "unit": "s",
        "definition": "FIT 21.223.0 splitSummaryMesgs.totalTimerTime",
        "source": "GarminSample.attributes.totalTimerTime",
        "nullable": true
      },
      {
        "id": "totalDistance",
        "type": "number",
        "unit": "m",
        "definition": "FIT 21.223.0 splitSummaryMesgs.totalDistance",
        "source": "GarminSample.attributes.totalDistance",
        "nullable": true
      },
      {
        "id": "avgSpeed",
        "type": "number",
        "unit": "m/s",
        "definition": "FIT 21.223.0 splitSummaryMesgs.avgSpeed",
        "source": "GarminSample.attributes.avgSpeed",
        "nullable": true
      },
      {
        "id": "maxSpeed",
        "type": "number",
        "unit": "m/s",
        "definition": "FIT 21.223.0 splitSummaryMesgs.maxSpeed",
        "source": "GarminSample.attributes.maxSpeed",
        "nullable": true
      },
      {
        "id": "totalAscent",
        "type": "number",
        "unit": "m",
        "definition": "FIT 21.223.0 splitSummaryMesgs.totalAscent",
        "source": "GarminSample.attributes.totalAscent",
        "nullable": true
      },
      {
        "id": "totalDescent",
        "type": "number",
        "unit": "m",
        "definition": "FIT 21.223.0 splitSummaryMesgs.totalDescent",
        "source": "GarminSample.attributes.totalDescent",
        "nullable": true
      },
      {
        "id": "avgHeartRate",
        "type": "number",
        "unit": "bpm",
        "definition": "FIT 21.223.0 splitSummaryMesgs.avgHeartRate",
        "source": "GarminSample.attributes.avgHeartRate",
        "nullable": true
      },
      {
        "id": "maxHeartRate",
        "type": "number",
        "unit": "bpm",
        "definition": "FIT 21.223.0 splitSummaryMesgs.maxHeartRate",
        "source": "GarminSample.attributes.maxHeartRate",
        "nullable": true
      },
      {
        "id": "avgVertSpeed",
        "type": "number",
        "unit": "m/s",
        "definition": "FIT 21.223.0 splitSummaryMesgs.avgVertSpeed",
        "source": "GarminSample.attributes.avgVertSpeed",
        "nullable": true
      },
      {
        "id": "totalCalories",
        "type": "number",
        "unit": "kcal",
        "definition": "FIT 21.223.0 splitSummaryMesgs.totalCalories",
        "source": "GarminSample.attributes.totalCalories",
        "nullable": true
      },
      {
        "id": "avgCadence",
        "type": "number",
        "unit": "rpm",
        "definition": "FIT 21.223.0 splitSummaryMesgs.avgCadence",
        "source": "GarminSample.attributes.avgCadence",
        "nullable": true
      },
      {
        "id": "avgRunningCadence",
        "type": "number",
        "unit": "strides/min",
        "definition": "FIT 21.223.0 splitSummaryMesgs.avgRunningCadence (expanded subfield of avgCadence)",
        "source": "GarminSample.attributes.avgRunningCadence",
        "nullable": true
      },
      {
        "id": "avgSwimmingCadence",
        "type": "number",
        "unit": "strokes/min",
        "definition": "FIT 21.223.0 splitSummaryMesgs.avgSwimmingCadence (expanded subfield of avgCadence)",
        "source": "GarminSample.attributes.avgSwimmingCadence",
        "nullable": true
      },
      {
        "id": "avgPaddlesportCadence",
        "type": "number",
        "unit": "strokes/min",
        "definition": "FIT 21.223.0 splitSummaryMesgs.avgPaddlesportCadence (expanded subfield of avgCadence)",
        "source": "GarminSample.attributes.avgPaddlesportCadence",
        "nullable": true
      },
      {
        "id": "avgPushCadence",
        "type": "number",
        "unit": "pushes/min",
        "definition": "FIT 21.223.0 splitSummaryMesgs.avgPushCadence (expanded subfield of avgCadence)",
        "source": "GarminSample.attributes.avgPushCadence",
        "nullable": true
      },
      {
        "id": "maxCadence",
        "type": "number",
        "unit": "rpm",
        "definition": "FIT 21.223.0 splitSummaryMesgs.maxCadence",
        "source": "GarminSample.attributes.maxCadence",
        "nullable": true
      },
      {
        "id": "maxRunningCadence",
        "type": "number",
        "unit": "strides/min",
        "definition": "FIT 21.223.0 splitSummaryMesgs.maxRunningCadence (expanded subfield of maxCadence)",
        "source": "GarminSample.attributes.maxRunningCadence",
        "nullable": true
      },
      {
        "id": "maxSwimmingCadence",
        "type": "number",
        "unit": "strokes/min",
        "definition": "FIT 21.223.0 splitSummaryMesgs.maxSwimmingCadence (expanded subfield of maxCadence)",
        "source": "GarminSample.attributes.maxSwimmingCadence",
        "nullable": true
      },
      {
        "id": "maxPaddlesportCadence",
        "type": "number",
        "unit": "strokes/min",
        "definition": "FIT 21.223.0 splitSummaryMesgs.maxPaddlesportCadence (expanded subfield of maxCadence)",
        "source": "GarminSample.attributes.maxPaddlesportCadence",
        "nullable": true
      },
      {
        "id": "maxPushCadence",
        "type": "number",
        "unit": "pushes/min",
        "definition": "FIT 21.223.0 splitSummaryMesgs.maxPushCadence (expanded subfield of maxCadence)",
        "source": "GarminSample.attributes.maxPushCadence",
        "nullable": true
      },
      {
        "id": "totalCycles",
        "type": "number",
        "unit": "cycles",
        "definition": "FIT 21.223.0 splitSummaryMesgs.totalCycles",
        "source": "GarminSample.attributes.totalCycles",
        "nullable": true
      },
      {
        "id": "totalStrides",
        "type": "number",
        "unit": "strides",
        "definition": "FIT 21.223.0 splitSummaryMesgs.totalStrides (expanded subfield of totalCycles)",
        "source": "GarminSample.attributes.totalStrides",
        "nullable": true
      },
      {
        "id": "totalStrokes",
        "type": "number",
        "unit": "strokes",
        "definition": "FIT 21.223.0 splitSummaryMesgs.totalStrokes (expanded subfield of totalCycles)",
        "source": "GarminSample.attributes.totalStrokes",
        "nullable": true
      },
      {
        "id": "totalReps",
        "type": "number",
        "unit": "reps",
        "definition": "FIT 21.223.0 splitSummaryMesgs.totalReps (expanded subfield of totalCycles)",
        "source": "GarminSample.attributes.totalReps",
        "nullable": true
      },
      {
        "id": "totalPushes",
        "type": "number",
        "unit": "pushes",
        "definition": "FIT 21.223.0 splitSummaryMesgs.totalPushes (expanded subfield of totalCycles)",
        "source": "GarminSample.attributes.totalPushes",
        "nullable": true
      },
      {
        "id": "avgTemperature",
        "type": "number",
        "unit": "°C",
        "definition": "FIT 21.223.0 splitSummaryMesgs.avgTemperature",
        "source": "GarminSample.attributes.avgTemperature",
        "nullable": true
      },
      {
        "id": "maxTemperature",
        "type": "number",
        "unit": "°C",
        "definition": "FIT 21.223.0 splitSummaryMesgs.maxTemperature",
        "source": "GarminSample.attributes.maxTemperature",
        "nullable": true
      },
      {
        "id": "minTemperature",
        "type": "number",
        "unit": "°C",
        "definition": "FIT 21.223.0 splitSummaryMesgs.minTemperature",
        "source": "GarminSample.attributes.minTemperature",
        "nullable": true
      },
      {
        "id": "avgVerticalOscillation",
        "type": "number",
        "unit": "mm",
        "definition": "FIT 21.223.0 splitSummaryMesgs.avgVerticalOscillation",
        "source": "GarminSample.attributes.avgVerticalOscillation",
        "nullable": true
      },
      {
        "id": "avgVerticalRatio",
        "type": "number",
        "unit": "percent",
        "definition": "FIT 21.223.0 splitSummaryMesgs.avgVerticalRatio",
        "source": "GarminSample.attributes.avgVerticalRatio",
        "nullable": true
      },
      {
        "id": "avgStanceTime",
        "type": "number",
        "unit": "ms",
        "definition": "FIT 21.223.0 splitSummaryMesgs.avgStanceTime",
        "source": "GarminSample.attributes.avgStanceTime",
        "nullable": true
      },
      {
        "id": "avgStanceTimeBalance",
        "type": "number",
        "unit": "percent",
        "definition": "FIT 21.223.0 splitSummaryMesgs.avgStanceTimeBalance",
        "source": "GarminSample.attributes.avgStanceTimeBalance",
        "nullable": true
      },
      {
        "id": "avgStepLength",
        "type": "number",
        "unit": "mm",
        "definition": "FIT 21.223.0 splitSummaryMesgs.avgStepLength",
        "source": "GarminSample.attributes.avgStepLength",
        "nullable": true
      },
      {
        "id": "avgPower",
        "type": "number",
        "unit": "W",
        "definition": "FIT 21.223.0 splitSummaryMesgs.avgPower",
        "source": "GarminSample.attributes.avgPower",
        "nullable": true
      },
      {
        "id": "maxPower",
        "type": "number",
        "unit": "W",
        "definition": "FIT 21.223.0 splitSummaryMesgs.maxPower",
        "source": "GarminSample.attributes.maxPower",
        "nullable": true
      },
      {
        "id": "normalizedPower",
        "type": "number",
        "unit": "W",
        "definition": "FIT 21.223.0 splitSummaryMesgs.normalizedPower",
        "source": "GarminSample.attributes.normalizedPower",
        "nullable": true
      },
      {
        "id": "timeStanding",
        "type": "number",
        "unit": "s",
        "definition": "FIT 21.223.0 splitSummaryMesgs.timeStanding",
        "source": "GarminSample.attributes.timeStanding",
        "nullable": true
      },
      {
        "id": "avgLeftPco",
        "type": "number",
        "unit": "mm",
        "definition": "FIT 21.223.0 splitSummaryMesgs.avgLeftPco",
        "source": "GarminSample.attributes.avgLeftPco",
        "nullable": true
      },
      {
        "id": "avgRightPco",
        "type": "number",
        "unit": "mm",
        "definition": "FIT 21.223.0 splitSummaryMesgs.avgRightPco",
        "source": "GarminSample.attributes.avgRightPco",
        "nullable": true
      },
      {
        "id": "avgLeftTorqueEffectiveness",
        "type": "number",
        "unit": "percent",
        "definition": "FIT 21.223.0 splitSummaryMesgs.avgLeftTorqueEffectiveness",
        "source": "GarminSample.attributes.avgLeftTorqueEffectiveness",
        "nullable": true
      },
      {
        "id": "avgRightTorqueEffectiveness",
        "type": "number",
        "unit": "percent",
        "definition": "FIT 21.223.0 splitSummaryMesgs.avgRightTorqueEffectiveness",
        "source": "GarminSample.attributes.avgRightTorqueEffectiveness",
        "nullable": true
      },
      {
        "id": "avgLeftPedalSmoothness",
        "type": "number",
        "unit": "percent",
        "definition": "FIT 21.223.0 splitSummaryMesgs.avgLeftPedalSmoothness",
        "source": "GarminSample.attributes.avgLeftPedalSmoothness",
        "nullable": true
      },
      {
        "id": "avgRightPedalSmoothness",
        "type": "number",
        "unit": "percent",
        "definition": "FIT 21.223.0 splitSummaryMesgs.avgRightPedalSmoothness",
        "source": "GarminSample.attributes.avgRightPedalSmoothness",
        "nullable": true
      },
      {
        "id": "avgCombinedPedalSmoothness",
        "type": "number",
        "unit": "percent",
        "definition": "FIT 21.223.0 splitSummaryMesgs.avgCombinedPedalSmoothness",
        "source": "GarminSample.attributes.avgCombinedPedalSmoothness",
        "nullable": true
      },
      {
        "id": "avgFlow",
        "type": "number",
        "unit": "Flow",
        "definition": "FIT 21.223.0 splitSummaryMesgs.avgFlow",
        "source": "GarminSample.attributes.avgFlow",
        "nullable": true
      },
      {
        "id": "totalGrit",
        "type": "number",
        "unit": "kGrit",
        "definition": "FIT 21.223.0 splitSummaryMesgs.totalGrit",
        "source": "GarminSample.attributes.totalGrit",
        "nullable": true
      },
      {
        "id": "swimStroke",
        "type": "string",
        "unit": null,
        "definition": "FIT 21.223.0 splitSummaryMesgs.swimStroke; provider code, not an inferred label",
        "source": "GarminSample.attributes.swimStroke",
        "nullable": true
      },
      {
        "id": "numActiveLengths",
        "type": "number",
        "unit": "lengths",
        "definition": "FIT 21.223.0 splitSummaryMesgs.numActiveLengths",
        "source": "GarminSample.attributes.numActiveLengths",
        "nullable": true
      },
      {
        "id": "avgSwolf",
        "type": "number",
        "unit": null,
        "definition": "FIT 21.223.0 splitSummaryMesgs.avgSwolf",
        "source": "GarminSample.attributes.avgSwolf",
        "nullable": true
      },
      {
        "id": "avgStrokeDistance",
        "type": "number",
        "unit": "m",
        "definition": "FIT 21.223.0 splitSummaryMesgs.avgStrokeDistance",
        "source": "GarminSample.attributes.avgStrokeDistance",
        "nullable": true
      },
      {
        "id": "avgStrokesPerLength",
        "type": "number",
        "unit": "strokes / length",
        "definition": "FIT 21.223.0 splitSummaryMesgs.avgStrokesPerLength",
        "source": "GarminSample.attributes.avgStrokesPerLength",
        "nullable": true
      },
      {
        "id": "avgAscent",
        "type": "number",
        "unit": "m",
        "definition": "FIT 21.223.0 splitSummaryMesgs.avgAscent",
        "source": "GarminSample.attributes.avgAscent",
        "nullable": true
      },
      {
        "id": "maxAscent",
        "type": "number",
        "unit": "m",
        "definition": "FIT 21.223.0 splitSummaryMesgs.maxAscent",
        "source": "GarminSample.attributes.maxAscent",
        "nullable": true
      },
      {
        "id": "climbMaxGradeValue",
        "type": "number",
        "unit": null,
        "definition": "FIT 21.223.0 splitSummaryMesgs.climbMaxGradeValue",
        "source": "GarminSample.attributes.climbMaxGradeValue",
        "nullable": true
      },
      {
        "id": "numFalls",
        "type": "number",
        "unit": null,
        "definition": "FIT 21.223.0 splitSummaryMesgs.numFalls",
        "source": "GarminSample.attributes.numFalls",
        "nullable": true
      },
      {
        "id": "numClimbsAttempted",
        "type": "number",
        "unit": null,
        "definition": "FIT 21.223.0 splitSummaryMesgs.numClimbsAttempted",
        "source": "GarminSample.attributes.numClimbsAttempted",
        "nullable": true
      },
      {
        "id": "numClimbsCompleted",
        "type": "number",
        "unit": null,
        "definition": "FIT 21.223.0 splitSummaryMesgs.numClimbsCompleted",
        "source": "GarminSample.attributes.numClimbsCompleted",
        "nullable": true
      },
      {
        "id": "maxDistance",
        "type": "number",
        "unit": "m",
        "definition": "FIT 21.223.0 splitSummaryMesgs.maxDistance",
        "source": "GarminSample.attributes.maxDistance",
        "nullable": true
      },
      {
        "id": "metabolicCalories",
        "type": "number",
        "unit": "kcal",
        "definition": "FIT 21.223.0 splitSummaryMesgs.metabolicCalories",
        "source": "GarminSample.attributes.metabolicCalories",
        "nullable": true
      },
      {
        "id": "activeTime",
        "type": "number",
        "unit": "s",
        "definition": "FIT 21.223.0 splitSummaryMesgs.activeTime",
        "source": "GarminSample.attributes.activeTime",
        "nullable": true
      },
      {
        "id": "totalFractionalAscent",
        "type": "number",
        "unit": "m",
        "definition": "FIT 21.223.0 splitSummaryMesgs.totalFractionalAscent",
        "source": "GarminSample.attributes.totalFractionalAscent",
        "nullable": true
      },
      {
        "id": "totalFractionalDescent",
        "type": "number",
        "unit": "m",
        "definition": "FIT 21.223.0 splitSummaryMesgs.totalFractionalDescent",
        "source": "GarminSample.attributes.totalFractionalDescent",
        "nullable": true
      },
      {
        "id": "avgFractionalAscent",
        "type": "number",
        "unit": "m",
        "definition": "FIT 21.223.0 splitSummaryMesgs.avgFractionalAscent",
        "source": "GarminSample.attributes.avgFractionalAscent",
        "nullable": true
      },
      {
        "id": "maxFractionalAscent",
        "type": "number",
        "unit": "m",
        "definition": "FIT 21.223.0 splitSummaryMesgs.maxFractionalAscent",
        "source": "GarminSample.attributes.maxFractionalAscent",
        "nullable": true
      },
      {
        "id": "avgGradeAdjustedSpeed",
        "type": "number",
        "unit": "m/s",
        "definition": "FIT 21.223.0 splitSummaryMesgs.avgGradeAdjustedSpeed",
        "source": "GarminSample.attributes.avgGradeAdjustedSpeed",
        "nullable": true
      },
      {
        "id": "avgStress",
        "type": "number",
        "unit": null,
        "definition": "FIT 21.223.0 splitSummaryMesgs.avgStress",
        "source": "GarminSample.attributes.avgStress",
        "nullable": true
      },
      {
        "id": "totalMovingTime",
        "type": "number",
        "unit": "s",
        "definition": "FIT 21.223.0 splitSummaryMesgs.totalMovingTime",
        "source": "GarminSample.attributes.totalMovingTime",
        "nullable": true
      },
      {
        "id": "startTime",
        "type": "timestamp",
        "unit": "ISO-8601",
        "definition": "FIT 21.223.0 splitSummaryMesgs.startTime",
        "source": "GarminSample.attributes.startTime",
        "nullable": true
      },
      {
        "id": "minHeartRate",
        "type": "number",
        "unit": "bpm",
        "definition": "FIT 21.223.0 splitSummaryMesgs.minHeartRate",
        "source": "GarminSample.attributes.minHeartRate",
        "nullable": true
      },
      {
        "id": "avgStanceTimePercent",
        "type": "number",
        "unit": "percent",
        "definition": "FIT 21.223.0 splitSummaryMesgs.avgStanceTimePercent",
        "source": "GarminSample.attributes.avgStanceTimePercent",
        "nullable": true
      },
      {
        "id": "maxTotalTimerTime",
        "type": "number",
        "unit": "s",
        "definition": "FIT 21.223.0 splitSummaryMesgs.maxTotalTimerTime",
        "source": "GarminSample.attributes.maxTotalTimerTime",
        "nullable": true
      },
      {
        "id": "splitType",
        "type": "string",
        "unit": null,
        "definition": "FIT 21.223.0 splitSummaryMesgs.splitType; SDK provider code or decoded label",
        "source": "GarminSample.attributes.splitType",
        "nullable": true
      },
      {
        "id": "leftRightBalance",
        "type": "string",
        "unit": null,
        "definition": "FIT 21.223.0 splitSummaryMesgs.leftRightBalance; SDK provider code or decoded label; encoded semantics; do not interpret as physical units",
        "source": "GarminSample.attributes.leftRightBalance",
        "nullable": true
      },
      {
        "id": "climbGradingScale",
        "type": "string",
        "unit": null,
        "definition": "FIT 21.223.0 splitSummaryMesgs.climbGradingScale; SDK provider code or decoded label",
        "source": "GarminSample.attributes.climbGradingScale",
        "nullable": true
      },
      {
        "id": "climbMaxGradeYds",
        "type": "string",
        "unit": null,
        "definition": "FIT 21.223.0 splitSummaryMesgs.climbMaxGradeYds (expanded subfield of climbMaxGradeValue); SDK provider code or decoded label",
        "source": "GarminSample.attributes.climbMaxGradeYds",
        "nullable": true
      },
      {
        "id": "climbMaxGradeUiaa",
        "type": "string",
        "unit": null,
        "definition": "FIT 21.223.0 splitSummaryMesgs.climbMaxGradeUiaa (expanded subfield of climbMaxGradeValue); SDK provider code or decoded label",
        "source": "GarminSample.attributes.climbMaxGradeUiaa",
        "nullable": true
      },
      {
        "id": "climbMaxGradeFrench",
        "type": "string",
        "unit": null,
        "definition": "FIT 21.223.0 splitSummaryMesgs.climbMaxGradeFrench (expanded subfield of climbMaxGradeValue); SDK provider code or decoded label",
        "source": "GarminSample.attributes.climbMaxGradeFrench",
        "nullable": true
      },
      {
        "id": "climbMaxGradeBritishAdjectival",
        "type": "string",
        "unit": null,
        "definition": "FIT 21.223.0 splitSummaryMesgs.climbMaxGradeBritishAdjectival (expanded subfield of climbMaxGradeValue); SDK provider code or decoded label",
        "source": "GarminSample.attributes.climbMaxGradeBritishAdjectival",
        "nullable": true
      },
      {
        "id": "climbMaxGradeBritishTechnical",
        "type": "string",
        "unit": null,
        "definition": "FIT 21.223.0 splitSummaryMesgs.climbMaxGradeBritishTechnical (expanded subfield of climbMaxGradeValue); SDK provider code or decoded label",
        "source": "GarminSample.attributes.climbMaxGradeBritishTechnical",
        "nullable": true
      },
      {
        "id": "climbMaxGradeEwbank",
        "type": "string",
        "unit": null,
        "definition": "FIT 21.223.0 splitSummaryMesgs.climbMaxGradeEwbank (expanded subfield of climbMaxGradeValue); SDK provider code or decoded label",
        "source": "GarminSample.attributes.climbMaxGradeEwbank",
        "nullable": true
      },
      {
        "id": "climbMaxGradeBrazilian",
        "type": "string",
        "unit": null,
        "definition": "FIT 21.223.0 splitSummaryMesgs.climbMaxGradeBrazilian (expanded subfield of climbMaxGradeValue); SDK provider code or decoded label",
        "source": "GarminSample.attributes.climbMaxGradeBrazilian",
        "nullable": true
      },
      {
        "id": "climbMaxGradeSaxon",
        "type": "string",
        "unit": null,
        "definition": "FIT 21.223.0 splitSummaryMesgs.climbMaxGradeSaxon (expanded subfield of climbMaxGradeValue); SDK provider code or decoded label",
        "source": "GarminSample.attributes.climbMaxGradeSaxon",
        "nullable": true
      },
      {
        "id": "climbMaxGradeVermin",
        "type": "string",
        "unit": null,
        "definition": "FIT 21.223.0 splitSummaryMesgs.climbMaxGradeVermin (expanded subfield of climbMaxGradeValue); SDK provider code or decoded label",
        "source": "GarminSample.attributes.climbMaxGradeVermin",
        "nullable": true
      },
      {
        "id": "climbMaxGradeFont",
        "type": "string",
        "unit": null,
        "definition": "FIT 21.223.0 splitSummaryMesgs.climbMaxGradeFont (expanded subfield of climbMaxGradeValue); SDK provider code or decoded label",
        "source": "GarminSample.attributes.climbMaxGradeFont",
        "nullable": true
      },
      {
        "id": "climbMaxGradeDankyu",
        "type": "string",
        "unit": null,
        "definition": "FIT 21.223.0 splitSummaryMesgs.climbMaxGradeDankyu (expanded subfield of climbMaxGradeValue); SDK provider code or decoded label",
        "source": "GarminSample.attributes.climbMaxGradeDankyu",
        "nullable": true
      }
    ]
  },
  "fit_split_summari_arrays": {
    "series": "splitSummaryMesgs",
    "indexed": true,
    "fields": [
      {
        "id": "element_index",
        "type": "integer",
        "unit": "count",
        "definition": "Zero-based index within each original array; no alignment between unrelated arrays is inferred.",
        "source": "GarminSample.attributes array index",
        "nullable": false
      },
      {
        "id": "avgLeftPowerPhase",
        "type": "number",
        "unit": "degrees",
        "definition": "FIT 21.223.0 splitSummaryMesgs.avgLeftPowerPhase at the original array index",
        "source": "GarminSample.attributes.avgLeftPowerPhase",
        "nullable": true
      },
      {
        "id": "avgLeftPowerPhasePeak",
        "type": "number",
        "unit": "degrees",
        "definition": "FIT 21.223.0 splitSummaryMesgs.avgLeftPowerPhasePeak at the original array index",
        "source": "GarminSample.attributes.avgLeftPowerPhasePeak",
        "nullable": true
      },
      {
        "id": "avgRightPowerPhase",
        "type": "number",
        "unit": "degrees",
        "definition": "FIT 21.223.0 splitSummaryMesgs.avgRightPowerPhase at the original array index",
        "source": "GarminSample.attributes.avgRightPowerPhase",
        "nullable": true
      },
      {
        "id": "avgRightPowerPhasePeak",
        "type": "number",
        "unit": "degrees",
        "definition": "FIT 21.223.0 splitSummaryMesgs.avgRightPowerPhasePeak at the original array index",
        "source": "GarminSample.attributes.avgRightPowerPhasePeak",
        "nullable": true
      },
      {
        "id": "avgPowerPosition",
        "type": "number",
        "unit": "W",
        "definition": "FIT 21.223.0 splitSummaryMesgs.avgPowerPosition at the original array index",
        "source": "GarminSample.attributes.avgPowerPosition",
        "nullable": true
      },
      {
        "id": "maxPowerPosition",
        "type": "number",
        "unit": "W",
        "definition": "FIT 21.223.0 splitSummaryMesgs.maxPowerPosition at the original array index",
        "source": "GarminSample.attributes.maxPowerPosition",
        "nullable": true
      }
    ]
  },
  "fit_climbs": {
    "series": "climbProMesgs",
    "indexed": false,
    "fields": [
      {
        "id": "timestamp",
        "type": "timestamp",
        "unit": "ISO-8601",
        "definition": "FIT 21.223.0 climbProMesgs.timestamp",
        "source": "GarminSample.attributes.timestamp",
        "nullable": true
      },
      {
        "id": "climbProEvent",
        "type": "string",
        "unit": null,
        "definition": "FIT 21.223.0 climbProMesgs.climbProEvent; provider code, not an inferred label",
        "source": "GarminSample.attributes.climbProEvent",
        "nullable": true
      },
      {
        "id": "climbNumber",
        "type": "number",
        "unit": null,
        "definition": "FIT 21.223.0 climbProMesgs.climbNumber",
        "source": "GarminSample.attributes.climbNumber",
        "nullable": true
      },
      {
        "id": "climbCategory",
        "type": "number",
        "unit": null,
        "definition": "FIT 21.223.0 climbProMesgs.climbCategory",
        "source": "GarminSample.attributes.climbCategory",
        "nullable": true
      },
      {
        "id": "currentDist",
        "type": "number",
        "unit": "m",
        "definition": "FIT 21.223.0 climbProMesgs.currentDist",
        "source": "GarminSample.attributes.currentDist",
        "nullable": true
      }
    ]
  },
  "fit_totals": {
    "series": "totalsMesgs",
    "indexed": false,
    "fields": [
      {
        "id": "timestamp",
        "type": "timestamp",
        "unit": "ISO-8601",
        "definition": "FIT 21.223.0 totalsMesgs.timestamp",
        "source": "GarminSample.attributes.timestamp",
        "nullable": true
      },
      {
        "id": "timerTime",
        "type": "number",
        "unit": "s",
        "definition": "FIT 21.223.0 totalsMesgs.timerTime",
        "source": "GarminSample.attributes.timerTime",
        "nullable": true
      },
      {
        "id": "distance",
        "type": "number",
        "unit": "m",
        "definition": "FIT 21.223.0 totalsMesgs.distance",
        "source": "GarminSample.attributes.distance",
        "nullable": true
      },
      {
        "id": "calories",
        "type": "number",
        "unit": "kcal",
        "definition": "FIT 21.223.0 totalsMesgs.calories",
        "source": "GarminSample.attributes.calories",
        "nullable": true
      },
      {
        "id": "sport",
        "type": "string",
        "unit": null,
        "definition": "FIT 21.223.0 totalsMesgs.sport; provider code, not an inferred label",
        "source": "GarminSample.attributes.sport",
        "nullable": true
      },
      {
        "id": "elapsedTime",
        "type": "number",
        "unit": "s",
        "definition": "FIT 21.223.0 totalsMesgs.elapsedTime",
        "source": "GarminSample.attributes.elapsedTime",
        "nullable": true
      },
      {
        "id": "sessions",
        "type": "number",
        "unit": null,
        "definition": "FIT 21.223.0 totalsMesgs.sessions",
        "source": "GarminSample.attributes.sessions",
        "nullable": true
      },
      {
        "id": "activeTime",
        "type": "number",
        "unit": "s",
        "definition": "FIT 21.223.0 totalsMesgs.activeTime",
        "source": "GarminSample.attributes.activeTime",
        "nullable": true
      }
    ]
  },
  "fit_weight": {
    "series": "weightScaleMesgs",
    "indexed": false,
    "fields": [
      {
        "id": "timestamp",
        "type": "timestamp",
        "unit": "ISO-8601",
        "definition": "FIT 21.223.0 weightScaleMesgs.timestamp",
        "source": "GarminSample.attributes.timestamp",
        "nullable": true
      },
      {
        "id": "weight",
        "type": "number",
        "unit": "kg",
        "definition": "FIT 21.223.0 weightScaleMesgs.weight",
        "source": "GarminSample.attributes.weight",
        "nullable": true
      },
      {
        "id": "percentFat",
        "type": "number",
        "unit": "%",
        "definition": "FIT 21.223.0 weightScaleMesgs.percentFat",
        "source": "GarminSample.attributes.percentFat",
        "nullable": true
      },
      {
        "id": "percentHydration",
        "type": "number",
        "unit": "%",
        "definition": "FIT 21.223.0 weightScaleMesgs.percentHydration",
        "source": "GarminSample.attributes.percentHydration",
        "nullable": true
      },
      {
        "id": "visceralFatMass",
        "type": "number",
        "unit": "kg",
        "definition": "FIT 21.223.0 weightScaleMesgs.visceralFatMass",
        "source": "GarminSample.attributes.visceralFatMass",
        "nullable": true
      },
      {
        "id": "boneMass",
        "type": "number",
        "unit": "kg",
        "definition": "FIT 21.223.0 weightScaleMesgs.boneMass",
        "source": "GarminSample.attributes.boneMass",
        "nullable": true
      },
      {
        "id": "muscleMass",
        "type": "number",
        "unit": "kg",
        "definition": "FIT 21.223.0 weightScaleMesgs.muscleMass",
        "source": "GarminSample.attributes.muscleMass",
        "nullable": true
      },
      {
        "id": "basalMet",
        "type": "number",
        "unit": "kcal/day",
        "definition": "FIT 21.223.0 weightScaleMesgs.basalMet",
        "source": "GarminSample.attributes.basalMet",
        "nullable": true
      },
      {
        "id": "physiqueRating",
        "type": "number",
        "unit": null,
        "definition": "FIT 21.223.0 weightScaleMesgs.physiqueRating",
        "source": "GarminSample.attributes.physiqueRating",
        "nullable": true
      },
      {
        "id": "activeMet",
        "type": "number",
        "unit": "kcal/day",
        "definition": "FIT 21.223.0 weightScaleMesgs.activeMet",
        "source": "GarminSample.attributes.activeMet",
        "nullable": true
      },
      {
        "id": "metabolicAge",
        "type": "number",
        "unit": "years",
        "definition": "FIT 21.223.0 weightScaleMesgs.metabolicAge",
        "source": "GarminSample.attributes.metabolicAge",
        "nullable": true
      },
      {
        "id": "visceralFatRating",
        "type": "number",
        "unit": null,
        "definition": "FIT 21.223.0 weightScaleMesgs.visceralFatRating",
        "source": "GarminSample.attributes.visceralFatRating",
        "nullable": true
      },
      {
        "id": "bmi",
        "type": "number",
        "unit": "kg/m^2",
        "definition": "FIT 21.223.0 weightScaleMesgs.bmi",
        "source": "GarminSample.attributes.bmi",
        "nullable": true
      }
    ]
  },
  "fit_blood_pressure": {
    "series": "bloodPressureMesgs",
    "indexed": false,
    "fields": [
      {
        "id": "timestamp",
        "type": "timestamp",
        "unit": "ISO-8601",
        "definition": "FIT 21.223.0 bloodPressureMesgs.timestamp",
        "source": "GarminSample.attributes.timestamp",
        "nullable": true
      },
      {
        "id": "systolicPressure",
        "type": "number",
        "unit": "mmHg",
        "definition": "FIT 21.223.0 bloodPressureMesgs.systolicPressure",
        "source": "GarminSample.attributes.systolicPressure",
        "nullable": true
      },
      {
        "id": "diastolicPressure",
        "type": "number",
        "unit": "mmHg",
        "definition": "FIT 21.223.0 bloodPressureMesgs.diastolicPressure",
        "source": "GarminSample.attributes.diastolicPressure",
        "nullable": true
      },
      {
        "id": "meanArterialPressure",
        "type": "number",
        "unit": "mmHg",
        "definition": "FIT 21.223.0 bloodPressureMesgs.meanArterialPressure",
        "source": "GarminSample.attributes.meanArterialPressure",
        "nullable": true
      },
      {
        "id": "map3SampleMean",
        "type": "number",
        "unit": "mmHg",
        "definition": "FIT 21.223.0 bloodPressureMesgs.map3SampleMean",
        "source": "GarminSample.attributes.map3SampleMean",
        "nullable": true
      },
      {
        "id": "mapMorningValues",
        "type": "number",
        "unit": "mmHg",
        "definition": "FIT 21.223.0 bloodPressureMesgs.mapMorningValues",
        "source": "GarminSample.attributes.mapMorningValues",
        "nullable": true
      },
      {
        "id": "mapEveningValues",
        "type": "number",
        "unit": "mmHg",
        "definition": "FIT 21.223.0 bloodPressureMesgs.mapEveningValues",
        "source": "GarminSample.attributes.mapEveningValues",
        "nullable": true
      },
      {
        "id": "heartRate",
        "type": "number",
        "unit": "bpm",
        "definition": "FIT 21.223.0 bloodPressureMesgs.heartRate",
        "source": "GarminSample.attributes.heartRate",
        "nullable": true
      },
      {
        "id": "heartRateType",
        "type": "string",
        "unit": null,
        "definition": "FIT 21.223.0 bloodPressureMesgs.heartRateType; provider code, not an inferred label",
        "source": "GarminSample.attributes.heartRateType",
        "nullable": true
      },
      {
        "id": "status",
        "type": "string",
        "unit": null,
        "definition": "FIT 21.223.0 bloodPressureMesgs.status; provider code, not an inferred label",
        "source": "GarminSample.attributes.status",
        "nullable": true
      }
    ]
  },
  "fit_monitoring": {
    "series": "monitoringMesgs",
    "indexed": false,
    "fields": [
      {
        "id": "timestamp",
        "type": "timestamp",
        "unit": "ISO-8601",
        "definition": "FIT 21.223.0 monitoringMesgs.timestamp",
        "source": "GarminSample.attributes.timestamp",
        "nullable": true
      },
      {
        "id": "calories",
        "type": "number",
        "unit": "kcal",
        "definition": "FIT 21.223.0 monitoringMesgs.calories",
        "source": "GarminSample.attributes.calories",
        "nullable": true
      },
      {
        "id": "distance",
        "type": "number",
        "unit": "m",
        "definition": "FIT 21.223.0 monitoringMesgs.distance",
        "source": "GarminSample.attributes.distance",
        "nullable": true
      },
      {
        "id": "cycles",
        "type": "number",
        "unit": "cycles",
        "definition": "FIT 21.223.0 monitoringMesgs.cycles",
        "source": "GarminSample.attributes.cycles",
        "nullable": true
      },
      {
        "id": "steps",
        "type": "number",
        "unit": "steps",
        "definition": "FIT 21.223.0 monitoringMesgs.steps (expanded subfield of cycles)",
        "source": "GarminSample.attributes.steps",
        "nullable": true
      },
      {
        "id": "strokes",
        "type": "number",
        "unit": "strokes",
        "definition": "FIT 21.223.0 monitoringMesgs.strokes (expanded subfield of cycles)",
        "source": "GarminSample.attributes.strokes",
        "nullable": true
      },
      {
        "id": "activeTime",
        "type": "number",
        "unit": "s",
        "definition": "FIT 21.223.0 monitoringMesgs.activeTime",
        "source": "GarminSample.attributes.activeTime",
        "nullable": true
      },
      {
        "id": "activityType",
        "type": "string",
        "unit": null,
        "definition": "FIT 21.223.0 monitoringMesgs.activityType; provider code, not an inferred label",
        "source": "GarminSample.attributes.activityType",
        "nullable": true
      },
      {
        "id": "distance16",
        "type": "number",
        "unit": "100 * m",
        "definition": "FIT 21.223.0 monitoringMesgs.distance16",
        "source": "GarminSample.attributes.distance16",
        "nullable": true
      },
      {
        "id": "cycles16",
        "type": "number",
        "unit": "2 * cycles (steps)",
        "definition": "FIT 21.223.0 monitoringMesgs.cycles16",
        "source": "GarminSample.attributes.cycles16",
        "nullable": true
      },
      {
        "id": "activeTime16",
        "type": "number",
        "unit": "s",
        "definition": "FIT 21.223.0 monitoringMesgs.activeTime16",
        "source": "GarminSample.attributes.activeTime16",
        "nullable": true
      },
      {
        "id": "temperature",
        "type": "number",
        "unit": "°C",
        "definition": "FIT 21.223.0 monitoringMesgs.temperature",
        "source": "GarminSample.attributes.temperature",
        "nullable": true
      },
      {
        "id": "temperatureMin",
        "type": "number",
        "unit": "°C",
        "definition": "FIT 21.223.0 monitoringMesgs.temperatureMin",
        "source": "GarminSample.attributes.temperatureMin",
        "nullable": true
      },
      {
        "id": "temperatureMax",
        "type": "number",
        "unit": "°C",
        "definition": "FIT 21.223.0 monitoringMesgs.temperatureMax",
        "source": "GarminSample.attributes.temperatureMax",
        "nullable": true
      },
      {
        "id": "activeCalories",
        "type": "number",
        "unit": "kcal",
        "definition": "FIT 21.223.0 monitoringMesgs.activeCalories",
        "source": "GarminSample.attributes.activeCalories",
        "nullable": true
      },
      {
        "id": "timestampMin8",
        "type": "number",
        "unit": "min",
        "definition": "FIT 21.223.0 monitoringMesgs.timestampMin8",
        "source": "GarminSample.attributes.timestampMin8",
        "nullable": true
      },
      {
        "id": "timestamp16",
        "type": "number",
        "unit": "s",
        "definition": "FIT 21.223.0 monitoringMesgs.timestamp16",
        "source": "GarminSample.attributes.timestamp16",
        "nullable": true
      },
      {
        "id": "heartRate",
        "type": "number",
        "unit": "bpm",
        "definition": "FIT 21.223.0 monitoringMesgs.heartRate",
        "source": "GarminSample.attributes.heartRate",
        "nullable": true
      },
      {
        "id": "intensity",
        "type": "number",
        "unit": null,
        "definition": "FIT 21.223.0 monitoringMesgs.intensity",
        "source": "GarminSample.attributes.intensity",
        "nullable": true
      },
      {
        "id": "durationMin",
        "type": "number",
        "unit": "min",
        "definition": "FIT 21.223.0 monitoringMesgs.durationMin",
        "source": "GarminSample.attributes.durationMin",
        "nullable": true
      },
      {
        "id": "duration",
        "type": "number",
        "unit": "s",
        "definition": "FIT 21.223.0 monitoringMesgs.duration",
        "source": "GarminSample.attributes.duration",
        "nullable": true
      },
      {
        "id": "ascent",
        "type": "number",
        "unit": "m",
        "definition": "FIT 21.223.0 monitoringMesgs.ascent",
        "source": "GarminSample.attributes.ascent",
        "nullable": true
      },
      {
        "id": "descent",
        "type": "number",
        "unit": "m",
        "definition": "FIT 21.223.0 monitoringMesgs.descent",
        "source": "GarminSample.attributes.descent",
        "nullable": true
      },
      {
        "id": "moderateActivityMinutes",
        "type": "number",
        "unit": "minutes",
        "definition": "FIT 21.223.0 monitoringMesgs.moderateActivityMinutes",
        "source": "GarminSample.attributes.moderateActivityMinutes",
        "nullable": true
      },
      {
        "id": "vigorousActivityMinutes",
        "type": "number",
        "unit": "minutes",
        "definition": "FIT 21.223.0 monitoringMesgs.vigorousActivityMinutes",
        "source": "GarminSample.attributes.vigorousActivityMinutes",
        "nullable": true
      },
      {
        "id": "pushes",
        "type": "number",
        "unit": null,
        "definition": "FIT 21.223.0 monitoringMesgs.pushes",
        "source": "GarminSample.attributes.pushes",
        "nullable": true
      },
      {
        "id": "activitySubtype",
        "type": "string",
        "unit": null,
        "definition": "FIT 21.223.0 monitoringMesgs.activitySubtype; SDK provider code or decoded label",
        "source": "GarminSample.attributes.activitySubtype",
        "nullable": true
      },
      {
        "id": "activityLevel",
        "type": "string",
        "unit": null,
        "definition": "FIT 21.223.0 monitoringMesgs.activityLevel; SDK provider code or decoded label",
        "source": "GarminSample.attributes.activityLevel",
        "nullable": true
      }
    ]
  },
  "fit_monitoring_arrays": {
    "series": "monitoringMesgs",
    "indexed": true,
    "fields": [
      {
        "id": "element_index",
        "type": "integer",
        "unit": "count",
        "definition": "Zero-based index within each original array; no alignment between unrelated arrays is inferred.",
        "source": "GarminSample.attributes array index",
        "nullable": false
      },
      {
        "id": "activityTime",
        "type": "number",
        "unit": "minutes",
        "definition": "FIT 21.223.0 monitoringMesgs.activityTime at the original array index",
        "source": "GarminSample.attributes.activityTime",
        "nullable": true
      }
    ]
  },
  "fit_monitoring_hr": {
    "series": "monitoringHrDataMesgs",
    "indexed": false,
    "fields": [
      {
        "id": "timestamp",
        "type": "timestamp",
        "unit": "ISO-8601",
        "definition": "FIT 21.223.0 monitoringHrDataMesgs.timestamp",
        "source": "GarminSample.attributes.timestamp",
        "nullable": true
      },
      {
        "id": "restingHeartRate",
        "type": "number",
        "unit": "bpm",
        "definition": "FIT 21.223.0 monitoringHrDataMesgs.restingHeartRate",
        "source": "GarminSample.attributes.restingHeartRate",
        "nullable": true
      },
      {
        "id": "currentDayRestingHeartRate",
        "type": "number",
        "unit": "bpm",
        "definition": "FIT 21.223.0 monitoringHrDataMesgs.currentDayRestingHeartRate",
        "source": "GarminSample.attributes.currentDayRestingHeartRate",
        "nullable": true
      }
    ]
  },
  "fit_spo2": {
    "series": "spo2DataMesgs",
    "indexed": false,
    "fields": [
      {
        "id": "timestamp",
        "type": "timestamp",
        "unit": "ISO-8601",
        "definition": "FIT 21.223.0 spo2DataMesgs.timestamp",
        "source": "GarminSample.attributes.timestamp",
        "nullable": true
      },
      {
        "id": "readingSpo2",
        "type": "number",
        "unit": "percent",
        "definition": "FIT 21.223.0 spo2DataMesgs.readingSpo2",
        "source": "GarminSample.attributes.readingSpo2",
        "nullable": true
      },
      {
        "id": "readingConfidence",
        "type": "number",
        "unit": null,
        "definition": "FIT 21.223.0 spo2DataMesgs.readingConfidence",
        "source": "GarminSample.attributes.readingConfidence",
        "nullable": true
      },
      {
        "id": "mode",
        "type": "string",
        "unit": null,
        "definition": "FIT 21.223.0 spo2DataMesgs.mode; SDK provider code or decoded label",
        "source": "GarminSample.attributes.mode",
        "nullable": true
      }
    ]
  },
  "fit_hr": {
    "series": "hrMesgs",
    "indexed": false,
    "fields": [
      {
        "id": "timestamp",
        "type": "timestamp",
        "unit": "ISO-8601",
        "definition": "FIT 21.223.0 hrMesgs.timestamp",
        "source": "GarminSample.attributes.timestamp",
        "nullable": true
      },
      {
        "id": "fractionalTimestamp",
        "type": "number",
        "unit": "s",
        "definition": "FIT 21.223.0 hrMesgs.fractionalTimestamp",
        "source": "GarminSample.attributes.fractionalTimestamp",
        "nullable": true
      },
      {
        "id": "time256",
        "type": "number",
        "unit": "s",
        "definition": "FIT 21.223.0 hrMesgs.time256",
        "source": "GarminSample.attributes.time256",
        "nullable": true
      }
    ]
  },
  "fit_hr_arrays": {
    "series": "hrMesgs",
    "indexed": true,
    "fields": [
      {
        "id": "element_index",
        "type": "integer",
        "unit": "count",
        "definition": "Zero-based index within each original array; no alignment between unrelated arrays is inferred.",
        "source": "GarminSample.attributes array index",
        "nullable": false
      },
      {
        "id": "filteredBpm",
        "type": "number",
        "unit": "bpm",
        "definition": "FIT 21.223.0 hrMesgs.filteredBpm at the original array index",
        "source": "GarminSample.attributes.filteredBpm",
        "nullable": true
      },
      {
        "id": "eventTimestamp",
        "type": "number",
        "unit": "s",
        "definition": "FIT 21.223.0 hrMesgs.eventTimestamp at the original array index",
        "source": "GarminSample.attributes.eventTimestamp",
        "nullable": true
      }
    ]
  },
  "fit_stress": {
    "series": "stressLevelMesgs",
    "indexed": false,
    "fields": [
      {
        "id": "stressLevelValue",
        "type": "number",
        "unit": null,
        "definition": "FIT 21.223.0 stressLevelMesgs.stressLevelValue",
        "source": "GarminSample.attributes.stressLevelValue",
        "nullable": true
      },
      {
        "id": "stressLevelTime",
        "type": "timestamp",
        "unit": "ISO-8601",
        "definition": "FIT 21.223.0 stressLevelMesgs.stressLevelTime",
        "source": "GarminSample.attributes.stressLevelTime",
        "nullable": true
      }
    ]
  },
  "fit_max_met": {
    "series": "maxMetDataMesgs",
    "indexed": false,
    "fields": [
      {
        "id": "updateTime",
        "type": "timestamp",
        "unit": "ISO-8601",
        "definition": "FIT 21.223.0 maxMetDataMesgs.updateTime",
        "source": "GarminSample.attributes.updateTime",
        "nullable": true
      },
      {
        "id": "vo2Max",
        "type": "number",
        "unit": "mL/kg/min",
        "definition": "FIT 21.223.0 maxMetDataMesgs.vo2Max",
        "source": "GarminSample.attributes.vo2Max",
        "nullable": true
      },
      {
        "id": "sport",
        "type": "string",
        "unit": null,
        "definition": "FIT 21.223.0 maxMetDataMesgs.sport; provider code, not an inferred label",
        "source": "GarminSample.attributes.sport",
        "nullable": true
      },
      {
        "id": "subSport",
        "type": "string",
        "unit": null,
        "definition": "FIT 21.223.0 maxMetDataMesgs.subSport; provider code, not an inferred label",
        "source": "GarminSample.attributes.subSport",
        "nullable": true
      },
      {
        "id": "maxMetCategory",
        "type": "string",
        "unit": null,
        "definition": "FIT 21.223.0 maxMetDataMesgs.maxMetCategory; provider code, not an inferred label",
        "source": "GarminSample.attributes.maxMetCategory",
        "nullable": true
      },
      {
        "id": "calibratedData",
        "type": "boolean",
        "unit": null,
        "definition": "FIT 21.223.0 maxMetDataMesgs.calibratedData; explicit boolean or SDK 0/1 or true/false label",
        "source": "GarminSample.attributes.calibratedData",
        "nullable": true
      },
      {
        "id": "hrSource",
        "type": "string",
        "unit": null,
        "definition": "FIT 21.223.0 maxMetDataMesgs.hrSource; SDK provider code or decoded label",
        "source": "GarminSample.attributes.hrSource",
        "nullable": true
      },
      {
        "id": "speedSource",
        "type": "string",
        "unit": null,
        "definition": "FIT 21.223.0 maxMetDataMesgs.speedSource; SDK provider code or decoded label",
        "source": "GarminSample.attributes.speedSource",
        "nullable": true
      }
    ]
  },
  "fit_body_battery": {
    "series": "hsaBodyBatteryDataMesgs",
    "indexed": false,
    "fields": [
      {
        "id": "timestamp",
        "type": "timestamp",
        "unit": "ISO-8601",
        "definition": "FIT 21.223.0 hsaBodyBatteryDataMesgs.timestamp",
        "source": "GarminSample.attributes.timestamp",
        "nullable": true
      },
      {
        "id": "processingInterval",
        "type": "number",
        "unit": "s",
        "definition": "FIT 21.223.0 hsaBodyBatteryDataMesgs.processingInterval",
        "source": "GarminSample.attributes.processingInterval",
        "nullable": true
      }
    ]
  },
  "fit_body_battery_arrays": {
    "series": "hsaBodyBatteryDataMesgs",
    "indexed": true,
    "fields": [
      {
        "id": "element_index",
        "type": "integer",
        "unit": "count",
        "definition": "Zero-based index within each original array; no alignment between unrelated arrays is inferred.",
        "source": "GarminSample.attributes array index",
        "nullable": false
      },
      {
        "id": "level",
        "type": "number",
        "unit": "percent",
        "definition": "FIT 21.223.0 hsaBodyBatteryDataMesgs.level at the original array index",
        "source": "GarminSample.attributes.level",
        "nullable": true
      },
      {
        "id": "charged",
        "type": "number",
        "unit": null,
        "definition": "FIT 21.223.0 hsaBodyBatteryDataMesgs.charged at the original array index",
        "source": "GarminSample.attributes.charged",
        "nullable": true
      },
      {
        "id": "uncharged",
        "type": "number",
        "unit": null,
        "definition": "FIT 21.223.0 hsaBodyBatteryDataMesgs.uncharged at the original array index",
        "source": "GarminSample.attributes.uncharged",
        "nullable": true
      }
    ]
  },
  "fit_steps": {
    "series": "hsaStepDataMesgs",
    "indexed": false,
    "fields": [
      {
        "id": "timestamp",
        "type": "timestamp",
        "unit": "ISO-8601",
        "definition": "FIT 21.223.0 hsaStepDataMesgs.timestamp",
        "source": "GarminSample.attributes.timestamp",
        "nullable": true
      },
      {
        "id": "processingInterval",
        "type": "number",
        "unit": "s",
        "definition": "FIT 21.223.0 hsaStepDataMesgs.processingInterval",
        "source": "GarminSample.attributes.processingInterval",
        "nullable": true
      }
    ]
  },
  "fit_steps_arrays": {
    "series": "hsaStepDataMesgs",
    "indexed": true,
    "fields": [
      {
        "id": "element_index",
        "type": "integer",
        "unit": "count",
        "definition": "Zero-based index within each original array; no alignment between unrelated arrays is inferred.",
        "source": "GarminSample.attributes array index",
        "nullable": false
      },
      {
        "id": "steps",
        "type": "number",
        "unit": "steps",
        "definition": "FIT 21.223.0 hsaStepDataMesgs.steps at the original array index",
        "source": "GarminSample.attributes.steps",
        "nullable": true
      }
    ]
  },
  "fit_hsa_spo2": {
    "series": "hsaSpo2DataMesgs",
    "indexed": false,
    "fields": [
      {
        "id": "timestamp",
        "type": "timestamp",
        "unit": "ISO-8601",
        "definition": "FIT 21.223.0 hsaSpo2DataMesgs.timestamp",
        "source": "GarminSample.attributes.timestamp",
        "nullable": true
      },
      {
        "id": "processingInterval",
        "type": "number",
        "unit": "s",
        "definition": "FIT 21.223.0 hsaSpo2DataMesgs.processingInterval",
        "source": "GarminSample.attributes.processingInterval",
        "nullable": true
      }
    ]
  },
  "fit_hsa_spo2_arrays": {
    "series": "hsaSpo2DataMesgs",
    "indexed": true,
    "fields": [
      {
        "id": "element_index",
        "type": "integer",
        "unit": "count",
        "definition": "Zero-based index within each original array; no alignment between unrelated arrays is inferred.",
        "source": "GarminSample.attributes array index",
        "nullable": false
      },
      {
        "id": "readingSpo2",
        "type": "number",
        "unit": "percent",
        "definition": "FIT 21.223.0 hsaSpo2DataMesgs.readingSpo2 at the original array index",
        "source": "GarminSample.attributes.readingSpo2",
        "nullable": true
      },
      {
        "id": "confidence",
        "type": "number",
        "unit": null,
        "definition": "FIT 21.223.0 hsaSpo2DataMesgs.confidence at the original array index",
        "source": "GarminSample.attributes.confidence",
        "nullable": true
      }
    ]
  },
  "fit_hsa_stress": {
    "series": "hsaStressDataMesgs",
    "indexed": false,
    "fields": [
      {
        "id": "timestamp",
        "type": "timestamp",
        "unit": "ISO-8601",
        "definition": "FIT 21.223.0 hsaStressDataMesgs.timestamp",
        "source": "GarminSample.attributes.timestamp",
        "nullable": true
      },
      {
        "id": "processingInterval",
        "type": "number",
        "unit": "s",
        "definition": "FIT 21.223.0 hsaStressDataMesgs.processingInterval",
        "source": "GarminSample.attributes.processingInterval",
        "nullable": true
      }
    ]
  },
  "fit_hsa_stress_arrays": {
    "series": "hsaStressDataMesgs",
    "indexed": true,
    "fields": [
      {
        "id": "element_index",
        "type": "integer",
        "unit": "count",
        "definition": "Zero-based index within each original array; no alignment between unrelated arrays is inferred.",
        "source": "GarminSample.attributes array index",
        "nullable": false
      },
      {
        "id": "stressLevel",
        "type": "number",
        "unit": "s",
        "definition": "FIT 21.223.0 hsaStressDataMesgs.stressLevel at the original array index",
        "source": "GarminSample.attributes.stressLevel",
        "nullable": true
      }
    ]
  },
  "fit_hsa_respiration": {
    "series": "hsaRespirationDataMesgs",
    "indexed": false,
    "fields": [
      {
        "id": "timestamp",
        "type": "timestamp",
        "unit": "ISO-8601",
        "definition": "FIT 21.223.0 hsaRespirationDataMesgs.timestamp",
        "source": "GarminSample.attributes.timestamp",
        "nullable": true
      },
      {
        "id": "processingInterval",
        "type": "number",
        "unit": "s",
        "definition": "FIT 21.223.0 hsaRespirationDataMesgs.processingInterval",
        "source": "GarminSample.attributes.processingInterval",
        "nullable": true
      }
    ]
  },
  "fit_hsa_respirati_arrays": {
    "series": "hsaRespirationDataMesgs",
    "indexed": true,
    "fields": [
      {
        "id": "element_index",
        "type": "integer",
        "unit": "count",
        "definition": "Zero-based index within each original array; no alignment between unrelated arrays is inferred.",
        "source": "GarminSample.attributes array index",
        "nullable": false
      },
      {
        "id": "respirationRate",
        "type": "number",
        "unit": "breaths/min",
        "definition": "FIT 21.223.0 hsaRespirationDataMesgs.respirationRate at the original array index",
        "source": "GarminSample.attributes.respirationRate",
        "nullable": true
      }
    ]
  },
  "fit_hsa_heart": {
    "series": "hsaHeartRateDataMesgs",
    "indexed": false,
    "fields": [
      {
        "id": "timestamp",
        "type": "timestamp",
        "unit": "ISO-8601",
        "definition": "FIT 21.223.0 hsaHeartRateDataMesgs.timestamp",
        "source": "GarminSample.attributes.timestamp",
        "nullable": true
      },
      {
        "id": "processingInterval",
        "type": "number",
        "unit": "s",
        "definition": "FIT 21.223.0 hsaHeartRateDataMesgs.processingInterval",
        "source": "GarminSample.attributes.processingInterval",
        "nullable": true
      },
      {
        "id": "status",
        "type": "number",
        "unit": null,
        "definition": "FIT 21.223.0 hsaHeartRateDataMesgs.status",
        "source": "GarminSample.attributes.status",
        "nullable": true
      }
    ]
  },
  "fit_hsa_heart_arrays": {
    "series": "hsaHeartRateDataMesgs",
    "indexed": true,
    "fields": [
      {
        "id": "element_index",
        "type": "integer",
        "unit": "count",
        "definition": "Zero-based index within each original array; no alignment between unrelated arrays is inferred.",
        "source": "GarminSample.attributes array index",
        "nullable": false
      },
      {
        "id": "heartRate",
        "type": "number",
        "unit": "bpm",
        "definition": "FIT 21.223.0 hsaHeartRateDataMesgs.heartRate at the original array index",
        "source": "GarminSample.attributes.heartRate",
        "nullable": true
      }
    ]
  },
  "fit_wrist_temperature": {
    "series": "hsaWristTemperatureDataMesgs",
    "indexed": false,
    "fields": [
      {
        "id": "timestamp",
        "type": "timestamp",
        "unit": "ISO-8601",
        "definition": "FIT 21.223.0 hsaWristTemperatureDataMesgs.timestamp",
        "source": "GarminSample.attributes.timestamp",
        "nullable": true
      },
      {
        "id": "processingInterval",
        "type": "number",
        "unit": "s",
        "definition": "FIT 21.223.0 hsaWristTemperatureDataMesgs.processingInterval",
        "source": "GarminSample.attributes.processingInterval",
        "nullable": true
      }
    ]
  },
  "fit_wrist_tempera_arrays": {
    "series": "hsaWristTemperatureDataMesgs",
    "indexed": true,
    "fields": [
      {
        "id": "element_index",
        "type": "integer",
        "unit": "count",
        "definition": "Zero-based index within each original array; no alignment between unrelated arrays is inferred.",
        "source": "GarminSample.attributes array index",
        "nullable": false
      },
      {
        "id": "value",
        "type": "number",
        "unit": "°C",
        "definition": "FIT 21.223.0 hsaWristTemperatureDataMesgs.value at the original array index",
        "source": "GarminSample.attributes.value",
        "nullable": true
      }
    ]
  },
  "fit_sleep_level": {
    "series": "sleepLevelMesgs",
    "indexed": false,
    "fields": [
      {
        "id": "timestamp",
        "type": "timestamp",
        "unit": "ISO-8601",
        "definition": "FIT 21.223.0 sleepLevelMesgs.timestamp",
        "source": "GarminSample.attributes.timestamp",
        "nullable": true
      },
      {
        "id": "sleepLevel",
        "type": "string",
        "unit": null,
        "definition": "FIT 21.223.0 sleepLevelMesgs.sleepLevel; provider code, not an inferred label",
        "source": "GarminSample.attributes.sleepLevel",
        "nullable": true
      }
    ]
  },
  "fit_dive_summary": {
    "series": "diveSummaryMesgs",
    "indexed": false,
    "fields": [
      {
        "id": "timestamp",
        "type": "timestamp",
        "unit": "ISO-8601",
        "definition": "FIT 21.223.0 diveSummaryMesgs.timestamp",
        "source": "GarminSample.attributes.timestamp",
        "nullable": true
      },
      {
        "id": "avgDepth",
        "type": "number",
        "unit": "m",
        "definition": "FIT 21.223.0 diveSummaryMesgs.avgDepth",
        "source": "GarminSample.attributes.avgDepth",
        "nullable": true
      },
      {
        "id": "maxDepth",
        "type": "number",
        "unit": "m",
        "definition": "FIT 21.223.0 diveSummaryMesgs.maxDepth",
        "source": "GarminSample.attributes.maxDepth",
        "nullable": true
      },
      {
        "id": "surfaceInterval",
        "type": "number",
        "unit": "s",
        "definition": "FIT 21.223.0 diveSummaryMesgs.surfaceInterval",
        "source": "GarminSample.attributes.surfaceInterval",
        "nullable": true
      },
      {
        "id": "startCns",
        "type": "number",
        "unit": "percent",
        "definition": "FIT 21.223.0 diveSummaryMesgs.startCns",
        "source": "GarminSample.attributes.startCns",
        "nullable": true
      },
      {
        "id": "endCns",
        "type": "number",
        "unit": "percent",
        "definition": "FIT 21.223.0 diveSummaryMesgs.endCns",
        "source": "GarminSample.attributes.endCns",
        "nullable": true
      },
      {
        "id": "startN2",
        "type": "number",
        "unit": "percent",
        "definition": "FIT 21.223.0 diveSummaryMesgs.startN2",
        "source": "GarminSample.attributes.startN2",
        "nullable": true
      },
      {
        "id": "endN2",
        "type": "number",
        "unit": "percent",
        "definition": "FIT 21.223.0 diveSummaryMesgs.endN2",
        "source": "GarminSample.attributes.endN2",
        "nullable": true
      },
      {
        "id": "o2Toxicity",
        "type": "number",
        "unit": "OTUs",
        "definition": "FIT 21.223.0 diveSummaryMesgs.o2Toxicity",
        "source": "GarminSample.attributes.o2Toxicity",
        "nullable": true
      },
      {
        "id": "diveNumber",
        "type": "number",
        "unit": null,
        "definition": "FIT 21.223.0 diveSummaryMesgs.diveNumber",
        "source": "GarminSample.attributes.diveNumber",
        "nullable": true
      },
      {
        "id": "bottomTime",
        "type": "number",
        "unit": "s",
        "definition": "FIT 21.223.0 diveSummaryMesgs.bottomTime",
        "source": "GarminSample.attributes.bottomTime",
        "nullable": true
      },
      {
        "id": "avgPressureSac",
        "type": "number",
        "unit": "bar/min",
        "definition": "FIT 21.223.0 diveSummaryMesgs.avgPressureSac",
        "source": "GarminSample.attributes.avgPressureSac",
        "nullable": true
      },
      {
        "id": "avgVolumeSac",
        "type": "number",
        "unit": "L/min",
        "definition": "FIT 21.223.0 diveSummaryMesgs.avgVolumeSac",
        "source": "GarminSample.attributes.avgVolumeSac",
        "nullable": true
      },
      {
        "id": "avgRmv",
        "type": "number",
        "unit": "L/min",
        "definition": "FIT 21.223.0 diveSummaryMesgs.avgRmv",
        "source": "GarminSample.attributes.avgRmv",
        "nullable": true
      },
      {
        "id": "descentTime",
        "type": "number",
        "unit": "s",
        "definition": "FIT 21.223.0 diveSummaryMesgs.descentTime",
        "source": "GarminSample.attributes.descentTime",
        "nullable": true
      },
      {
        "id": "ascentTime",
        "type": "number",
        "unit": "s",
        "definition": "FIT 21.223.0 diveSummaryMesgs.ascentTime",
        "source": "GarminSample.attributes.ascentTime",
        "nullable": true
      },
      {
        "id": "avgAscentRate",
        "type": "number",
        "unit": "m/s",
        "definition": "FIT 21.223.0 diveSummaryMesgs.avgAscentRate",
        "source": "GarminSample.attributes.avgAscentRate",
        "nullable": true
      },
      {
        "id": "avgDescentRate",
        "type": "number",
        "unit": "m/s",
        "definition": "FIT 21.223.0 diveSummaryMesgs.avgDescentRate",
        "source": "GarminSample.attributes.avgDescentRate",
        "nullable": true
      },
      {
        "id": "maxAscentRate",
        "type": "number",
        "unit": "m/s",
        "definition": "FIT 21.223.0 diveSummaryMesgs.maxAscentRate",
        "source": "GarminSample.attributes.maxAscentRate",
        "nullable": true
      },
      {
        "id": "maxDescentRate",
        "type": "number",
        "unit": "m/s",
        "definition": "FIT 21.223.0 diveSummaryMesgs.maxDescentRate",
        "source": "GarminSample.attributes.maxDescentRate",
        "nullable": true
      },
      {
        "id": "hangTime",
        "type": "number",
        "unit": "s",
        "definition": "FIT 21.223.0 diveSummaryMesgs.hangTime",
        "source": "GarminSample.attributes.hangTime",
        "nullable": true
      }
    ]
  },
  "fit_hrv_arrays": {
    "series": "hrvMesgs",
    "indexed": true,
    "fields": [
      {
        "id": "element_index",
        "type": "integer",
        "unit": "count",
        "definition": "Zero-based index within each original array; no alignment between unrelated arrays is inferred.",
        "source": "GarminSample.attributes array index",
        "nullable": false
      },
      {
        "id": "time",
        "type": "number",
        "unit": "s",
        "definition": "FIT 21.223.0 hrvMesgs.time at the original array index",
        "source": "GarminSample.attributes.time",
        "nullable": true
      }
    ]
  },
  "fit_beat_intervals": {
    "series": "beatIntervalsMesgs",
    "indexed": false,
    "fields": [
      {
        "id": "timestamp",
        "type": "timestamp",
        "unit": "ISO-8601",
        "definition": "FIT 21.223.0 beatIntervalsMesgs.timestamp",
        "source": "GarminSample.attributes.timestamp",
        "nullable": true
      },
      {
        "id": "timestampMs",
        "type": "number",
        "unit": "ms",
        "definition": "FIT 21.223.0 beatIntervalsMesgs.timestampMs",
        "source": "GarminSample.attributes.timestampMs",
        "nullable": true
      }
    ]
  },
  "fit_beat_interval_arrays": {
    "series": "beatIntervalsMesgs",
    "indexed": true,
    "fields": [
      {
        "id": "element_index",
        "type": "integer",
        "unit": "count",
        "definition": "Zero-based index within each original array; no alignment between unrelated arrays is inferred.",
        "source": "GarminSample.attributes array index",
        "nullable": false
      },
      {
        "id": "time",
        "type": "number",
        "unit": "ms",
        "definition": "FIT 21.223.0 beatIntervalsMesgs.time at the original array index",
        "source": "GarminSample.attributes.time",
        "nullable": true
      }
    ]
  },
  "fit_hrv_status": {
    "series": "hrvStatusSummaryMesgs",
    "indexed": false,
    "fields": [
      {
        "id": "timestamp",
        "type": "timestamp",
        "unit": "ISO-8601",
        "definition": "FIT 21.223.0 hrvStatusSummaryMesgs.timestamp",
        "source": "GarminSample.attributes.timestamp",
        "nullable": true
      },
      {
        "id": "weeklyAverage",
        "type": "number",
        "unit": "ms",
        "definition": "FIT 21.223.0 hrvStatusSummaryMesgs.weeklyAverage",
        "source": "GarminSample.attributes.weeklyAverage",
        "nullable": true
      },
      {
        "id": "lastNightAverage",
        "type": "number",
        "unit": "ms",
        "definition": "FIT 21.223.0 hrvStatusSummaryMesgs.lastNightAverage",
        "source": "GarminSample.attributes.lastNightAverage",
        "nullable": true
      },
      {
        "id": "lastNight5MinHigh",
        "type": "number",
        "unit": "ms",
        "definition": "FIT 21.223.0 hrvStatusSummaryMesgs.lastNight5MinHigh",
        "source": "GarminSample.attributes.lastNight5MinHigh",
        "nullable": true
      },
      {
        "id": "baselineLowUpper",
        "type": "number",
        "unit": "ms",
        "definition": "FIT 21.223.0 hrvStatusSummaryMesgs.baselineLowUpper",
        "source": "GarminSample.attributes.baselineLowUpper",
        "nullable": true
      },
      {
        "id": "baselineBalancedLower",
        "type": "number",
        "unit": "ms",
        "definition": "FIT 21.223.0 hrvStatusSummaryMesgs.baselineBalancedLower",
        "source": "GarminSample.attributes.baselineBalancedLower",
        "nullable": true
      },
      {
        "id": "baselineBalancedUpper",
        "type": "number",
        "unit": "ms",
        "definition": "FIT 21.223.0 hrvStatusSummaryMesgs.baselineBalancedUpper",
        "source": "GarminSample.attributes.baselineBalancedUpper",
        "nullable": true
      },
      {
        "id": "status",
        "type": "string",
        "unit": null,
        "definition": "FIT 21.223.0 hrvStatusSummaryMesgs.status; provider code, not an inferred label",
        "source": "GarminSample.attributes.status",
        "nullable": true
      }
    ]
  },
  "fit_hrv_values": {
    "series": "hrvValueMesgs",
    "indexed": false,
    "fields": [
      {
        "id": "timestamp",
        "type": "timestamp",
        "unit": "ISO-8601",
        "definition": "FIT 21.223.0 hrvValueMesgs.timestamp",
        "source": "GarminSample.attributes.timestamp",
        "nullable": true
      },
      {
        "id": "value",
        "type": "number",
        "unit": "ms",
        "definition": "FIT 21.223.0 hrvValueMesgs.value",
        "source": "GarminSample.attributes.value",
        "nullable": true
      }
    ]
  },
  "fit_respiration": {
    "series": "respirationRateMesgs",
    "indexed": false,
    "fields": [
      {
        "id": "timestamp",
        "type": "timestamp",
        "unit": "ISO-8601",
        "definition": "FIT 21.223.0 respirationRateMesgs.timestamp",
        "source": "GarminSample.attributes.timestamp",
        "nullable": true
      },
      {
        "id": "respirationRate",
        "type": "number",
        "unit": "breaths/min",
        "definition": "FIT 21.223.0 respirationRateMesgs.respirationRate",
        "source": "GarminSample.attributes.respirationRate",
        "nullable": true
      }
    ]
  },
  "fit_sleep_assessment": {
    "series": "sleepAssessmentMesgs",
    "indexed": false,
    "fields": [
      {
        "id": "combinedAwakeScore",
        "type": "number",
        "unit": null,
        "definition": "FIT 21.223.0 sleepAssessmentMesgs.combinedAwakeScore",
        "source": "GarminSample.attributes.combinedAwakeScore",
        "nullable": true
      },
      {
        "id": "awakeTimeScore",
        "type": "number",
        "unit": null,
        "definition": "FIT 21.223.0 sleepAssessmentMesgs.awakeTimeScore",
        "source": "GarminSample.attributes.awakeTimeScore",
        "nullable": true
      },
      {
        "id": "awakeningsCountScore",
        "type": "number",
        "unit": null,
        "definition": "FIT 21.223.0 sleepAssessmentMesgs.awakeningsCountScore",
        "source": "GarminSample.attributes.awakeningsCountScore",
        "nullable": true
      },
      {
        "id": "deepSleepScore",
        "type": "number",
        "unit": null,
        "definition": "FIT 21.223.0 sleepAssessmentMesgs.deepSleepScore",
        "source": "GarminSample.attributes.deepSleepScore",
        "nullable": true
      },
      {
        "id": "sleepDurationScore",
        "type": "number",
        "unit": null,
        "definition": "FIT 21.223.0 sleepAssessmentMesgs.sleepDurationScore",
        "source": "GarminSample.attributes.sleepDurationScore",
        "nullable": true
      },
      {
        "id": "lightSleepScore",
        "type": "number",
        "unit": null,
        "definition": "FIT 21.223.0 sleepAssessmentMesgs.lightSleepScore",
        "source": "GarminSample.attributes.lightSleepScore",
        "nullable": true
      },
      {
        "id": "overallSleepScore",
        "type": "number",
        "unit": null,
        "definition": "FIT 21.223.0 sleepAssessmentMesgs.overallSleepScore",
        "source": "GarminSample.attributes.overallSleepScore",
        "nullable": true
      },
      {
        "id": "sleepQualityScore",
        "type": "number",
        "unit": null,
        "definition": "FIT 21.223.0 sleepAssessmentMesgs.sleepQualityScore",
        "source": "GarminSample.attributes.sleepQualityScore",
        "nullable": true
      },
      {
        "id": "sleepRecoveryScore",
        "type": "number",
        "unit": null,
        "definition": "FIT 21.223.0 sleepAssessmentMesgs.sleepRecoveryScore",
        "source": "GarminSample.attributes.sleepRecoveryScore",
        "nullable": true
      },
      {
        "id": "remSleepScore",
        "type": "number",
        "unit": null,
        "definition": "FIT 21.223.0 sleepAssessmentMesgs.remSleepScore",
        "source": "GarminSample.attributes.remSleepScore",
        "nullable": true
      },
      {
        "id": "sleepRestlessnessScore",
        "type": "number",
        "unit": null,
        "definition": "FIT 21.223.0 sleepAssessmentMesgs.sleepRestlessnessScore",
        "source": "GarminSample.attributes.sleepRestlessnessScore",
        "nullable": true
      },
      {
        "id": "awakeningsCount",
        "type": "number",
        "unit": null,
        "definition": "FIT 21.223.0 sleepAssessmentMesgs.awakeningsCount",
        "source": "GarminSample.attributes.awakeningsCount",
        "nullable": true
      },
      {
        "id": "interruptionsScore",
        "type": "number",
        "unit": null,
        "definition": "FIT 21.223.0 sleepAssessmentMesgs.interruptionsScore",
        "source": "GarminSample.attributes.interruptionsScore",
        "nullable": true
      },
      {
        "id": "averageStressDuringSleep",
        "type": "number",
        "unit": null,
        "definition": "FIT 21.223.0 sleepAssessmentMesgs.averageStressDuringSleep",
        "source": "GarminSample.attributes.averageStressDuringSleep",
        "nullable": true
      }
    ]
  },
  "fit_sleep_disruption": {
    "series": "sleepDisruptionSeverityPeriodMesgs",
    "indexed": false,
    "fields": [
      {
        "id": "timestamp",
        "type": "timestamp",
        "unit": "ISO-8601",
        "definition": "FIT 21.223.0 sleepDisruptionSeverityPeriodMesgs.timestamp",
        "source": "GarminSample.attributes.timestamp",
        "nullable": true
      },
      {
        "id": "severity",
        "type": "string",
        "unit": null,
        "definition": "FIT 21.223.0 sleepDisruptionSeverityPeriodMesgs.severity; provider code, not an inferred label",
        "source": "GarminSample.attributes.severity",
        "nullable": true
      }
    ]
  },
  "fit_sleep_severity": {
    "series": "sleepDisruptionOvernightSeverityMesgs",
    "indexed": false,
    "fields": [
      {
        "id": "timestamp",
        "type": "timestamp",
        "unit": "ISO-8601",
        "definition": "FIT 21.223.0 sleepDisruptionOvernightSeverityMesgs.timestamp",
        "source": "GarminSample.attributes.timestamp",
        "nullable": true
      },
      {
        "id": "severity",
        "type": "string",
        "unit": null,
        "definition": "FIT 21.223.0 sleepDisruptionOvernightSeverityMesgs.severity; provider code, not an inferred label",
        "source": "GarminSample.attributes.severity",
        "nullable": true
      }
    ]
  },
  "fit_nap_events": {
    "series": "napEventMesgs",
    "indexed": false,
    "fields": [
      {
        "id": "timestamp",
        "type": "timestamp",
        "unit": "ISO-8601",
        "definition": "FIT 21.223.0 napEventMesgs.timestamp",
        "source": "GarminSample.attributes.timestamp",
        "nullable": true
      },
      {
        "id": "startTime",
        "type": "timestamp",
        "unit": "ISO-8601",
        "definition": "FIT 21.223.0 napEventMesgs.startTime",
        "source": "GarminSample.attributes.startTime",
        "nullable": true
      },
      {
        "id": "startTimezoneOffset",
        "type": "number",
        "unit": "minutes",
        "definition": "FIT 21.223.0 napEventMesgs.startTimezoneOffset",
        "source": "GarminSample.attributes.startTimezoneOffset",
        "nullable": true
      },
      {
        "id": "endTime",
        "type": "timestamp",
        "unit": "ISO-8601",
        "definition": "FIT 21.223.0 napEventMesgs.endTime",
        "source": "GarminSample.attributes.endTime",
        "nullable": true
      },
      {
        "id": "endTimezoneOffset",
        "type": "number",
        "unit": "minutes",
        "definition": "FIT 21.223.0 napEventMesgs.endTimezoneOffset",
        "source": "GarminSample.attributes.endTimezoneOffset",
        "nullable": true
      },
      {
        "id": "updateTimestamp",
        "type": "timestamp",
        "unit": "ISO-8601",
        "definition": "FIT 21.223.0 napEventMesgs.updateTimestamp",
        "source": "GarminSample.attributes.updateTimestamp",
        "nullable": true
      },
      {
        "id": "feedback",
        "type": "string",
        "unit": null,
        "definition": "FIT 21.223.0 napEventMesgs.feedback; SDK provider code or decoded label",
        "source": "GarminSample.attributes.feedback",
        "nullable": true
      },
      {
        "id": "isDeleted",
        "type": "boolean",
        "unit": null,
        "definition": "FIT 21.223.0 napEventMesgs.isDeleted; explicit boolean or SDK 0/1 or true/false label",
        "source": "GarminSample.attributes.isDeleted",
        "nullable": true
      },
      {
        "id": "source",
        "type": "string",
        "unit": null,
        "definition": "FIT 21.223.0 napEventMesgs.source; SDK provider code or decoded label",
        "source": "GarminSample.attributes.source",
        "nullable": true
      }
    ]
  },
  "fit_skin_temp": {
    "series": "skinTempOvernightMesgs",
    "indexed": false,
    "fields": [
      {
        "id": "timestamp",
        "type": "timestamp",
        "unit": "ISO-8601",
        "definition": "FIT 21.223.0 skinTempOvernightMesgs.timestamp",
        "source": "GarminSample.attributes.timestamp",
        "nullable": true
      },
      {
        "id": "averageDeviation",
        "type": "number",
        "unit": null,
        "definition": "FIT 21.223.0 skinTempOvernightMesgs.averageDeviation",
        "source": "GarminSample.attributes.averageDeviation",
        "nullable": true
      },
      {
        "id": "average7DayDeviation",
        "type": "number",
        "unit": null,
        "definition": "FIT 21.223.0 skinTempOvernightMesgs.average7DayDeviation",
        "source": "GarminSample.attributes.average7DayDeviation",
        "nullable": true
      },
      {
        "id": "nightlyValue",
        "type": "number",
        "unit": null,
        "definition": "FIT 21.223.0 skinTempOvernightMesgs.nightlyValue",
        "source": "GarminSample.attributes.nightlyValue",
        "nullable": true
      }
    ]
  },
  "fit_zone_targets": {
    "series": "zonesTargetMesgs",
    "indexed": false,
    "fields": [
      {
        "id": "maxHeartRate",
        "type": "number",
        "unit": null,
        "definition": "FIT 21.223.0 zonesTargetMesgs.maxHeartRate",
        "source": "GarminSample.attributes.maxHeartRate",
        "nullable": true
      },
      {
        "id": "thresholdHeartRate",
        "type": "number",
        "unit": null,
        "definition": "FIT 21.223.0 zonesTargetMesgs.thresholdHeartRate",
        "source": "GarminSample.attributes.thresholdHeartRate",
        "nullable": true
      },
      {
        "id": "functionalThresholdPower",
        "type": "number",
        "unit": null,
        "definition": "FIT 21.223.0 zonesTargetMesgs.functionalThresholdPower",
        "source": "GarminSample.attributes.functionalThresholdPower",
        "nullable": true
      },
      {
        "id": "hrCalcType",
        "type": "string",
        "unit": null,
        "definition": "FIT 21.223.0 zonesTargetMesgs.hrCalcType; SDK provider code or decoded label",
        "source": "GarminSample.attributes.hrCalcType",
        "nullable": true
      },
      {
        "id": "pwrCalcType",
        "type": "string",
        "unit": null,
        "definition": "FIT 21.223.0 zonesTargetMesgs.pwrCalcType; SDK provider code or decoded label",
        "source": "GarminSample.attributes.pwrCalcType",
        "nullable": true
      }
    ]
  },
  "fit_sport": {
    "series": "sportMesgs",
    "indexed": false,
    "fields": [
      {
        "id": "sport",
        "type": "string",
        "unit": null,
        "definition": "FIT 21.223.0 sportMesgs.sport; SDK provider code or decoded label",
        "source": "GarminSample.attributes.sport",
        "nullable": true
      },
      {
        "id": "subSport",
        "type": "string",
        "unit": null,
        "definition": "FIT 21.223.0 sportMesgs.subSport; SDK provider code or decoded label",
        "source": "GarminSample.attributes.subSport",
        "nullable": true
      }
    ]
  },
  "fit_hr_zones": {
    "series": "hrZoneMesgs",
    "indexed": false,
    "fields": [
      {
        "id": "highBpm",
        "type": "number",
        "unit": "bpm",
        "definition": "FIT 21.223.0 hrZoneMesgs.highBpm",
        "source": "GarminSample.attributes.highBpm",
        "nullable": true
      }
    ]
  },
  "fit_speed_zones": {
    "series": "speedZoneMesgs",
    "indexed": false,
    "fields": [
      {
        "id": "highValue",
        "type": "number",
        "unit": "m/s",
        "definition": "FIT 21.223.0 speedZoneMesgs.highValue",
        "source": "GarminSample.attributes.highValue",
        "nullable": true
      }
    ]
  },
  "fit_cadence_zones": {
    "series": "cadenceZoneMesgs",
    "indexed": false,
    "fields": [
      {
        "id": "highValue",
        "type": "number",
        "unit": "rpm",
        "definition": "FIT 21.223.0 cadenceZoneMesgs.highValue",
        "source": "GarminSample.attributes.highValue",
        "nullable": true
      }
    ]
  },
  "fit_power_zones": {
    "series": "powerZoneMesgs",
    "indexed": false,
    "fields": [
      {
        "id": "highValue",
        "type": "number",
        "unit": "W",
        "definition": "FIT 21.223.0 powerZoneMesgs.highValue",
        "source": "GarminSample.attributes.highValue",
        "nullable": true
      }
    ]
  },
  "fit_met_zones": {
    "series": "metZoneMesgs",
    "indexed": false,
    "fields": [
      {
        "id": "highBpm",
        "type": "number",
        "unit": null,
        "definition": "FIT 21.223.0 metZoneMesgs.highBpm",
        "source": "GarminSample.attributes.highBpm",
        "nullable": true
      },
      {
        "id": "calories",
        "type": "number",
        "unit": "kcal / min",
        "definition": "FIT 21.223.0 metZoneMesgs.calories",
        "source": "GarminSample.attributes.calories",
        "nullable": true
      },
      {
        "id": "fatCalories",
        "type": "number",
        "unit": "kcal / min",
        "definition": "FIT 21.223.0 metZoneMesgs.fatCalories",
        "source": "GarminSample.attributes.fatCalories",
        "nullable": true
      }
    ]
  },
  "fit_training_targets": {
    "series": "trainingSettingsMesgs",
    "indexed": false,
    "fields": [
      {
        "id": "targetDistance",
        "type": "number",
        "unit": "m",
        "definition": "FIT 21.223.0 trainingSettingsMesgs.targetDistance",
        "source": "GarminSample.attributes.targetDistance",
        "nullable": true
      },
      {
        "id": "targetSpeed",
        "type": "number",
        "unit": "m/s",
        "definition": "FIT 21.223.0 trainingSettingsMesgs.targetSpeed",
        "source": "GarminSample.attributes.targetSpeed",
        "nullable": true
      },
      {
        "id": "targetTime",
        "type": "number",
        "unit": "s",
        "definition": "FIT 21.223.0 trainingSettingsMesgs.targetTime",
        "source": "GarminSample.attributes.targetTime",
        "nullable": true
      },
      {
        "id": "preciseTargetSpeed",
        "type": "number",
        "unit": "m/s",
        "definition": "FIT 21.223.0 trainingSettingsMesgs.preciseTargetSpeed",
        "source": "GarminSample.attributes.preciseTargetSpeed",
        "nullable": true
      }
    ]
  },
  "fit_dive_gas": {
    "series": "diveGasMesgs",
    "indexed": false,
    "fields": [
      {
        "id": "heliumContent",
        "type": "number",
        "unit": "percent",
        "definition": "FIT 21.223.0 diveGasMesgs.heliumContent",
        "source": "GarminSample.attributes.heliumContent",
        "nullable": true
      },
      {
        "id": "oxygenContent",
        "type": "number",
        "unit": "percent",
        "definition": "FIT 21.223.0 diveGasMesgs.oxygenContent",
        "source": "GarminSample.attributes.oxygenContent",
        "nullable": true
      },
      {
        "id": "status",
        "type": "string",
        "unit": null,
        "definition": "FIT 21.223.0 diveGasMesgs.status; SDK provider code or decoded label",
        "source": "GarminSample.attributes.status",
        "nullable": true
      },
      {
        "id": "mode",
        "type": "string",
        "unit": null,
        "definition": "FIT 21.223.0 diveGasMesgs.mode; SDK provider code or decoded label",
        "source": "GarminSample.attributes.mode",
        "nullable": true
      }
    ]
  },
  "fit_goals": {
    "series": "goalMesgs",
    "indexed": false,
    "fields": [
      {
        "id": "sport",
        "type": "string",
        "unit": null,
        "definition": "FIT 21.223.0 goalMesgs.sport; SDK provider code or decoded label",
        "source": "GarminSample.attributes.sport",
        "nullable": true
      },
      {
        "id": "subSport",
        "type": "string",
        "unit": null,
        "definition": "FIT 21.223.0 goalMesgs.subSport; SDK provider code or decoded label",
        "source": "GarminSample.attributes.subSport",
        "nullable": true
      },
      {
        "id": "startDate",
        "type": "timestamp",
        "unit": "ISO-8601",
        "definition": "FIT 21.223.0 goalMesgs.startDate",
        "source": "GarminSample.attributes.startDate",
        "nullable": true
      },
      {
        "id": "endDate",
        "type": "timestamp",
        "unit": "ISO-8601",
        "definition": "FIT 21.223.0 goalMesgs.endDate",
        "source": "GarminSample.attributes.endDate",
        "nullable": true
      },
      {
        "id": "type",
        "type": "string",
        "unit": null,
        "definition": "FIT 21.223.0 goalMesgs.type; SDK provider code or decoded label",
        "source": "GarminSample.attributes.type",
        "nullable": true
      },
      {
        "id": "value",
        "type": "number",
        "unit": null,
        "definition": "FIT 21.223.0 goalMesgs.value",
        "source": "GarminSample.attributes.value",
        "nullable": true
      },
      {
        "id": "repeat",
        "type": "boolean",
        "unit": null,
        "definition": "FIT 21.223.0 goalMesgs.repeat; explicit boolean or SDK 0/1 or true/false label",
        "source": "GarminSample.attributes.repeat",
        "nullable": true
      },
      {
        "id": "recurrence",
        "type": "string",
        "unit": null,
        "definition": "FIT 21.223.0 goalMesgs.recurrence; SDK provider code or decoded label",
        "source": "GarminSample.attributes.recurrence",
        "nullable": true
      },
      {
        "id": "recurrenceValue",
        "type": "number",
        "unit": null,
        "definition": "FIT 21.223.0 goalMesgs.recurrenceValue",
        "source": "GarminSample.attributes.recurrenceValue",
        "nullable": true
      },
      {
        "id": "enabled",
        "type": "boolean",
        "unit": null,
        "definition": "FIT 21.223.0 goalMesgs.enabled; explicit boolean or SDK 0/1 or true/false label",
        "source": "GarminSample.attributes.enabled",
        "nullable": true
      },
      {
        "id": "source",
        "type": "string",
        "unit": null,
        "definition": "FIT 21.223.0 goalMesgs.source; SDK provider code or decoded label",
        "source": "GarminSample.attributes.source",
        "nullable": true
      }
    ]
  },
  "fit_weather": {
    "series": "weatherConditionsMesgs",
    "indexed": false,
    "fields": [
      {
        "id": "timestamp",
        "type": "timestamp",
        "unit": "ISO-8601",
        "definition": "FIT 21.223.0 weatherConditionsMesgs.timestamp",
        "source": "GarminSample.attributes.timestamp",
        "nullable": true
      },
      {
        "id": "weatherReport",
        "type": "string",
        "unit": null,
        "definition": "FIT 21.223.0 weatherConditionsMesgs.weatherReport; SDK provider code or decoded label",
        "source": "GarminSample.attributes.weatherReport",
        "nullable": true
      },
      {
        "id": "temperature",
        "type": "number",
        "unit": "°C",
        "definition": "FIT 21.223.0 weatherConditionsMesgs.temperature",
        "source": "GarminSample.attributes.temperature",
        "nullable": true
      },
      {
        "id": "condition",
        "type": "string",
        "unit": null,
        "definition": "FIT 21.223.0 weatherConditionsMesgs.condition; SDK provider code or decoded label",
        "source": "GarminSample.attributes.condition",
        "nullable": true
      },
      {
        "id": "windDirection",
        "type": "number",
        "unit": "degrees",
        "definition": "FIT 21.223.0 weatherConditionsMesgs.windDirection",
        "source": "GarminSample.attributes.windDirection",
        "nullable": true
      },
      {
        "id": "windSpeed",
        "type": "number",
        "unit": "m/s",
        "definition": "FIT 21.223.0 weatherConditionsMesgs.windSpeed",
        "source": "GarminSample.attributes.windSpeed",
        "nullable": true
      },
      {
        "id": "precipitationProbability",
        "type": "number",
        "unit": null,
        "definition": "FIT 21.223.0 weatherConditionsMesgs.precipitationProbability",
        "source": "GarminSample.attributes.precipitationProbability",
        "nullable": true
      },
      {
        "id": "temperatureFeelsLike",
        "type": "number",
        "unit": "°C",
        "definition": "FIT 21.223.0 weatherConditionsMesgs.temperatureFeelsLike",
        "source": "GarminSample.attributes.temperatureFeelsLike",
        "nullable": true
      },
      {
        "id": "relativeHumidity",
        "type": "number",
        "unit": null,
        "definition": "FIT 21.223.0 weatherConditionsMesgs.relativeHumidity",
        "source": "GarminSample.attributes.relativeHumidity",
        "nullable": true
      },
      {
        "id": "observedAtTime",
        "type": "timestamp",
        "unit": "ISO-8601",
        "definition": "FIT 21.223.0 weatherConditionsMesgs.observedAtTime",
        "source": "GarminSample.attributes.observedAtTime",
        "nullable": true
      },
      {
        "id": "dayOfWeek",
        "type": "string",
        "unit": null,
        "definition": "FIT 21.223.0 weatherConditionsMesgs.dayOfWeek; SDK provider code or decoded label",
        "source": "GarminSample.attributes.dayOfWeek",
        "nullable": true
      },
      {
        "id": "highTemperature",
        "type": "number",
        "unit": "°C",
        "definition": "FIT 21.223.0 weatherConditionsMesgs.highTemperature",
        "source": "GarminSample.attributes.highTemperature",
        "nullable": true
      },
      {
        "id": "lowTemperature",
        "type": "number",
        "unit": "°C",
        "definition": "FIT 21.223.0 weatherConditionsMesgs.lowTemperature",
        "source": "GarminSample.attributes.lowTemperature",
        "nullable": true
      }
    ]
  },
  "fit_weather_alerts": {
    "series": "weatherAlertMesgs",
    "indexed": false,
    "fields": [
      {
        "id": "timestamp",
        "type": "timestamp",
        "unit": "ISO-8601",
        "definition": "FIT 21.223.0 weatherAlertMesgs.timestamp",
        "source": "GarminSample.attributes.timestamp",
        "nullable": true
      },
      {
        "id": "issueTime",
        "type": "timestamp",
        "unit": "ISO-8601",
        "definition": "FIT 21.223.0 weatherAlertMesgs.issueTime",
        "source": "GarminSample.attributes.issueTime",
        "nullable": true
      },
      {
        "id": "expireTime",
        "type": "timestamp",
        "unit": "ISO-8601",
        "definition": "FIT 21.223.0 weatherAlertMesgs.expireTime",
        "source": "GarminSample.attributes.expireTime",
        "nullable": true
      },
      {
        "id": "severity",
        "type": "string",
        "unit": null,
        "definition": "FIT 21.223.0 weatherAlertMesgs.severity; SDK provider code or decoded label",
        "source": "GarminSample.attributes.severity",
        "nullable": true
      },
      {
        "id": "type",
        "type": "string",
        "unit": null,
        "definition": "FIT 21.223.0 weatherAlertMesgs.type; SDK provider code or decoded label",
        "source": "GarminSample.attributes.type",
        "nullable": true
      }
    ]
  },
  "fit_gyro": {
    "series": "gyroscopeDataMesgs",
    "indexed": false,
    "fields": [
      {
        "id": "timestamp",
        "type": "timestamp",
        "unit": "ISO-8601",
        "definition": "FIT 21.223.0 gyroscopeDataMesgs.timestamp",
        "source": "GarminSample.attributes.timestamp",
        "nullable": true
      },
      {
        "id": "timestampMs",
        "type": "number",
        "unit": "ms",
        "definition": "FIT 21.223.0 gyroscopeDataMesgs.timestampMs",
        "source": "GarminSample.attributes.timestampMs",
        "nullable": true
      }
    ]
  },
  "fit_gyro_arrays": {
    "series": "gyroscopeDataMesgs",
    "indexed": true,
    "fields": [
      {
        "id": "element_index",
        "type": "integer",
        "unit": "count",
        "definition": "Zero-based index within each original array; no alignment between unrelated arrays is inferred.",
        "source": "GarminSample.attributes array index",
        "nullable": false
      },
      {
        "id": "sampleTimeOffset",
        "type": "number",
        "unit": "ms",
        "definition": "FIT 21.223.0 gyroscopeDataMesgs.sampleTimeOffset at the original array index",
        "source": "GarminSample.attributes.sampleTimeOffset",
        "nullable": true
      },
      {
        "id": "gyroX",
        "type": "number",
        "unit": "counts",
        "definition": "FIT 21.223.0 gyroscopeDataMesgs.gyroX at the original array index",
        "source": "GarminSample.attributes.gyroX",
        "nullable": true
      },
      {
        "id": "gyroY",
        "type": "number",
        "unit": "counts",
        "definition": "FIT 21.223.0 gyroscopeDataMesgs.gyroY at the original array index",
        "source": "GarminSample.attributes.gyroY",
        "nullable": true
      },
      {
        "id": "gyroZ",
        "type": "number",
        "unit": "counts",
        "definition": "FIT 21.223.0 gyroscopeDataMesgs.gyroZ at the original array index",
        "source": "GarminSample.attributes.gyroZ",
        "nullable": true
      },
      {
        "id": "calibratedGyroX",
        "type": "number",
        "unit": "deg/s",
        "definition": "FIT 21.223.0 gyroscopeDataMesgs.calibratedGyroX at the original array index",
        "source": "GarminSample.attributes.calibratedGyroX",
        "nullable": true
      },
      {
        "id": "calibratedGyroY",
        "type": "number",
        "unit": "deg/s",
        "definition": "FIT 21.223.0 gyroscopeDataMesgs.calibratedGyroY at the original array index",
        "source": "GarminSample.attributes.calibratedGyroY",
        "nullable": true
      },
      {
        "id": "calibratedGyroZ",
        "type": "number",
        "unit": "deg/s",
        "definition": "FIT 21.223.0 gyroscopeDataMesgs.calibratedGyroZ at the original array index",
        "source": "GarminSample.attributes.calibratedGyroZ",
        "nullable": true
      }
    ]
  },
  "fit_acceleration": {
    "series": "accelerometerDataMesgs",
    "indexed": false,
    "fields": [
      {
        "id": "timestamp",
        "type": "timestamp",
        "unit": "ISO-8601",
        "definition": "FIT 21.223.0 accelerometerDataMesgs.timestamp",
        "source": "GarminSample.attributes.timestamp",
        "nullable": true
      },
      {
        "id": "timestampMs",
        "type": "number",
        "unit": "ms",
        "definition": "FIT 21.223.0 accelerometerDataMesgs.timestampMs",
        "source": "GarminSample.attributes.timestampMs",
        "nullable": true
      }
    ]
  },
  "fit_acceleration_arrays": {
    "series": "accelerometerDataMesgs",
    "indexed": true,
    "fields": [
      {
        "id": "element_index",
        "type": "integer",
        "unit": "count",
        "definition": "Zero-based index within each original array; no alignment between unrelated arrays is inferred.",
        "source": "GarminSample.attributes array index",
        "nullable": false
      },
      {
        "id": "sampleTimeOffset",
        "type": "number",
        "unit": "ms",
        "definition": "FIT 21.223.0 accelerometerDataMesgs.sampleTimeOffset at the original array index",
        "source": "GarminSample.attributes.sampleTimeOffset",
        "nullable": true
      },
      {
        "id": "accelX",
        "type": "number",
        "unit": "counts",
        "definition": "FIT 21.223.0 accelerometerDataMesgs.accelX at the original array index",
        "source": "GarminSample.attributes.accelX",
        "nullable": true
      },
      {
        "id": "accelY",
        "type": "number",
        "unit": "counts",
        "definition": "FIT 21.223.0 accelerometerDataMesgs.accelY at the original array index",
        "source": "GarminSample.attributes.accelY",
        "nullable": true
      },
      {
        "id": "accelZ",
        "type": "number",
        "unit": "counts",
        "definition": "FIT 21.223.0 accelerometerDataMesgs.accelZ at the original array index",
        "source": "GarminSample.attributes.accelZ",
        "nullable": true
      },
      {
        "id": "calibratedAccelX",
        "type": "number",
        "unit": "g",
        "definition": "FIT 21.223.0 accelerometerDataMesgs.calibratedAccelX at the original array index",
        "source": "GarminSample.attributes.calibratedAccelX",
        "nullable": true
      },
      {
        "id": "calibratedAccelY",
        "type": "number",
        "unit": "g",
        "definition": "FIT 21.223.0 accelerometerDataMesgs.calibratedAccelY at the original array index",
        "source": "GarminSample.attributes.calibratedAccelY",
        "nullable": true
      },
      {
        "id": "calibratedAccelZ",
        "type": "number",
        "unit": "g",
        "definition": "FIT 21.223.0 accelerometerDataMesgs.calibratedAccelZ at the original array index",
        "source": "GarminSample.attributes.calibratedAccelZ",
        "nullable": true
      },
      {
        "id": "compressedCalibratedAccelX",
        "type": "number",
        "unit": "mG",
        "definition": "FIT 21.223.0 accelerometerDataMesgs.compressedCalibratedAccelX at the original array index",
        "source": "GarminSample.attributes.compressedCalibratedAccelX",
        "nullable": true
      },
      {
        "id": "compressedCalibratedAccelY",
        "type": "number",
        "unit": "mG",
        "definition": "FIT 21.223.0 accelerometerDataMesgs.compressedCalibratedAccelY at the original array index",
        "source": "GarminSample.attributes.compressedCalibratedAccelY",
        "nullable": true
      },
      {
        "id": "compressedCalibratedAccelZ",
        "type": "number",
        "unit": "mG",
        "definition": "FIT 21.223.0 accelerometerDataMesgs.compressedCalibratedAccelZ at the original array index",
        "source": "GarminSample.attributes.compressedCalibratedAccelZ",
        "nullable": true
      }
    ]
  },
  "fit_magnetic": {
    "series": "magnetometerDataMesgs",
    "indexed": false,
    "fields": [
      {
        "id": "timestamp",
        "type": "timestamp",
        "unit": "ISO-8601",
        "definition": "FIT 21.223.0 magnetometerDataMesgs.timestamp",
        "source": "GarminSample.attributes.timestamp",
        "nullable": true
      },
      {
        "id": "timestampMs",
        "type": "number",
        "unit": "ms",
        "definition": "FIT 21.223.0 magnetometerDataMesgs.timestampMs",
        "source": "GarminSample.attributes.timestampMs",
        "nullable": true
      }
    ]
  },
  "fit_magnetic_arrays": {
    "series": "magnetometerDataMesgs",
    "indexed": true,
    "fields": [
      {
        "id": "element_index",
        "type": "integer",
        "unit": "count",
        "definition": "Zero-based index within each original array; no alignment between unrelated arrays is inferred.",
        "source": "GarminSample.attributes array index",
        "nullable": false
      },
      {
        "id": "sampleTimeOffset",
        "type": "number",
        "unit": "ms",
        "definition": "FIT 21.223.0 magnetometerDataMesgs.sampleTimeOffset at the original array index",
        "source": "GarminSample.attributes.sampleTimeOffset",
        "nullable": true
      },
      {
        "id": "magX",
        "type": "number",
        "unit": "counts",
        "definition": "FIT 21.223.0 magnetometerDataMesgs.magX at the original array index",
        "source": "GarminSample.attributes.magX",
        "nullable": true
      },
      {
        "id": "magY",
        "type": "number",
        "unit": "counts",
        "definition": "FIT 21.223.0 magnetometerDataMesgs.magY at the original array index",
        "source": "GarminSample.attributes.magY",
        "nullable": true
      },
      {
        "id": "magZ",
        "type": "number",
        "unit": "counts",
        "definition": "FIT 21.223.0 magnetometerDataMesgs.magZ at the original array index",
        "source": "GarminSample.attributes.magZ",
        "nullable": true
      },
      {
        "id": "calibratedMagX",
        "type": "number",
        "unit": "G",
        "definition": "FIT 21.223.0 magnetometerDataMesgs.calibratedMagX at the original array index",
        "source": "GarminSample.attributes.calibratedMagX",
        "nullable": true
      },
      {
        "id": "calibratedMagY",
        "type": "number",
        "unit": "G",
        "definition": "FIT 21.223.0 magnetometerDataMesgs.calibratedMagY at the original array index",
        "source": "GarminSample.attributes.calibratedMagY",
        "nullable": true
      },
      {
        "id": "calibratedMagZ",
        "type": "number",
        "unit": "G",
        "definition": "FIT 21.223.0 magnetometerDataMesgs.calibratedMagZ at the original array index",
        "source": "GarminSample.attributes.calibratedMagZ",
        "nullable": true
      }
    ]
  },
  "fit_barometer": {
    "series": "barometerDataMesgs",
    "indexed": false,
    "fields": [
      {
        "id": "timestamp",
        "type": "timestamp",
        "unit": "ISO-8601",
        "definition": "FIT 21.223.0 barometerDataMesgs.timestamp",
        "source": "GarminSample.attributes.timestamp",
        "nullable": true
      },
      {
        "id": "timestampMs",
        "type": "number",
        "unit": "ms",
        "definition": "FIT 21.223.0 barometerDataMesgs.timestampMs",
        "source": "GarminSample.attributes.timestampMs",
        "nullable": true
      }
    ]
  },
  "fit_barometer_arrays": {
    "series": "barometerDataMesgs",
    "indexed": true,
    "fields": [
      {
        "id": "element_index",
        "type": "integer",
        "unit": "count",
        "definition": "Zero-based index within each original array; no alignment between unrelated arrays is inferred.",
        "source": "GarminSample.attributes array index",
        "nullable": false
      },
      {
        "id": "sampleTimeOffset",
        "type": "number",
        "unit": "ms",
        "definition": "FIT 21.223.0 barometerDataMesgs.sampleTimeOffset at the original array index",
        "source": "GarminSample.attributes.sampleTimeOffset",
        "nullable": true
      },
      {
        "id": "baroPres",
        "type": "number",
        "unit": "Pa",
        "definition": "FIT 21.223.0 barometerDataMesgs.baroPres at the original array index",
        "source": "GarminSample.attributes.baroPres",
        "nullable": true
      },
      {
        "id": "enhancedAltitude",
        "type": "number",
        "unit": "m",
        "definition": "FIT 21.223.0 barometerDataMesgs.enhancedAltitude at the original array index",
        "source": "GarminSample.attributes.enhancedAltitude",
        "nullable": true
      }
    ]
  },
  "fit_segment_laps": {
    "series": "segmentLapMesgs",
    "indexed": false,
    "fields": [
      {
        "id": "timestamp",
        "type": "timestamp",
        "unit": "ISO-8601",
        "definition": "FIT 21.223.0 segmentLapMesgs.timestamp",
        "source": "GarminSample.attributes.timestamp",
        "nullable": true
      },
      {
        "id": "event",
        "type": "string",
        "unit": null,
        "definition": "FIT 21.223.0 segmentLapMesgs.event; SDK provider code or decoded label",
        "source": "GarminSample.attributes.event",
        "nullable": true
      },
      {
        "id": "eventType",
        "type": "string",
        "unit": null,
        "definition": "FIT 21.223.0 segmentLapMesgs.eventType; SDK provider code or decoded label",
        "source": "GarminSample.attributes.eventType",
        "nullable": true
      },
      {
        "id": "startTime",
        "type": "timestamp",
        "unit": "ISO-8601",
        "definition": "FIT 21.223.0 segmentLapMesgs.startTime",
        "source": "GarminSample.attributes.startTime",
        "nullable": true
      },
      {
        "id": "totalElapsedTime",
        "type": "number",
        "unit": "s",
        "definition": "FIT 21.223.0 segmentLapMesgs.totalElapsedTime",
        "source": "GarminSample.attributes.totalElapsedTime",
        "nullable": true
      },
      {
        "id": "totalTimerTime",
        "type": "number",
        "unit": "s",
        "definition": "FIT 21.223.0 segmentLapMesgs.totalTimerTime",
        "source": "GarminSample.attributes.totalTimerTime",
        "nullable": true
      },
      {
        "id": "totalDistance",
        "type": "number",
        "unit": "m",
        "definition": "FIT 21.223.0 segmentLapMesgs.totalDistance",
        "source": "GarminSample.attributes.totalDistance",
        "nullable": true
      },
      {
        "id": "totalCycles",
        "type": "number",
        "unit": "cycles",
        "definition": "FIT 21.223.0 segmentLapMesgs.totalCycles",
        "source": "GarminSample.attributes.totalCycles",
        "nullable": true
      },
      {
        "id": "totalStrokes",
        "type": "number",
        "unit": "strokes",
        "definition": "FIT 21.223.0 segmentLapMesgs.totalStrokes (expanded subfield of totalCycles)",
        "source": "GarminSample.attributes.totalStrokes",
        "nullable": true
      },
      {
        "id": "totalCalories",
        "type": "number",
        "unit": "kcal",
        "definition": "FIT 21.223.0 segmentLapMesgs.totalCalories",
        "source": "GarminSample.attributes.totalCalories",
        "nullable": true
      },
      {
        "id": "totalFatCalories",
        "type": "number",
        "unit": "kcal",
        "definition": "FIT 21.223.0 segmentLapMesgs.totalFatCalories",
        "source": "GarminSample.attributes.totalFatCalories",
        "nullable": true
      },
      {
        "id": "avgSpeed",
        "type": "number",
        "unit": "m/s",
        "definition": "FIT 21.223.0 segmentLapMesgs.avgSpeed",
        "source": "GarminSample.attributes.avgSpeed",
        "nullable": true
      },
      {
        "id": "maxSpeed",
        "type": "number",
        "unit": "m/s",
        "definition": "FIT 21.223.0 segmentLapMesgs.maxSpeed",
        "source": "GarminSample.attributes.maxSpeed",
        "nullable": true
      },
      {
        "id": "avgHeartRate",
        "type": "number",
        "unit": "bpm",
        "definition": "FIT 21.223.0 segmentLapMesgs.avgHeartRate",
        "source": "GarminSample.attributes.avgHeartRate",
        "nullable": true
      },
      {
        "id": "maxHeartRate",
        "type": "number",
        "unit": "bpm",
        "definition": "FIT 21.223.0 segmentLapMesgs.maxHeartRate",
        "source": "GarminSample.attributes.maxHeartRate",
        "nullable": true
      },
      {
        "id": "avgCadence",
        "type": "number",
        "unit": "rpm",
        "definition": "FIT 21.223.0 segmentLapMesgs.avgCadence",
        "source": "GarminSample.attributes.avgCadence",
        "nullable": true
      },
      {
        "id": "maxCadence",
        "type": "number",
        "unit": "rpm",
        "definition": "FIT 21.223.0 segmentLapMesgs.maxCadence",
        "source": "GarminSample.attributes.maxCadence",
        "nullable": true
      },
      {
        "id": "avgPower",
        "type": "number",
        "unit": "W",
        "definition": "FIT 21.223.0 segmentLapMesgs.avgPower",
        "source": "GarminSample.attributes.avgPower",
        "nullable": true
      },
      {
        "id": "maxPower",
        "type": "number",
        "unit": "W",
        "definition": "FIT 21.223.0 segmentLapMesgs.maxPower",
        "source": "GarminSample.attributes.maxPower",
        "nullable": true
      },
      {
        "id": "totalAscent",
        "type": "number",
        "unit": "m",
        "definition": "FIT 21.223.0 segmentLapMesgs.totalAscent",
        "source": "GarminSample.attributes.totalAscent",
        "nullable": true
      },
      {
        "id": "totalDescent",
        "type": "number",
        "unit": "m",
        "definition": "FIT 21.223.0 segmentLapMesgs.totalDescent",
        "source": "GarminSample.attributes.totalDescent",
        "nullable": true
      },
      {
        "id": "sport",
        "type": "string",
        "unit": null,
        "definition": "FIT 21.223.0 segmentLapMesgs.sport; SDK provider code or decoded label",
        "source": "GarminSample.attributes.sport",
        "nullable": true
      },
      {
        "id": "normalizedPower",
        "type": "number",
        "unit": "W",
        "definition": "FIT 21.223.0 segmentLapMesgs.normalizedPower",
        "source": "GarminSample.attributes.normalizedPower",
        "nullable": true
      },
      {
        "id": "leftRightBalance",
        "type": "string",
        "unit": null,
        "definition": "FIT 21.223.0 segmentLapMesgs.leftRightBalance; SDK provider code or decoded label; encoded semantics; do not interpret as physical units",
        "source": "GarminSample.attributes.leftRightBalance",
        "nullable": true
      },
      {
        "id": "subSport",
        "type": "string",
        "unit": null,
        "definition": "FIT 21.223.0 segmentLapMesgs.subSport; SDK provider code or decoded label",
        "source": "GarminSample.attributes.subSport",
        "nullable": true
      },
      {
        "id": "totalWork",
        "type": "number",
        "unit": "J",
        "definition": "FIT 21.223.0 segmentLapMesgs.totalWork",
        "source": "GarminSample.attributes.totalWork",
        "nullable": true
      },
      {
        "id": "avgAltitude",
        "type": "number",
        "unit": "m",
        "definition": "FIT 21.223.0 segmentLapMesgs.avgAltitude",
        "source": "GarminSample.attributes.avgAltitude",
        "nullable": true
      },
      {
        "id": "maxAltitude",
        "type": "number",
        "unit": "m",
        "definition": "FIT 21.223.0 segmentLapMesgs.maxAltitude",
        "source": "GarminSample.attributes.maxAltitude",
        "nullable": true
      },
      {
        "id": "avgGrade",
        "type": "number",
        "unit": "%",
        "definition": "FIT 21.223.0 segmentLapMesgs.avgGrade",
        "source": "GarminSample.attributes.avgGrade",
        "nullable": true
      },
      {
        "id": "avgPosGrade",
        "type": "number",
        "unit": "%",
        "definition": "FIT 21.223.0 segmentLapMesgs.avgPosGrade",
        "source": "GarminSample.attributes.avgPosGrade",
        "nullable": true
      },
      {
        "id": "avgNegGrade",
        "type": "number",
        "unit": "%",
        "definition": "FIT 21.223.0 segmentLapMesgs.avgNegGrade",
        "source": "GarminSample.attributes.avgNegGrade",
        "nullable": true
      },
      {
        "id": "maxPosGrade",
        "type": "number",
        "unit": "%",
        "definition": "FIT 21.223.0 segmentLapMesgs.maxPosGrade",
        "source": "GarminSample.attributes.maxPosGrade",
        "nullable": true
      },
      {
        "id": "maxNegGrade",
        "type": "number",
        "unit": "%",
        "definition": "FIT 21.223.0 segmentLapMesgs.maxNegGrade",
        "source": "GarminSample.attributes.maxNegGrade",
        "nullable": true
      },
      {
        "id": "avgTemperature",
        "type": "number",
        "unit": "°C",
        "definition": "FIT 21.223.0 segmentLapMesgs.avgTemperature",
        "source": "GarminSample.attributes.avgTemperature",
        "nullable": true
      },
      {
        "id": "maxTemperature",
        "type": "number",
        "unit": "°C",
        "definition": "FIT 21.223.0 segmentLapMesgs.maxTemperature",
        "source": "GarminSample.attributes.maxTemperature",
        "nullable": true
      },
      {
        "id": "totalMovingTime",
        "type": "number",
        "unit": "s",
        "definition": "FIT 21.223.0 segmentLapMesgs.totalMovingTime",
        "source": "GarminSample.attributes.totalMovingTime",
        "nullable": true
      },
      {
        "id": "avgPosVerticalSpeed",
        "type": "number",
        "unit": "m/s",
        "definition": "FIT 21.223.0 segmentLapMesgs.avgPosVerticalSpeed",
        "source": "GarminSample.attributes.avgPosVerticalSpeed",
        "nullable": true
      },
      {
        "id": "avgNegVerticalSpeed",
        "type": "number",
        "unit": "m/s",
        "definition": "FIT 21.223.0 segmentLapMesgs.avgNegVerticalSpeed",
        "source": "GarminSample.attributes.avgNegVerticalSpeed",
        "nullable": true
      },
      {
        "id": "maxPosVerticalSpeed",
        "type": "number",
        "unit": "m/s",
        "definition": "FIT 21.223.0 segmentLapMesgs.maxPosVerticalSpeed",
        "source": "GarminSample.attributes.maxPosVerticalSpeed",
        "nullable": true
      },
      {
        "id": "maxNegVerticalSpeed",
        "type": "number",
        "unit": "m/s",
        "definition": "FIT 21.223.0 segmentLapMesgs.maxNegVerticalSpeed",
        "source": "GarminSample.attributes.maxNegVerticalSpeed",
        "nullable": true
      },
      {
        "id": "repetitionNum",
        "type": "number",
        "unit": null,
        "definition": "FIT 21.223.0 segmentLapMesgs.repetitionNum",
        "source": "GarminSample.attributes.repetitionNum",
        "nullable": true
      },
      {
        "id": "minAltitude",
        "type": "number",
        "unit": "m",
        "definition": "FIT 21.223.0 segmentLapMesgs.minAltitude",
        "source": "GarminSample.attributes.minAltitude",
        "nullable": true
      },
      {
        "id": "minHeartRate",
        "type": "number",
        "unit": "bpm",
        "definition": "FIT 21.223.0 segmentLapMesgs.minHeartRate",
        "source": "GarminSample.attributes.minHeartRate",
        "nullable": true
      },
      {
        "id": "activeTime",
        "type": "number",
        "unit": "s",
        "definition": "FIT 21.223.0 segmentLapMesgs.activeTime",
        "source": "GarminSample.attributes.activeTime",
        "nullable": true
      },
      {
        "id": "sportEvent",
        "type": "string",
        "unit": null,
        "definition": "FIT 21.223.0 segmentLapMesgs.sportEvent; SDK provider code or decoded label",
        "source": "GarminSample.attributes.sportEvent",
        "nullable": true
      },
      {
        "id": "avgLeftTorqueEffectiveness",
        "type": "number",
        "unit": "percent",
        "definition": "FIT 21.223.0 segmentLapMesgs.avgLeftTorqueEffectiveness",
        "source": "GarminSample.attributes.avgLeftTorqueEffectiveness",
        "nullable": true
      },
      {
        "id": "avgRightTorqueEffectiveness",
        "type": "number",
        "unit": "percent",
        "definition": "FIT 21.223.0 segmentLapMesgs.avgRightTorqueEffectiveness",
        "source": "GarminSample.attributes.avgRightTorqueEffectiveness",
        "nullable": true
      },
      {
        "id": "avgLeftPedalSmoothness",
        "type": "number",
        "unit": "percent",
        "definition": "FIT 21.223.0 segmentLapMesgs.avgLeftPedalSmoothness",
        "source": "GarminSample.attributes.avgLeftPedalSmoothness",
        "nullable": true
      },
      {
        "id": "avgRightPedalSmoothness",
        "type": "number",
        "unit": "percent",
        "definition": "FIT 21.223.0 segmentLapMesgs.avgRightPedalSmoothness",
        "source": "GarminSample.attributes.avgRightPedalSmoothness",
        "nullable": true
      },
      {
        "id": "avgCombinedPedalSmoothness",
        "type": "number",
        "unit": "percent",
        "definition": "FIT 21.223.0 segmentLapMesgs.avgCombinedPedalSmoothness",
        "source": "GarminSample.attributes.avgCombinedPedalSmoothness",
        "nullable": true
      },
      {
        "id": "status",
        "type": "string",
        "unit": null,
        "definition": "FIT 21.223.0 segmentLapMesgs.status; SDK provider code or decoded label",
        "source": "GarminSample.attributes.status",
        "nullable": true
      },
      {
        "id": "avgFractionalCadence",
        "type": "number",
        "unit": "rpm",
        "definition": "FIT 21.223.0 segmentLapMesgs.avgFractionalCadence",
        "source": "GarminSample.attributes.avgFractionalCadence",
        "nullable": true
      },
      {
        "id": "maxFractionalCadence",
        "type": "number",
        "unit": "rpm",
        "definition": "FIT 21.223.0 segmentLapMesgs.maxFractionalCadence",
        "source": "GarminSample.attributes.maxFractionalCadence",
        "nullable": true
      },
      {
        "id": "totalFractionalCycles",
        "type": "number",
        "unit": "cycles",
        "definition": "FIT 21.223.0 segmentLapMesgs.totalFractionalCycles",
        "source": "GarminSample.attributes.totalFractionalCycles",
        "nullable": true
      },
      {
        "id": "frontGearShiftCount",
        "type": "number",
        "unit": null,
        "definition": "FIT 21.223.0 segmentLapMesgs.frontGearShiftCount",
        "source": "GarminSample.attributes.frontGearShiftCount",
        "nullable": true
      },
      {
        "id": "rearGearShiftCount",
        "type": "number",
        "unit": null,
        "definition": "FIT 21.223.0 segmentLapMesgs.rearGearShiftCount",
        "source": "GarminSample.attributes.rearGearShiftCount",
        "nullable": true
      },
      {
        "id": "timeStanding",
        "type": "number",
        "unit": "s",
        "definition": "FIT 21.223.0 segmentLapMesgs.timeStanding",
        "source": "GarminSample.attributes.timeStanding",
        "nullable": true
      },
      {
        "id": "standCount",
        "type": "number",
        "unit": null,
        "definition": "FIT 21.223.0 segmentLapMesgs.standCount",
        "source": "GarminSample.attributes.standCount",
        "nullable": true
      },
      {
        "id": "avgLeftPco",
        "type": "number",
        "unit": "mm",
        "definition": "FIT 21.223.0 segmentLapMesgs.avgLeftPco",
        "source": "GarminSample.attributes.avgLeftPco",
        "nullable": true
      },
      {
        "id": "avgRightPco",
        "type": "number",
        "unit": "mm",
        "definition": "FIT 21.223.0 segmentLapMesgs.avgRightPco",
        "source": "GarminSample.attributes.avgRightPco",
        "nullable": true
      },
      {
        "id": "totalGrit",
        "type": "number",
        "unit": "kGrit",
        "definition": "FIT 21.223.0 segmentLapMesgs.totalGrit",
        "source": "GarminSample.attributes.totalGrit",
        "nullable": true
      },
      {
        "id": "totalFlow",
        "type": "number",
        "unit": "Flow",
        "definition": "FIT 21.223.0 segmentLapMesgs.totalFlow",
        "source": "GarminSample.attributes.totalFlow",
        "nullable": true
      },
      {
        "id": "avgGrit",
        "type": "number",
        "unit": "kGrit",
        "definition": "FIT 21.223.0 segmentLapMesgs.avgGrit",
        "source": "GarminSample.attributes.avgGrit",
        "nullable": true
      },
      {
        "id": "avgFlow",
        "type": "number",
        "unit": "Flow",
        "definition": "FIT 21.223.0 segmentLapMesgs.avgFlow",
        "source": "GarminSample.attributes.avgFlow",
        "nullable": true
      },
      {
        "id": "metabolicCalories",
        "type": "number",
        "unit": "kcal",
        "definition": "FIT 21.223.0 segmentLapMesgs.metabolicCalories",
        "source": "GarminSample.attributes.metabolicCalories",
        "nullable": true
      },
      {
        "id": "totalFractionalAscent",
        "type": "number",
        "unit": "m",
        "definition": "FIT 21.223.0 segmentLapMesgs.totalFractionalAscent",
        "source": "GarminSample.attributes.totalFractionalAscent",
        "nullable": true
      },
      {
        "id": "totalFractionalDescent",
        "type": "number",
        "unit": "m",
        "definition": "FIT 21.223.0 segmentLapMesgs.totalFractionalDescent",
        "source": "GarminSample.attributes.totalFractionalDescent",
        "nullable": true
      },
      {
        "id": "enhancedAvgAltitude",
        "type": "number",
        "unit": "m",
        "definition": "FIT 21.223.0 segmentLapMesgs.enhancedAvgAltitude",
        "source": "GarminSample.attributes.enhancedAvgAltitude",
        "nullable": true
      },
      {
        "id": "enhancedMaxAltitude",
        "type": "number",
        "unit": "m",
        "definition": "FIT 21.223.0 segmentLapMesgs.enhancedMaxAltitude",
        "source": "GarminSample.attributes.enhancedMaxAltitude",
        "nullable": true
      },
      {
        "id": "enhancedMinAltitude",
        "type": "number",
        "unit": "m",
        "definition": "FIT 21.223.0 segmentLapMesgs.enhancedMinAltitude",
        "source": "GarminSample.attributes.enhancedMinAltitude",
        "nullable": true
      }
    ]
  },
  "fit_segment_laps_arrays": {
    "series": "segmentLapMesgs",
    "indexed": true,
    "fields": [
      {
        "id": "element_index",
        "type": "integer",
        "unit": "count",
        "definition": "Zero-based index within each original array; no alignment between unrelated arrays is inferred.",
        "source": "GarminSample.attributes array index",
        "nullable": false
      },
      {
        "id": "timeInHrZone",
        "type": "number",
        "unit": "s",
        "definition": "FIT 21.223.0 segmentLapMesgs.timeInHrZone at the original array index",
        "source": "GarminSample.attributes.timeInHrZone",
        "nullable": true
      },
      {
        "id": "timeInSpeedZone",
        "type": "number",
        "unit": "s",
        "definition": "FIT 21.223.0 segmentLapMesgs.timeInSpeedZone at the original array index",
        "source": "GarminSample.attributes.timeInSpeedZone",
        "nullable": true
      },
      {
        "id": "timeInCadenceZone",
        "type": "number",
        "unit": "s",
        "definition": "FIT 21.223.0 segmentLapMesgs.timeInCadenceZone at the original array index",
        "source": "GarminSample.attributes.timeInCadenceZone",
        "nullable": true
      },
      {
        "id": "timeInPowerZone",
        "type": "number",
        "unit": "s",
        "definition": "FIT 21.223.0 segmentLapMesgs.timeInPowerZone at the original array index",
        "source": "GarminSample.attributes.timeInPowerZone",
        "nullable": true
      },
      {
        "id": "avgLeftPowerPhase",
        "type": "number",
        "unit": "degrees",
        "definition": "FIT 21.223.0 segmentLapMesgs.avgLeftPowerPhase at the original array index",
        "source": "GarminSample.attributes.avgLeftPowerPhase",
        "nullable": true
      },
      {
        "id": "avgLeftPowerPhasePeak",
        "type": "number",
        "unit": "degrees",
        "definition": "FIT 21.223.0 segmentLapMesgs.avgLeftPowerPhasePeak at the original array index",
        "source": "GarminSample.attributes.avgLeftPowerPhasePeak",
        "nullable": true
      },
      {
        "id": "avgRightPowerPhase",
        "type": "number",
        "unit": "degrees",
        "definition": "FIT 21.223.0 segmentLapMesgs.avgRightPowerPhase at the original array index",
        "source": "GarminSample.attributes.avgRightPowerPhase",
        "nullable": true
      },
      {
        "id": "avgRightPowerPhasePeak",
        "type": "number",
        "unit": "degrees",
        "definition": "FIT 21.223.0 segmentLapMesgs.avgRightPowerPhasePeak at the original array index",
        "source": "GarminSample.attributes.avgRightPowerPhasePeak",
        "nullable": true
      },
      {
        "id": "avgPowerPosition",
        "type": "number",
        "unit": "W",
        "definition": "FIT 21.223.0 segmentLapMesgs.avgPowerPosition at the original array index",
        "source": "GarminSample.attributes.avgPowerPosition",
        "nullable": true
      },
      {
        "id": "maxPowerPosition",
        "type": "number",
        "unit": "W",
        "definition": "FIT 21.223.0 segmentLapMesgs.maxPowerPosition at the original array index",
        "source": "GarminSample.attributes.maxPowerPosition",
        "nullable": true
      },
      {
        "id": "avgCadencePosition",
        "type": "number",
        "unit": "rpm",
        "definition": "FIT 21.223.0 segmentLapMesgs.avgCadencePosition at the original array index",
        "source": "GarminSample.attributes.avgCadencePosition",
        "nullable": true
      },
      {
        "id": "maxCadencePosition",
        "type": "number",
        "unit": "rpm",
        "definition": "FIT 21.223.0 segmentLapMesgs.maxCadencePosition at the original array index",
        "source": "GarminSample.attributes.maxCadencePosition",
        "nullable": true
      }
    ]
  },
  "fit_workouts": {
    "series": "workoutMesgs",
    "indexed": false,
    "fields": [
      {
        "id": "sport",
        "type": "string",
        "unit": null,
        "definition": "FIT 21.223.0 workoutMesgs.sport; SDK provider code or decoded label",
        "source": "GarminSample.attributes.sport",
        "nullable": true
      },
      {
        "id": "numValidSteps",
        "type": "number",
        "unit": null,
        "definition": "FIT 21.223.0 workoutMesgs.numValidSteps",
        "source": "GarminSample.attributes.numValidSteps",
        "nullable": true
      },
      {
        "id": "subSport",
        "type": "string",
        "unit": null,
        "definition": "FIT 21.223.0 workoutMesgs.subSport; SDK provider code or decoded label",
        "source": "GarminSample.attributes.subSport",
        "nullable": true
      },
      {
        "id": "poolLength",
        "type": "number",
        "unit": "m",
        "definition": "FIT 21.223.0 workoutMesgs.poolLength",
        "source": "GarminSample.attributes.poolLength",
        "nullable": true
      },
      {
        "id": "poolLengthUnit",
        "type": "string",
        "unit": null,
        "definition": "FIT 21.223.0 workoutMesgs.poolLengthUnit; SDK provider code or decoded label",
        "source": "GarminSample.attributes.poolLengthUnit",
        "nullable": true
      }
    ]
  },
  "fit_workout_sessions": {
    "series": "workoutSessionMesgs",
    "indexed": false,
    "fields": [
      {
        "id": "sport",
        "type": "string",
        "unit": null,
        "definition": "FIT 21.223.0 workoutSessionMesgs.sport; SDK provider code or decoded label",
        "source": "GarminSample.attributes.sport",
        "nullable": true
      },
      {
        "id": "subSport",
        "type": "string",
        "unit": null,
        "definition": "FIT 21.223.0 workoutSessionMesgs.subSport; SDK provider code or decoded label",
        "source": "GarminSample.attributes.subSport",
        "nullable": true
      },
      {
        "id": "numValidSteps",
        "type": "number",
        "unit": null,
        "definition": "FIT 21.223.0 workoutSessionMesgs.numValidSteps",
        "source": "GarminSample.attributes.numValidSteps",
        "nullable": true
      },
      {
        "id": "firstStepIndex",
        "type": "number",
        "unit": null,
        "definition": "FIT 21.223.0 workoutSessionMesgs.firstStepIndex",
        "source": "GarminSample.attributes.firstStepIndex",
        "nullable": true
      },
      {
        "id": "poolLength",
        "type": "number",
        "unit": "m",
        "definition": "FIT 21.223.0 workoutSessionMesgs.poolLength",
        "source": "GarminSample.attributes.poolLength",
        "nullable": true
      },
      {
        "id": "poolLengthUnit",
        "type": "string",
        "unit": null,
        "definition": "FIT 21.223.0 workoutSessionMesgs.poolLengthUnit; SDK provider code or decoded label",
        "source": "GarminSample.attributes.poolLengthUnit",
        "nullable": true
      }
    ]
  },
  "fit_workout_steps": {
    "series": "workoutStepMesgs",
    "indexed": false,
    "fields": [
      {
        "id": "durationType",
        "type": "string",
        "unit": null,
        "definition": "FIT 21.223.0 workoutStepMesgs.durationType; SDK provider code or decoded label",
        "source": "GarminSample.attributes.durationType",
        "nullable": true
      },
      {
        "id": "durationTime",
        "type": "number",
        "unit": "s",
        "definition": "FIT 21.223.0 workoutStepMesgs.durationTime (expanded subfield of durationValue)",
        "source": "GarminSample.attributes.durationTime",
        "nullable": true
      },
      {
        "id": "durationDistance",
        "type": "number",
        "unit": "m",
        "definition": "FIT 21.223.0 workoutStepMesgs.durationDistance (expanded subfield of durationValue)",
        "source": "GarminSample.attributes.durationDistance",
        "nullable": true
      },
      {
        "id": "durationHr",
        "type": "string",
        "unit": null,
        "definition": "FIT 21.223.0 workoutStepMesgs.durationHr (expanded subfield of durationValue); SDK provider code or decoded label; encoded semantics; do not interpret as physical units",
        "source": "GarminSample.attributes.durationHr",
        "nullable": true
      },
      {
        "id": "durationCalories",
        "type": "number",
        "unit": "calories",
        "definition": "FIT 21.223.0 workoutStepMesgs.durationCalories (expanded subfield of durationValue)",
        "source": "GarminSample.attributes.durationCalories",
        "nullable": true
      },
      {
        "id": "durationStep",
        "type": "number",
        "unit": null,
        "definition": "FIT 21.223.0 workoutStepMesgs.durationStep (expanded subfield of durationValue)",
        "source": "GarminSample.attributes.durationStep",
        "nullable": true
      },
      {
        "id": "durationPower",
        "type": "string",
        "unit": null,
        "definition": "FIT 21.223.0 workoutStepMesgs.durationPower (expanded subfield of durationValue); SDK provider code or decoded label; encoded semantics; do not interpret as physical units",
        "source": "GarminSample.attributes.durationPower",
        "nullable": true
      },
      {
        "id": "durationReps",
        "type": "number",
        "unit": null,
        "definition": "FIT 21.223.0 workoutStepMesgs.durationReps (expanded subfield of durationValue)",
        "source": "GarminSample.attributes.durationReps",
        "nullable": true
      },
      {
        "id": "targetType",
        "type": "string",
        "unit": null,
        "definition": "FIT 21.223.0 workoutStepMesgs.targetType; SDK provider code or decoded label",
        "source": "GarminSample.attributes.targetType",
        "nullable": true
      },
      {
        "id": "targetSpeedZone",
        "type": "number",
        "unit": null,
        "definition": "FIT 21.223.0 workoutStepMesgs.targetSpeedZone (expanded subfield of targetValue)",
        "source": "GarminSample.attributes.targetSpeedZone",
        "nullable": true
      },
      {
        "id": "targetHrZone",
        "type": "number",
        "unit": null,
        "definition": "FIT 21.223.0 workoutStepMesgs.targetHrZone (expanded subfield of targetValue)",
        "source": "GarminSample.attributes.targetHrZone",
        "nullable": true
      },
      {
        "id": "targetCadenceZone",
        "type": "number",
        "unit": null,
        "definition": "FIT 21.223.0 workoutStepMesgs.targetCadenceZone (expanded subfield of targetValue)",
        "source": "GarminSample.attributes.targetCadenceZone",
        "nullable": true
      },
      {
        "id": "targetPowerZone",
        "type": "number",
        "unit": null,
        "definition": "FIT 21.223.0 workoutStepMesgs.targetPowerZone (expanded subfield of targetValue)",
        "source": "GarminSample.attributes.targetPowerZone",
        "nullable": true
      },
      {
        "id": "repeatSteps",
        "type": "number",
        "unit": null,
        "definition": "FIT 21.223.0 workoutStepMesgs.repeatSteps (expanded subfield of targetValue)",
        "source": "GarminSample.attributes.repeatSteps",
        "nullable": true
      },
      {
        "id": "repeatTime",
        "type": "number",
        "unit": "s",
        "definition": "FIT 21.223.0 workoutStepMesgs.repeatTime (expanded subfield of targetValue)",
        "source": "GarminSample.attributes.repeatTime",
        "nullable": true
      },
      {
        "id": "repeatDistance",
        "type": "number",
        "unit": "m",
        "definition": "FIT 21.223.0 workoutStepMesgs.repeatDistance (expanded subfield of targetValue)",
        "source": "GarminSample.attributes.repeatDistance",
        "nullable": true
      },
      {
        "id": "repeatCalories",
        "type": "number",
        "unit": "calories",
        "definition": "FIT 21.223.0 workoutStepMesgs.repeatCalories (expanded subfield of targetValue)",
        "source": "GarminSample.attributes.repeatCalories",
        "nullable": true
      },
      {
        "id": "repeatHr",
        "type": "string",
        "unit": null,
        "definition": "FIT 21.223.0 workoutStepMesgs.repeatHr (expanded subfield of targetValue); SDK provider code or decoded label; encoded semantics; do not interpret as physical units",
        "source": "GarminSample.attributes.repeatHr",
        "nullable": true
      },
      {
        "id": "repeatPower",
        "type": "string",
        "unit": null,
        "definition": "FIT 21.223.0 workoutStepMesgs.repeatPower (expanded subfield of targetValue); SDK provider code or decoded label; encoded semantics; do not interpret as physical units",
        "source": "GarminSample.attributes.repeatPower",
        "nullable": true
      },
      {
        "id": "targetStrokeType",
        "type": "string",
        "unit": null,
        "definition": "FIT 21.223.0 workoutStepMesgs.targetStrokeType (expanded subfield of targetValue); SDK provider code or decoded label",
        "source": "GarminSample.attributes.targetStrokeType",
        "nullable": true
      },
      {
        "id": "customTargetSpeedLow",
        "type": "number",
        "unit": "m/s",
        "definition": "FIT 21.223.0 workoutStepMesgs.customTargetSpeedLow (expanded subfield of customTargetValueLow)",
        "source": "GarminSample.attributes.customTargetSpeedLow",
        "nullable": true
      },
      {
        "id": "customTargetHeartRateLow",
        "type": "string",
        "unit": null,
        "definition": "FIT 21.223.0 workoutStepMesgs.customTargetHeartRateLow (expanded subfield of customTargetValueLow); SDK provider code or decoded label; encoded semantics; do not interpret as physical units",
        "source": "GarminSample.attributes.customTargetHeartRateLow",
        "nullable": true
      },
      {
        "id": "customTargetCadenceLow",
        "type": "number",
        "unit": "rpm",
        "definition": "FIT 21.223.0 workoutStepMesgs.customTargetCadenceLow (expanded subfield of customTargetValueLow)",
        "source": "GarminSample.attributes.customTargetCadenceLow",
        "nullable": true
      },
      {
        "id": "customTargetPowerLow",
        "type": "string",
        "unit": null,
        "definition": "FIT 21.223.0 workoutStepMesgs.customTargetPowerLow (expanded subfield of customTargetValueLow); SDK provider code or decoded label; encoded semantics; do not interpret as physical units",
        "source": "GarminSample.attributes.customTargetPowerLow",
        "nullable": true
      },
      {
        "id": "customTargetSpeedHigh",
        "type": "number",
        "unit": "m/s",
        "definition": "FIT 21.223.0 workoutStepMesgs.customTargetSpeedHigh (expanded subfield of customTargetValueHigh)",
        "source": "GarminSample.attributes.customTargetSpeedHigh",
        "nullable": true
      },
      {
        "id": "customTargetHeartRateHigh",
        "type": "string",
        "unit": null,
        "definition": "FIT 21.223.0 workoutStepMesgs.customTargetHeartRateHigh (expanded subfield of customTargetValueHigh); SDK provider code or decoded label; encoded semantics; do not interpret as physical units",
        "source": "GarminSample.attributes.customTargetHeartRateHigh",
        "nullable": true
      },
      {
        "id": "customTargetCadenceHigh",
        "type": "number",
        "unit": "rpm",
        "definition": "FIT 21.223.0 workoutStepMesgs.customTargetCadenceHigh (expanded subfield of customTargetValueHigh)",
        "source": "GarminSample.attributes.customTargetCadenceHigh",
        "nullable": true
      },
      {
        "id": "customTargetPowerHigh",
        "type": "string",
        "unit": null,
        "definition": "FIT 21.223.0 workoutStepMesgs.customTargetPowerHigh (expanded subfield of customTargetValueHigh); SDK provider code or decoded label; encoded semantics; do not interpret as physical units",
        "source": "GarminSample.attributes.customTargetPowerHigh",
        "nullable": true
      },
      {
        "id": "intensity",
        "type": "string",
        "unit": null,
        "definition": "FIT 21.223.0 workoutStepMesgs.intensity; SDK provider code or decoded label",
        "source": "GarminSample.attributes.intensity",
        "nullable": true
      },
      {
        "id": "equipment",
        "type": "string",
        "unit": null,
        "definition": "FIT 21.223.0 workoutStepMesgs.equipment; SDK provider code or decoded label",
        "source": "GarminSample.attributes.equipment",
        "nullable": true
      },
      {
        "id": "exerciseCategory",
        "type": "string",
        "unit": null,
        "definition": "FIT 21.223.0 workoutStepMesgs.exerciseCategory; SDK provider code or decoded label",
        "source": "GarminSample.attributes.exerciseCategory",
        "nullable": true
      },
      {
        "id": "exerciseName",
        "type": "number",
        "unit": null,
        "definition": "FIT 21.223.0 workoutStepMesgs.exerciseName",
        "source": "GarminSample.attributes.exerciseName",
        "nullable": true
      },
      {
        "id": "exerciseWeight",
        "type": "number",
        "unit": "kg",
        "definition": "FIT 21.223.0 workoutStepMesgs.exerciseWeight",
        "source": "GarminSample.attributes.exerciseWeight",
        "nullable": true
      },
      {
        "id": "weightDisplayUnit",
        "type": "string",
        "unit": null,
        "definition": "FIT 21.223.0 workoutStepMesgs.weightDisplayUnit; SDK provider code or decoded label",
        "source": "GarminSample.attributes.weightDisplayUnit",
        "nullable": true
      },
      {
        "id": "secondaryTargetType",
        "type": "string",
        "unit": null,
        "definition": "FIT 21.223.0 workoutStepMesgs.secondaryTargetType; SDK provider code or decoded label",
        "source": "GarminSample.attributes.secondaryTargetType",
        "nullable": true
      },
      {
        "id": "secondaryTargetSpeedZone",
        "type": "number",
        "unit": null,
        "definition": "FIT 21.223.0 workoutStepMesgs.secondaryTargetSpeedZone (expanded subfield of secondaryTargetValue)",
        "source": "GarminSample.attributes.secondaryTargetSpeedZone",
        "nullable": true
      },
      {
        "id": "secondaryTargetHrZone",
        "type": "number",
        "unit": null,
        "definition": "FIT 21.223.0 workoutStepMesgs.secondaryTargetHrZone (expanded subfield of secondaryTargetValue)",
        "source": "GarminSample.attributes.secondaryTargetHrZone",
        "nullable": true
      },
      {
        "id": "secondaryTargetCadenceZone",
        "type": "number",
        "unit": null,
        "definition": "FIT 21.223.0 workoutStepMesgs.secondaryTargetCadenceZone (expanded subfield of secondaryTargetValue)",
        "source": "GarminSample.attributes.secondaryTargetCadenceZone",
        "nullable": true
      },
      {
        "id": "secondaryTargetPowerZone",
        "type": "number",
        "unit": null,
        "definition": "FIT 21.223.0 workoutStepMesgs.secondaryTargetPowerZone (expanded subfield of secondaryTargetValue)",
        "source": "GarminSample.attributes.secondaryTargetPowerZone",
        "nullable": true
      },
      {
        "id": "secondaryTargetStrokeType",
        "type": "string",
        "unit": null,
        "definition": "FIT 21.223.0 workoutStepMesgs.secondaryTargetStrokeType (expanded subfield of secondaryTargetValue); SDK provider code or decoded label",
        "source": "GarminSample.attributes.secondaryTargetStrokeType",
        "nullable": true
      },
      {
        "id": "secondaryCustomTargetSpeedLow",
        "type": "number",
        "unit": "m/s",
        "definition": "FIT 21.223.0 workoutStepMesgs.secondaryCustomTargetSpeedLow (expanded subfield of secondaryCustomTargetValueLow)",
        "source": "GarminSample.attributes.secondaryCustomTargetSpeedLow",
        "nullable": true
      },
      {
        "id": "secondaryCustomTargetHeartRateLow",
        "type": "string",
        "unit": null,
        "definition": "FIT 21.223.0 workoutStepMesgs.secondaryCustomTargetHeartRateLow (expanded subfield of secondaryCustomTargetValueLow); SDK provider code or decoded label; encoded semantics; do not interpret as physical units",
        "source": "GarminSample.attributes.secondaryCustomTargetHeartRateLow",
        "nullable": true
      },
      {
        "id": "secondaryCustomTargetCadenceLow",
        "type": "number",
        "unit": "rpm",
        "definition": "FIT 21.223.0 workoutStepMesgs.secondaryCustomTargetCadenceLow (expanded subfield of secondaryCustomTargetValueLow)",
        "source": "GarminSample.attributes.secondaryCustomTargetCadenceLow",
        "nullable": true
      },
      {
        "id": "secondaryCustomTargetPowerLow",
        "type": "string",
        "unit": null,
        "definition": "FIT 21.223.0 workoutStepMesgs.secondaryCustomTargetPowerLow (expanded subfield of secondaryCustomTargetValueLow); SDK provider code or decoded label; encoded semantics; do not interpret as physical units",
        "source": "GarminSample.attributes.secondaryCustomTargetPowerLow",
        "nullable": true
      },
      {
        "id": "secondaryCustomTargetSpeedHigh",
        "type": "number",
        "unit": "m/s",
        "definition": "FIT 21.223.0 workoutStepMesgs.secondaryCustomTargetSpeedHigh (expanded subfield of secondaryCustomTargetValueHigh)",
        "source": "GarminSample.attributes.secondaryCustomTargetSpeedHigh",
        "nullable": true
      },
      {
        "id": "secondaryCustomTargetHeartRateHigh",
        "type": "string",
        "unit": null,
        "definition": "FIT 21.223.0 workoutStepMesgs.secondaryCustomTargetHeartRateHigh (expanded subfield of secondaryCustomTargetValueHigh); SDK provider code or decoded label; encoded semantics; do not interpret as physical units",
        "source": "GarminSample.attributes.secondaryCustomTargetHeartRateHigh",
        "nullable": true
      },
      {
        "id": "secondaryCustomTargetCadenceHigh",
        "type": "number",
        "unit": "rpm",
        "definition": "FIT 21.223.0 workoutStepMesgs.secondaryCustomTargetCadenceHigh (expanded subfield of secondaryCustomTargetValueHigh)",
        "source": "GarminSample.attributes.secondaryCustomTargetCadenceHigh",
        "nullable": true
      },
      {
        "id": "secondaryCustomTargetPowerHigh",
        "type": "string",
        "unit": null,
        "definition": "FIT 21.223.0 workoutStepMesgs.secondaryCustomTargetPowerHigh (expanded subfield of secondaryCustomTargetValueHigh); SDK provider code or decoded label; encoded semantics; do not interpret as physical units",
        "source": "GarminSample.attributes.secondaryCustomTargetPowerHigh",
        "nullable": true
      }
    ]
  },
  "fit_exercise_codes": {
    "series": "exerciseTitleMesgs",
    "indexed": false,
    "fields": [
      {
        "id": "exerciseCategory",
        "type": "string",
        "unit": null,
        "definition": "FIT 21.223.0 exerciseTitleMesgs.exerciseCategory; SDK provider code or decoded label",
        "source": "GarminSample.attributes.exerciseCategory",
        "nullable": true
      },
      {
        "id": "exerciseName",
        "type": "number",
        "unit": null,
        "definition": "FIT 21.223.0 exerciseTitleMesgs.exerciseName",
        "source": "GarminSample.attributes.exerciseName",
        "nullable": true
      }
    ]
  },
  "fit_schedule": {
    "series": "scheduleMesgs",
    "indexed": false,
    "fields": [
      {
        "id": "timeCreated",
        "type": "timestamp",
        "unit": "ISO-8601",
        "definition": "FIT 21.223.0 scheduleMesgs.timeCreated",
        "source": "GarminSample.attributes.timeCreated",
        "nullable": true
      },
      {
        "id": "completed",
        "type": "boolean",
        "unit": null,
        "definition": "FIT 21.223.0 scheduleMesgs.completed; explicit boolean or SDK 0/1 or true/false label",
        "source": "GarminSample.attributes.completed",
        "nullable": true
      },
      {
        "id": "type",
        "type": "string",
        "unit": null,
        "definition": "FIT 21.223.0 scheduleMesgs.type; SDK provider code or decoded label",
        "source": "GarminSample.attributes.type",
        "nullable": true
      }
    ]
  },
  "fit_monitoring_info": {
    "series": "monitoringInfoMesgs",
    "indexed": false,
    "fields": [
      {
        "id": "timestamp",
        "type": "timestamp",
        "unit": "ISO-8601",
        "definition": "FIT 21.223.0 monitoringInfoMesgs.timestamp",
        "source": "GarminSample.attributes.timestamp",
        "nullable": true
      },
      {
        "id": "restingMetabolicRate",
        "type": "number",
        "unit": "kcal / day",
        "definition": "FIT 21.223.0 monitoringInfoMesgs.restingMetabolicRate",
        "source": "GarminSample.attributes.restingMetabolicRate",
        "nullable": true
      }
    ]
  },
  "fit_monitoring_in_arrays": {
    "series": "monitoringInfoMesgs",
    "indexed": true,
    "fields": [
      {
        "id": "element_index",
        "type": "integer",
        "unit": "count",
        "definition": "Zero-based index within each original array; no alignment between unrelated arrays is inferred.",
        "source": "GarminSample.attributes array index",
        "nullable": false
      },
      {
        "id": "activityType",
        "type": "string",
        "unit": null,
        "definition": "FIT 21.223.0 monitoringInfoMesgs.activityType at the original array index; SDK provider code or decoded label",
        "source": "GarminSample.attributes.activityType",
        "nullable": true
      },
      {
        "id": "cyclesToDistance",
        "type": "number",
        "unit": "m/cycle",
        "definition": "FIT 21.223.0 monitoringInfoMesgs.cyclesToDistance at the original array index",
        "source": "GarminSample.attributes.cyclesToDistance",
        "nullable": true
      },
      {
        "id": "cyclesToCalories",
        "type": "number",
        "unit": "kcal/cycle",
        "definition": "FIT 21.223.0 monitoringInfoMesgs.cyclesToCalories at the original array index",
        "source": "GarminSample.attributes.cyclesToCalories",
        "nullable": true
      }
    ]
  },
  "fit_hsa_events": {
    "series": "hsaEventMesgs",
    "indexed": false,
    "fields": [
      {
        "id": "timestamp",
        "type": "timestamp",
        "unit": "ISO-8601",
        "definition": "FIT 21.223.0 hsaEventMesgs.timestamp",
        "source": "GarminSample.attributes.timestamp",
        "nullable": true
      },
      {
        "id": "eventId",
        "type": "number",
        "unit": null,
        "definition": "FIT 21.223.0 hsaEventMesgs.eventId",
        "source": "GarminSample.attributes.eventId",
        "nullable": true
      }
    ]
  },
  "fit_hsa_acceleration": {
    "series": "hsaAccelerometerDataMesgs",
    "indexed": false,
    "fields": [
      {
        "id": "timestamp",
        "type": "timestamp",
        "unit": "ISO-8601",
        "definition": "FIT 21.223.0 hsaAccelerometerDataMesgs.timestamp",
        "source": "GarminSample.attributes.timestamp",
        "nullable": true
      },
      {
        "id": "timestampMs",
        "type": "number",
        "unit": "ms",
        "definition": "FIT 21.223.0 hsaAccelerometerDataMesgs.timestampMs",
        "source": "GarminSample.attributes.timestampMs",
        "nullable": true
      },
      {
        "id": "samplingInterval",
        "type": "number",
        "unit": "ms",
        "definition": "FIT 21.223.0 hsaAccelerometerDataMesgs.samplingInterval",
        "source": "GarminSample.attributes.samplingInterval",
        "nullable": true
      },
      {
        "id": "timestamp32k",
        "type": "number",
        "unit": null,
        "definition": "FIT 21.223.0 hsaAccelerometerDataMesgs.timestamp32k",
        "source": "GarminSample.attributes.timestamp32k",
        "nullable": true
      }
    ]
  },
  "fit_hsa_accelerat_arrays": {
    "series": "hsaAccelerometerDataMesgs",
    "indexed": true,
    "fields": [
      {
        "id": "element_index",
        "type": "integer",
        "unit": "count",
        "definition": "Zero-based index within each original array; no alignment between unrelated arrays is inferred.",
        "source": "GarminSample.attributes array index",
        "nullable": false
      },
      {
        "id": "accelX",
        "type": "number",
        "unit": "mG",
        "definition": "FIT 21.223.0 hsaAccelerometerDataMesgs.accelX at the original array index",
        "source": "GarminSample.attributes.accelX",
        "nullable": true
      },
      {
        "id": "accelY",
        "type": "number",
        "unit": "mG",
        "definition": "FIT 21.223.0 hsaAccelerometerDataMesgs.accelY at the original array index",
        "source": "GarminSample.attributes.accelY",
        "nullable": true
      },
      {
        "id": "accelZ",
        "type": "number",
        "unit": "mG",
        "definition": "FIT 21.223.0 hsaAccelerometerDataMesgs.accelZ at the original array index",
        "source": "GarminSample.attributes.accelZ",
        "nullable": true
      }
    ]
  },
  "fit_hsa_gyro": {
    "series": "hsaGyroscopeDataMesgs",
    "indexed": false,
    "fields": [
      {
        "id": "timestamp",
        "type": "timestamp",
        "unit": "ISO-8601",
        "definition": "FIT 21.223.0 hsaGyroscopeDataMesgs.timestamp",
        "source": "GarminSample.attributes.timestamp",
        "nullable": true
      },
      {
        "id": "timestampMs",
        "type": "number",
        "unit": "ms",
        "definition": "FIT 21.223.0 hsaGyroscopeDataMesgs.timestampMs",
        "source": "GarminSample.attributes.timestampMs",
        "nullable": true
      },
      {
        "id": "samplingInterval",
        "type": "number",
        "unit": "1/32768 s",
        "definition": "FIT 21.223.0 hsaGyroscopeDataMesgs.samplingInterval",
        "source": "GarminSample.attributes.samplingInterval",
        "nullable": true
      },
      {
        "id": "timestamp32k",
        "type": "number",
        "unit": "1/32768 s",
        "definition": "FIT 21.223.0 hsaGyroscopeDataMesgs.timestamp32k",
        "source": "GarminSample.attributes.timestamp32k",
        "nullable": true
      }
    ]
  },
  "fit_hsa_gyro_arrays": {
    "series": "hsaGyroscopeDataMesgs",
    "indexed": true,
    "fields": [
      {
        "id": "element_index",
        "type": "integer",
        "unit": "count",
        "definition": "Zero-based index within each original array; no alignment between unrelated arrays is inferred.",
        "source": "GarminSample.attributes array index",
        "nullable": false
      },
      {
        "id": "gyroX",
        "type": "number",
        "unit": "deg/s",
        "definition": "FIT 21.223.0 hsaGyroscopeDataMesgs.gyroX at the original array index",
        "source": "GarminSample.attributes.gyroX",
        "nullable": true
      },
      {
        "id": "gyroY",
        "type": "number",
        "unit": "deg/s",
        "definition": "FIT 21.223.0 hsaGyroscopeDataMesgs.gyroY at the original array index",
        "source": "GarminSample.attributes.gyroY",
        "nullable": true
      },
      {
        "id": "gyroZ",
        "type": "number",
        "unit": "deg/s",
        "definition": "FIT 21.223.0 hsaGyroscopeDataMesgs.gyroZ at the original array index",
        "source": "GarminSample.attributes.gyroZ",
        "nullable": true
      }
    ]
  },
  "fit_accel_features": {
    "series": "aadAccelFeaturesMesgs",
    "indexed": false,
    "fields": [
      {
        "id": "timestamp",
        "type": "timestamp",
        "unit": "ISO-8601",
        "definition": "FIT 21.223.0 aadAccelFeaturesMesgs.timestamp",
        "source": "GarminSample.attributes.timestamp",
        "nullable": true
      },
      {
        "id": "time",
        "type": "number",
        "unit": "s",
        "definition": "FIT 21.223.0 aadAccelFeaturesMesgs.time",
        "source": "GarminSample.attributes.time",
        "nullable": true
      },
      {
        "id": "energyTotal",
        "type": "number",
        "unit": null,
        "definition": "FIT 21.223.0 aadAccelFeaturesMesgs.energyTotal",
        "source": "GarminSample.attributes.energyTotal",
        "nullable": true
      },
      {
        "id": "zeroCrossCnt",
        "type": "number",
        "unit": null,
        "definition": "FIT 21.223.0 aadAccelFeaturesMesgs.zeroCrossCnt",
        "source": "GarminSample.attributes.zeroCrossCnt",
        "nullable": true
      },
      {
        "id": "instance",
        "type": "number",
        "unit": null,
        "definition": "FIT 21.223.0 aadAccelFeaturesMesgs.instance",
        "source": "GarminSample.attributes.instance",
        "nullable": true
      },
      {
        "id": "timeAboveThreshold",
        "type": "number",
        "unit": "s",
        "definition": "FIT 21.223.0 aadAccelFeaturesMesgs.timeAboveThreshold",
        "source": "GarminSample.attributes.timeAboveThreshold",
        "nullable": true
      }
    ]
  },
  "fit_raw_bbi": {
    "series": "rawBbiMesgs",
    "indexed": false,
    "fields": [
      {
        "id": "timestamp",
        "type": "timestamp",
        "unit": "ISO-8601",
        "definition": "FIT 21.223.0 rawBbiMesgs.timestamp",
        "source": "GarminSample.attributes.timestamp",
        "nullable": true
      },
      {
        "id": "timestampMs",
        "type": "number",
        "unit": "ms",
        "definition": "FIT 21.223.0 rawBbiMesgs.timestampMs",
        "source": "GarminSample.attributes.timestampMs",
        "nullable": true
      }
    ]
  },
  "fit_raw_bbi_arrays": {
    "series": "rawBbiMesgs",
    "indexed": true,
    "fields": [
      {
        "id": "element_index",
        "type": "integer",
        "unit": "count",
        "definition": "Zero-based index within each original array; no alignment between unrelated arrays is inferred.",
        "source": "GarminSample.attributes array index",
        "nullable": false
      },
      {
        "id": "time",
        "type": "number",
        "unit": "ms",
        "definition": "FIT 21.223.0 rawBbiMesgs.time at the original array index",
        "source": "GarminSample.attributes.time",
        "nullable": true
      },
      {
        "id": "quality",
        "type": "number",
        "unit": null,
        "definition": "FIT 21.223.0 rawBbiMesgs.quality at the original array index",
        "source": "GarminSample.attributes.quality",
        "nullable": true
      },
      {
        "id": "gap",
        "type": "number",
        "unit": null,
        "definition": "FIT 21.223.0 rawBbiMesgs.gap at the original array index",
        "source": "GarminSample.attributes.gap",
        "nullable": true
      }
    ]
  },
  "fit_shot_summary": {
    "series": "chronoShotSessionMesgs",
    "indexed": false,
    "fields": [
      {
        "id": "timestamp",
        "type": "timestamp",
        "unit": "ISO-8601",
        "definition": "FIT 21.223.0 chronoShotSessionMesgs.timestamp",
        "source": "GarminSample.attributes.timestamp",
        "nullable": true
      },
      {
        "id": "minSpeed",
        "type": "number",
        "unit": "m/s",
        "definition": "FIT 21.223.0 chronoShotSessionMesgs.minSpeed",
        "source": "GarminSample.attributes.minSpeed",
        "nullable": true
      },
      {
        "id": "maxSpeed",
        "type": "number",
        "unit": "m/s",
        "definition": "FIT 21.223.0 chronoShotSessionMesgs.maxSpeed",
        "source": "GarminSample.attributes.maxSpeed",
        "nullable": true
      },
      {
        "id": "avgSpeed",
        "type": "number",
        "unit": "m/s",
        "definition": "FIT 21.223.0 chronoShotSessionMesgs.avgSpeed",
        "source": "GarminSample.attributes.avgSpeed",
        "nullable": true
      },
      {
        "id": "shotCount",
        "type": "number",
        "unit": null,
        "definition": "FIT 21.223.0 chronoShotSessionMesgs.shotCount",
        "source": "GarminSample.attributes.shotCount",
        "nullable": true
      },
      {
        "id": "standardDeviation",
        "type": "number",
        "unit": "m/s",
        "definition": "FIT 21.223.0 chronoShotSessionMesgs.standardDeviation",
        "source": "GarminSample.attributes.standardDeviation",
        "nullable": true
      }
    ]
  },
  "fit_shot_samples": {
    "series": "chronoShotDataMesgs",
    "indexed": false,
    "fields": [
      {
        "id": "timestamp",
        "type": "timestamp",
        "unit": "ISO-8601",
        "definition": "FIT 21.223.0 chronoShotDataMesgs.timestamp",
        "source": "GarminSample.attributes.timestamp",
        "nullable": true
      },
      {
        "id": "shotSpeed",
        "type": "number",
        "unit": "m/s",
        "definition": "FIT 21.223.0 chronoShotDataMesgs.shotSpeed",
        "source": "GarminSample.attributes.shotSpeed",
        "nullable": true
      },
      {
        "id": "shotNum",
        "type": "number",
        "unit": null,
        "definition": "FIT 21.223.0 chronoShotDataMesgs.shotNum",
        "source": "GarminSample.attributes.shotNum",
        "nullable": true
      }
    ]
  },
  "fit_tank_updates": {
    "series": "tankUpdateMesgs",
    "indexed": false,
    "fields": [
      {
        "id": "timestamp",
        "type": "timestamp",
        "unit": "ISO-8601",
        "definition": "FIT 21.223.0 tankUpdateMesgs.timestamp",
        "source": "GarminSample.attributes.timestamp",
        "nullable": true
      },
      {
        "id": "pressure",
        "type": "number",
        "unit": "bar",
        "definition": "FIT 21.223.0 tankUpdateMesgs.pressure",
        "source": "GarminSample.attributes.pressure",
        "nullable": true
      }
    ]
  },
  "fit_tank_summary": {
    "series": "tankSummaryMesgs",
    "indexed": false,
    "fields": [
      {
        "id": "timestamp",
        "type": "timestamp",
        "unit": "ISO-8601",
        "definition": "FIT 21.223.0 tankSummaryMesgs.timestamp",
        "source": "GarminSample.attributes.timestamp",
        "nullable": true
      },
      {
        "id": "startPressure",
        "type": "number",
        "unit": "bar",
        "definition": "FIT 21.223.0 tankSummaryMesgs.startPressure",
        "source": "GarminSample.attributes.startPressure",
        "nullable": true
      },
      {
        "id": "endPressure",
        "type": "number",
        "unit": "bar",
        "definition": "FIT 21.223.0 tankSummaryMesgs.endPressure",
        "source": "GarminSample.attributes.endPressure",
        "nullable": true
      },
      {
        "id": "volumeUsed",
        "type": "number",
        "unit": "L",
        "definition": "FIT 21.223.0 tankSummaryMesgs.volumeUsed",
        "source": "GarminSample.attributes.volumeUsed",
        "nullable": true
      }
    ]
  }
});
