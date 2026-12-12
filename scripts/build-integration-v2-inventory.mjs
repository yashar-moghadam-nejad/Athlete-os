import {execFileSync} from "node:child_process";
import {readFileSync} from "node:fs";
import {fileURLToPath} from "node:url";
import {recordFields} from "../src/features/integration/v2/fields.ts";
import {seriesFields} from "../src/features/integration/v2/series-fields.ts";
import {fieldMatrix} from "./integration-v2-coverage.mjs";

const root = new URL("../", import.meta.url);
const schema = readFileSync(new URL("prisma/schema.prisma", root), "utf8");
const revision = execFileSync("git", ["rev-parse", "HEAD"], {cwd: fileURLToPath(root), encoding: "utf8"}).trim();
const matrix = fieldMatrix();
const included = new Map([...matrix.relational, ...matrix.races].map(row => [row.path, row.classification]));
const enums = new Set([...schema.matchAll(/^enum (\w+)/gm)].map(([, name]) => name));
const nativeTypes = {Uuid: "uuid", Date: "date", Timestamptz: "timestamp with time zone", VarChar: "character varying", Char: "character"};
const scalarTypes = {String: "text", Int: "integer", Float: "double precision", Boolean: "boolean", Bytes: "bytea", Json: "jsonb"};
const relations = {};

for (const [, model, definition] of schema.matchAll(/^model (\w+) \{([\s\S]*?)^\}/gm)) {
  const table = definition.match(/@@map\("(\w+)"\)/)?.[1];
  if (!table || Object.hasOwn(relations, table)) throw Error("Review Prisma table mapping");
  const fields = [...definition.matchAll(/^[ \t]*(\w+)[ \t]+(\w+)(\?)?[ \t]*(.*)$/gm)]
    .filter(([, , type]) => Object.hasOwn(scalarTypes, type) || type === "DateTime" || enums.has(type));
  if (!fields.some(([, field]) => included.has(model + "." + field))) {
    relations[table] = null;
    continue;
  }
  relations[table] = Object.fromEntries(fields.map(([, field, prismaType, nullable, directives]) => {
    const name = directives.match(/@map\("(\w+)"\)/)?.[1] ?? field;
    const nativeType = directives.match(/@db\.(\w+)(?:\((\d+)\))?/);
    const type = nativeType ? nativeTypes[nativeType[1]] : scalarTypes[prismaType] ?? prismaType;
    const typmod = nativeType?.[2] ? '(' + nativeType[2] + ')' : '';
    const formatted = enums.has(type) ? 'public."' + type + '"' : type === "timestamp with time zone"
      ? "timestamp" + typmod + " with time zone" : type + typmod;
    const classification = included.get(model + "." + field);
    if (!type || !classification) throw Error("Review Prisma field mapping");
    return [name, {field: model + "." + field, type: formatted, nullable: Boolean(nullable), classification}];
  }));
}

relations._prisma_migrations = null;
const paths = Object.fromEntries(Object.entries(matrix).filter(([dataset]) => !["races", "relational"].includes(dataset))
  .map(([dataset, entries]) => [dataset, Object.fromEntries(entries.filter(row => row.classification !== "unavailable")
    .map(row => [row.path, row.classification]))]));
const jsonKinds = {number: "number", integer: "number", code: "string", date: "string",
  boolean: "boolean", reference: "string", number_array: "array"};
const projections = Object.fromEntries(Object.entries(recordFields).map(([dataset, fields]) => [
  dataset, Object.fromEntries(fields.filter(field => field.retrieval === "json")
    .map(field => [field.sourcePath, jsonKinds[field.type]])),
]));
for (const [dataset, series] of Object.entries(seriesFields)) {
  for (const [name, fields] of Object.entries(series)) {
    const prefix = dataset === "fit" ? name : dataset === "detail" ? "splitSummaries" : "napDetails";
    for (const field of fields.filter(field => field.retrieval === "fit_attribute")) {
      projections[dataset][prefix + ".[]." + field.sourcePath] = jsonKinds[field.type];
    }
  }
}
const runner = readFileSync(new URL("./integration-v2-production-inventory.mjs", import.meta.url), "utf8");
process.stdout.write("const inventoryDefinition = " + JSON.stringify({revision, relations, paths, projections}) + ";\n" + runner);
