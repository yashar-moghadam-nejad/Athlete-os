export type RunBlock={name:string;durationMin:number;speedKph:number;repeatCount:number;restSeconds:number|null;intensity:string|null};
export type BikeBlock=RunBlock;
export type SwimBlock={name:string;repeatCount:number;distanceM:number;restSeconds:number|null;stroke:string|null};
export type StrengthExercise={name:string;reps:string};
export type StrengthGroup={sets:number;restSeconds:number|null;exercises:StrengthExercise[]};
export type WorkoutContent=
  | {sport:"RUNNING";blocks:RunBlock[]}
  | {sport:"CYCLING";blocks:BikeBlock[]}
  | {sport:"SWIMMING";blocks:SwimBlock[]}
  | {sport:"STRENGTH";groups:StrengthGroup[]};
