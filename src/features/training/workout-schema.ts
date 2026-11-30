import { z } from "zod";

const label=z.string().trim().min(1).max(100);
const positiveInt=(max:number)=>z.number().int().min(1).max(max);
const rest=z.number().int().min(0).max(7200).nullable();
const intensity=z.string().trim().max(80).nullable();

const runBlock=z.object({
  name:label,
  durationMin:positiveInt(1440),
  speedKph:z.number().positive().max(40),
  repeatCount:positiveInt(100),
  restSeconds:rest,
  intensity,
});
const bikeBlock=z.object({
  name:label,
  durationMin:positiveInt(1440),
  speedKph:z.number().positive().max(100),
  repeatCount:positiveInt(100),
  restSeconds:rest,
  intensity,
});
const swimBlock=z.object({
  name:label,
  repeatCount:positiveInt(100),
  distanceM:positiveInt(10000),
  restSeconds:rest,
  stroke:z.string().trim().max(40).nullable(),
});
const exercise=z.object({name:label,reps:z.string().trim().min(1).max(30)});
const strengthGroup=z.object({
  sets:positiveInt(100),
  restSeconds:rest,
  exercises:z.array(exercise).min(1).max(12),
});

export const workoutSchemas={
  RUNNING:z.object({sport:z.literal("RUNNING"),blocks:z.array(runBlock).min(1).max(50)}),
  CYCLING:z.object({sport:z.literal("CYCLING"),blocks:z.array(bikeBlock).min(1).max(50)}),
  SWIMMING:z.object({sport:z.literal("SWIMMING"),blocks:z.array(swimBlock).min(1).max(50)}),
  STRENGTH:z.object({sport:z.literal("STRENGTH"),groups:z.array(strengthGroup).min(1).max(30)}),
} as const;
export type WorkoutContent=
  | z.infer<typeof workoutSchemas.RUNNING>
  | z.infer<typeof workoutSchemas.CYCLING>
  | z.infer<typeof workoutSchemas.SWIMMING>
  | z.infer<typeof workoutSchemas.STRENGTH>;
