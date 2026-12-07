import type {Dataset,Row} from "./registry.ts";
// Fictional records from the existing MCP sample contract. Not production records.
export const synthetic:Record<Dataset,Row[]> = {
 activities:[
 {date:"2026-12-01",id:"demo-run-1",sport:"running",distance_km:8,duration_min:50,avg_hr_bpm:143},
 {date:"2026-12-02",id:"demo-swim-1",sport:"swimming",distance_km:1.2,duration_min:35,avg_hr_bpm:null},
 {date:"2026-12-03",id:"demo-bike-1",sport:"cycling",distance_km:30,duration_min:75,avg_hr_bpm:132},
 {date:"2026-12-04",id:"demo-run-2",sport:"running",distance_km:6,duration_min:38,avg_hr_bpm:139},
 {date:"2026-12-04",id:"demo-gym-1",sport:"strength",distance_km:null,duration_min:40,avg_hr_bpm:108},
 {date:"2026-12-05",id:"demo-swim-2",sport:"swimming",distance_km:1.6,duration_min:42,avg_hr_bpm:124},
 {date:"2026-12-06",id:"demo-run-3",sport:"running",distance_km:10,duration_min:61,avg_hr_bpm:149}],
 daily_health:[[12080,850,2050,2900,44],[6120,550,2050,2600,44],[7450,1050,2050,3100,45],[11200,970,2090,3060,45],[5800,450,2000,2450,null],[14800,1040,2060,3100,45]].map(([steps,active_kcal,resting_kcal,total_kcal,running_vo2_max],i)=>({date:"2026-12-0"+(i+1),steps,active_kcal,resting_kcal,total_kcal,running_vo2_max})),
 recovery:[[440,48,57],[465,52,55],[420,45,59],[452,50,57],[475,null,56],[448,47,58]].map(([sleep_min,hrv_ms,resting_hr_bpm],i)=>({date:"2026-12-0"+(i+1),sleep_min,hrv_ms,resting_hr_bpm})),
 body_composition:[{date:"2026-12-01",weight_kg:80,body_fat_pct:20,skeletal_muscle_kg:34},{date:"2026-12-06",weight_kg:79.9,body_fat_pct:19.9,skeletal_muscle_kg:34}],
 competitions:[{date:"2026-12-12",event:"Demo Lakeside 10K",sport:"running",distance_km:10,status:"planned"},{date:"2026-12-19",event:"Demo Sprint Triathlon",sport:"triathlon",distance_km:25.75,status:"planned"}],
};
