// Explicit observed code allowlist; not an exhaustive Garmin vocabulary or score threshold.
export const sleepQualifierComponents=Object.freeze(["awakeCount","deepPercentage","lightPercentage","overall","remPercentage","restlessness","stress","totalDuration"]);
export const sleepQualifierChoices=Object.freeze(["EXCELLENT","GOOD","FAIR","POOR"]);
export function unknownSleepQualifierCount(data){
 const scores=data?.sleepScores;
 return sleepQualifierComponents.reduce((n,key)=>{
  const value=scores?.[key]?.qualifierKey;
  return n+Number(value!==null&&value!==undefined&&!(typeof value==="string"&&sleepQualifierChoices.includes(value)));
 },0);
}
