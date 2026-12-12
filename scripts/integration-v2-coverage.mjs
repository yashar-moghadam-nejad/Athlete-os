import {createHash} from "node:crypto";
import {readFileSync,writeFileSync} from "node:fs";
import {pathToFileURL} from "node:url";
import {allFields} from "../src/features/body/fields.ts";
import {classifications,bodyDecision,recordFields,verifyReviewedRecordFields} from "../src/features/integration/v2/fields.ts";
import {fitInventory,seriesFields} from "../src/features/integration/v2/series-fields.ts";

const root = new URL("../",import.meta.url);
const read = path => readFileSync(new URL(path,root),"utf8");
const manifestPath = "src/features/integration/v2/coverage-baseline.json";
const provider = JSON.parse(read("docs/v6-integration-api-v2/provider-paths.json"));
const historical = JSON.parse(read("docs/v6-integration-api-v2/historical-paths.json"));
const production = JSON.parse(read("docs/v6-integration-api-v2/production-paths.json"));
const privacy = /latitude|longitude|location|positionLat|positionLong|polyline|geographic|gps|timestampLocal|timeZone|serial|uuid|profileId|profilePK|userId|owner|deviceId|kid|comment|description|image|url|name|notes?|manufacturer|identif|jetLagTrip|deviceDisplay/i;

const operational = {
  GarminRecord: [["athleteId","sourceKey","sourceHash","parentId"],["connection","observedAt","providerVersion","data","samples"],
    ["dataset","date","occurredAt","typeKey","groupKey","duration","calories","distance"]],
  GarminSample: [["athleteId","sourceKey"],["record","dataset","series","attributes"],["ordinal","occurredAt","value"]],
  GarminArchive: [["athleteId","sourceKey","hash","bytes","payload"],["connection","dataset","fetchedAt","parserVersion"],[]],
  GarminFile: [["hash","bytes"],["length","links"],[]],
  GarminFileLink: [["athleteId","activityId","hash"],["connection","file","fetchedAt","parserVersion","status"],[]],
  BodyAnalysis: [["id","athleteId","device","createdBy","updatedBy"],["testTime","values","createdAt","updatedAt","version","athlete","creator","updater"],["testDate"]],
  Race: [["id","athleteId","name","location","distanceNotes","officialUrl","notes","createdBy","updatedBy"],
    ["createdAt","updatedAt","version","athlete","creator","updater"],
    ["raceType","raceDate","distanceM","targetFinishSeconds","registrationStatus","raceStatus","actualFinishSeconds","isPrimary"]],
};

function relationalInventory() {
  const prisma = read("prisma/schema.prisma");
  return Object.entries(operational).flatMap(([model,decisions])=>{
    const declaration = prisma.match(new RegExp("^model "+model+" \\{([\\s\\S]*?)^\\}","m"))?.[1];
    if (!declaration) throw Error("Missing Prisma model "+model);
    const keys = [...declaration.matchAll(/^\s+(\w+)\s+\w+/gm)].map(match=>match[1]);
    const documented = decisions.flat();
    if (new Set(documented).size!==keys.length || keys.some(key=>!documented.includes(key))) {
      throw Error("Unclassified or obsolete Prisma field in "+model);
    }
    return keys.map(key=>{
      const index=decisions.findIndex(list=>list.includes(key));
      return {path:model+"."+key,classification:["private","internal","derived"][index],reason:[
        "Operational identifier, private storage or free-text field.",
        "Storage/relationship metadata, not a public field.",
        "Used only through an applicable, typed analytical projection or row selection.",
      ][index]};
    });
  });
}

const producerPaths = {
  activity: ["activityType.typeKey","startTimeGMT","startTimeLocal"],
  detail: ["activityTypeDTO.typeKey","metadataDTO.childIds.[]","metadataDTO.lastUpdateDate","summaryDTO.startTimeGMT","summaryDTO.startTimeLocal"],
  catalog: ["displayName","name"],
  health: ["averageHeartRate","calendarDate","lastSyncTimestampGMT"],
  heart: ["calendarDate.localDate","heartRateValues.[].[0]","heartRateValues.[].[1]","heartRateValueDescriptors.[].key","heartRateValueDescriptors.[].index"],
  hrv: ["hrvSummary.calendarDate","hrvReadings.[].readingTimeGMT","hrvReadings.[].hrvValue"],
  sleep: ["sleepScores.overall.value","dailyNapDTOS.[].napTimeSec","dailyNapDTOS.[].napStartTimestampGMT"],
  sleep_context: ["napDetails","napDetails.[].napTimeSec"],
  fitness: ["calendarDate"],
};
const unavailable = [
  ["health","stressTimeline","No verified source timeline in the deployed sync contract."],
  ["health","respirationTimeline","No verified source timeline in the deployed sync contract."],
  ["sleep_context","historicalArchiveOnlyCoverage","Requires approved bounded backfill; data may still exist only in the archive."],
  ["fit","activityToChildSessionCrosswalk","No verified join from FIT session ordinal to Garmin child activity ID."],
];
const alias = new Set(["activity.parent","activity.favorite","activity.pr","activity.manualActivity","activity.autoCalcCalories","detail.activityId","fitness.calendarDate"]);

function recordInventory(dataset) {
  const projections = recordFields[dataset];
  const projected = new Set(projections.filter(f=>f.retrieval==="json").map(f=>f.sourcePath));
  const documented = new Map(provider[dataset] ?? []);
  const paths = new Set([...documented.keys(),...(producerPaths[dataset] ?? []),...projected]);
  return [
    ...[...paths].flatMap(path=>{
      if (projected.has(path)) return [{path,classification:"exposed",reason:"Reviewed typed projection in fields.ts."}];
      if (dataset==="body") return [];
      if (alias.has(dataset+"."+path)) return [{path,classification:"alias",reason:"Alternate provider representation."}];
      if (dataset==="health"&&path==="lastSyncTimestampGMT") return [{path,classification:"internal",reason:"Provider synchronization timestamp."}];
      if (privacy.test(path)) return [{path,classification:"private",reason:"Possible identity, location, route, device or free text."}];
      if (["array","object"].includes(documented.get(path))) return [{path,classification:"internal",reason:"Provider structural container; children are individually classified."}];
      return [{path,classification:"unverified",reason:"Provider field or alias requires a semantic, coverage and privacy review."}];
    }),
    ...unavailable.filter(([key])=>key===dataset).map(([,path,reason])=>({path,classification:"unavailable",reason})),
  ];
}

export function fieldMatrix() {
  const relational=relationalInventory();
  const matrix = {
    ...Object.fromEntries(Object.keys(recordFields).map(dataset=>[dataset,recordInventory(dataset)])),
    body:[...allFields.map(spec=>bodyDecision(spec.key))],
    fit:[...fitInventory(),...recordInventory("fit")],
    races:relational.filter(row=>row.path.startsWith("Race.")),
    relational:relational.filter(row=>!row.path.startsWith("Race.")),
  };
  for (const [dataset, fields] of Object.entries(historical.datasets)) {
    if (!Object.hasOwn(recordFields, dataset)) throw Error("Unknown historical dataset");
    const present = new Set(matrix[dataset].map(row => row.path));
    for (const [path, observedTypes, classification] of fields) {
      if (!["private", "unverified"].includes(classification)) throw Error("Historical evidence cannot authorize publication");
      if (!present.has(path)) matrix[dataset].push({path, classification, observedTypes,
        reason: "Historical stored shape. Current coverage and publication require separate review."});
    }
  }
  for (const [dataset, decisions] of Object.entries(production.datasets)) {
    if (!Object.hasOwn(matrix, dataset)) throw Error("Unknown production dataset");
    const present = new Set(matrix[dataset].map(row => row.path));
    for (const row of decisions) {
      if (!["internal","private","unverified"].includes(row.classification) || present.has(row.path))
        throw Error("Production path requires explicit review: "+dataset+"."+row.path);
      present.add(row.path);
      matrix[dataset].push(row);
    }
  }
  return matrix;
}

const tracked = [
  "prisma/schema.prisma","src/features/body/fields.ts","src/features/body/entry-validation.ts",
  "src/features/garmin/adapters.mjs","src/features/garmin/worker.mjs","src/features/garmin/sleep-context.mjs","src/features/garmin/metrics.ts",
  "src/features/integration/v2/scopes.ts","src/features/integration/v2/fields.ts",
  "src/features/integration/v2/series-fields.ts","src/features/integration/v2/reviewed-record-fields.json","docs/v6-integration-api-v2/provider-paths.json",
  "docs/v6-integration-api-v2/historical-paths.json","docs/v6-integration-api-v2/production-paths.json",
  "node_modules/@garmin/fitsdk/src/profile.js","node_modules/@garmin/fitsdk/src/decoder.js",
];
export function snapshot() {
  const sha = value=>createHash("sha256").update(value).digest("hex");
  verifyReviewedRecordFields();
  const matrix = fieldMatrix();
  const data = Object.fromEntries(Object.entries(matrix).map(([dataset,rows])=>{
    const paths = new Set(rows.map(row=>row.path));
    if (paths.size!==rows.length) throw Error("Duplicate source path in "+dataset);
    const counts = Object.fromEntries(classifications.map(type=>[type,0]));
    for(const row of rows) {
      if(!Object.hasOwn(counts,row.classification)) throw Error("Unclassified field");
      counts[row.classification]++;
    }
    const records=recordFields[dataset] ?? [];
    const series=seriesFields[dataset] ?? {};
    return [dataset,{total:rows.length,...counts,record_projections:records.length,
      series_projections:Object.values(series).reduce((sum,fields)=>sum+fields.length,0),
      sha256:sha(JSON.stringify({rows,records,series}))}];
  }));
  return {version:1,datasets:data,source_fingerprints:Object.fromEntries(tracked.map(path=>[path,sha(read(path).replaceAll("\r\n","\n"))]))};
}

export function verifyCoverage() {
  const actual = snapshot();
  const baseline = JSON.parse(read(manifestPath));
  const changed = Object.keys(actual.source_fingerprints)
    .filter(path=>actual.source_fingerprints[path]!==baseline.source_fingerprints[path]);
  if(changed.length) throw Error("V2 source drift requires registry review: "+changed.join(", "));
  if(JSON.stringify(actual)!==JSON.stringify(baseline)) throw Error("V2 coverage decisions differ from reviewed baseline");
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  if(process.argv[2]==="--matrix") process.stdout.write(JSON.stringify(fieldMatrix(),null,2)+"\n");
  else if(process.argv[2]==="--snapshot") process.stdout.write(JSON.stringify(snapshot(),null,2)+"\n");
  else if(process.argv[2]==="--accept-reviewed") writeFileSync(new URL(manifestPath,root),JSON.stringify(snapshot(),null,2)+"\n");
  else { verifyCoverage(); console.log("V2 field registry and source coverage verified"); }
}
