import assert from "node:assert/strict";
import { randomUUID, randomBytes } from "node:crypto";
import { PrismaClient } from "@prisma/client";
import { argon2id, hash } from "argon2";

const origin = "http://localhost:3000";
assert.equal(new URL(process.env.DATABASE_URL ?? "").pathname, "/athlete_os_test");
const db = new PrismaClient();
const jar = new Map();
async function request(path, options = {}) {
  const headers = new Headers(options.headers);
  if (jar.size) headers.set("cookie", [...jar].map(([k,v]) => k+"="+v).join("; "));
  const response = await fetch(origin + path, { ...options, headers, redirect: "manual" });
  for (const cookie of response.headers.getSetCookie()) {
    const first = cookie.split(";")[0];
    const equal = first.indexOf("=");
    const k = first.slice(0,equal);
    if (/max-age=0(?:;|$)/i.test(cookie) || !first.slice(equal+1)) jar.delete(k);
    else jar.set(k,first.slice(equal+1));
  }
  return response;
}
const post = (path, body) => request(path, {method:"POST",headers:{"content-type":"application/x-www-form-urlencoded"},body:new URLSearchParams(body)});
const csrf = async () => (await (await request("/api/auth/csrf")).json()).csrfToken;
const login = async (email,password) => post("/api/auth/callback/credentials",{csrfToken:await csrf(),email,password,callbackUrl:origin+"/dashboard"});
const isRedirect = (response,path) => {
  assert.ok([302,303,307,308].includes(response.status), "expected redirect, status "+response.status);
  assert.equal(new URL(response.headers.get("location"),origin).pathname,path);
};
try {
  const password=randomBytes(24).toString("hex");
  const passwordHash=await hash(password,{type:argon2id,memoryCost:19456,timeCost:2,parallelism:1});
  const athlete=await db.user.create({data:{email:"athlete-http-"+randomUUID()+"@example.invalid",displayName:"Synthetic athlete",role:"ATHLETE",passwordHash,athleteProfile:{create:{}}},include:{athleteProfile:true}});
  const coach=await db.user.create({data:{email:"coach-http-"+randomUUID()+"@example.invalid",displayName:"Synthetic coach",role:"COACH",passwordHash,mustChangePassword:false}});
  const assignment=await db.coachAssignment.create({data:{athleteId:athlete.athleteProfile.id,coachUserId:coach.id}});
  isRedirect(await request("/dashboard"),"/login");
  await login(athlete.email,"wrong");
  isRedirect(await request("/dashboard"),"/login");
  await login(athlete.email,password);
  isRedirect(await request("/dashboard"),"/change-password");
  assert.equal((await request("/change-password")).status,200);
  await db.user.update({where:{id:athlete.id},data:{mustChangePassword:false,sessionVersion:{increment:1}}});
  isRedirect(await request("/dashboard"),"/login");
  await login(athlete.email,password);
  assert.equal((await request("/dashboard")).status,200);
  await post("/api/auth/signout",{csrfToken:await csrf(),callbackUrl:origin+"/login"});
  isRedirect(await request("/dashboard"),"/login");
  jar.clear();
  await login(coach.email,password);
  assert.equal((await request("/races")).status,200);
  await db.coachAssignment.update({where:{id:assignment.id},data:{revokedAt:new Date()}});
  isRedirect(await request("/races"),"/settings");
  assert.equal((await request("/settings")).status,200);
  console.log("HTTP authentication smoke checks passed.");
} finally { await db.$disconnect(); }
