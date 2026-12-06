import assert from "node:assert/strict";
import { randomUUID, randomBytes } from "node:crypto";
import { PrismaClient } from "@prisma/client";
import { argon2id, hash, verify } from "argon2";

const origin = process.env.TEST_AUTH_ORIGIN ?? "http://localhost:3000";
assert.ok(["http://localhost:3000", "http://localhost:3122"].includes(origin));
assert.equal(new URL(process.env.DATABASE_URL ?? "").pathname,
  origin.endsWith(":3122") ? "/athlete_os_admin_upgrade" : "/athlete_os_test");
const db = new PrismaClient();
const jar = new Map();
async function request(path, options = {}) {
  const headers = new Headers(options.headers);
  if (jar.size) headers.set("cookie", [...jar].map(([k,v]) => k+"="+v).join("; "));
  if (options.method === "POST") headers.set("origin", origin);
  const response = await fetch(origin + path, { ...options, headers, cache: "no-store", redirect: "manual" });
  for (const cookie of response.headers.getSetCookie()) {
    const first = cookie.split(";")[0];
    const equal = first.indexOf("=");
    const k = first.slice(0,equal);
    if (/max-age=0(?:;|$)/i.test(cookie) || !first.slice(equal+1)) jar.delete(k);
    else jar.set(k,first.slice(equal+1));
  }
  // Log only route and HTTP status, never credentials, cookie values, or response bodies.
  const location = response.headers.get("location");
  console.log(options.method ?? "GET", path, response.status, location ? new URL(location, origin).pathname : "");
  return response;
}
const post = (path, body, extraHeaders) => request(path, {method:"POST",headers:{"content-type":"application/x-www-form-urlencoded",...extraHeaders},body:new URLSearchParams(body)});
const csrf = async () => (await (await request("/api/auth/csrf")).json()).csrfToken;
const login = async (email,password,headers) => post("/api/auth/callback/credentials",{csrfToken:await csrf(),email,password,callbackUrl:origin+"/dashboard"},headers);
const isRedirect = (response,path) => {
  assert.ok([302,303,307,308].includes(response.status), "expected redirect, status "+response.status);
  assert.equal(new URL(response.headers.get("location"),origin).pathname,path);
};
const assertSession = async (id,version) => {
  const response = await request("/api/auth/session");
  assert.equal(response.status,200);
  const session = await response.json();
  assert.equal(session?.user?.id === id,true,"session must identify authenticated user");
  assert.equal(session?.user?.sessionVersion,version);
  assert.equal(session?.user?.sessionId,undefined);
  return session.expires;
};
try {
  const password=randomBytes(24).toString("hex");
  const newPassword=randomBytes(24).toString("hex");
  const passwordHash=await hash(password,{type:argon2id,memoryCost:19456,timeCost:2,parallelism:1});
  const athlete=await db.user.create({data:{email:"athlete-http-"+randomUUID()+"@example.invalid",displayName:"Synthetic athlete",role:"ATHLETE",passwordHash,athleteProfile:{create:{}}},include:{athleteProfile:true}});
  const coach=await db.user.create({data:{email:"coach-http-"+randomUUID()+"@example.invalid",displayName:"Synthetic coach",role:"COACH",passwordHash,mustChangePassword:false}});
  const assignment=await db.coachAssignment.create({data:{athleteId:athlete.athleteProfile.id,coachUserId:coach.id}});
  isRedirect(await request("/dashboard"),"/login");
  await login(athlete.email,"wrong");
  isRedirect(await request("/dashboard"),"/login");
  jar.clear();
  isRedirect(await login(athlete.email,password),"/dashboard");
  await assertSession(athlete.id,0);
  isRedirect(await request("/dashboard"),"/change-password");
  const changePage = await request("/change-password");
  assert.equal(changePage.status,200,"temporary-password user must reach change-password page");
  const html = await changePage.text();
  const actionId = html.match(/name="(\$ACTION_ID_[a-f0-9]+)"/)?.[1];
  assert.ok(actionId,"password change server action must be present");
  const oldJar = new Map(jar);
  const form = new FormData();
  form.set(actionId,"");
  form.set("current",password);
  form.set("password",newPassword);
  form.set("confirm",newPassword);
  isRedirect(await request("/change-password",{method:"POST",body:form}),"/login");
  const changed = await db.user.findUniqueOrThrow({where:{id:athlete.id}});
  assert.equal(changed.mustChangePassword,false);
  assert.equal(changed.sessionVersion,1);
  assert.equal(await verify(changed.passwordHash,newPassword),true);
  assert.equal(await verify(changed.passwordHash,password),false);
  jar.clear();
  for(const [key,value] of oldJar) jar.set(key,value);
  isRedirect(await request("/dashboard"),"/login");
  jar.clear();
  await login(athlete.email,password);
  isRedirect(await request("/dashboard"),"/login");
  jar.clear();
  isRedirect(await login(athlete.email,newPassword),"/dashboard");
  const absoluteExpiry = await assertSession(athlete.id,1);
  assert.ok(Date.parse(absoluteExpiry) <= Date.now() + 8 * 60 * 60 * 1000);
  assert.equal(await assertSession(athlete.id,1),absoluteExpiry);
  assert.equal((await request("/dashboard")).status,200);
  const firstSession = await db.authSession.findFirstOrThrow({ where: { userId: athlete.id } });
  const firstBrowser = new Map(jar);
  jar.clear();
  isRedirect(await login(athlete.email,newPassword),"/dashboard");
  const secondBrowser = new Map(jar);
  jar.clear();
  for (const [key, value] of firstBrowser) jar.set(key, value);
  const signout = await post("/api/auth/signout",{csrfToken:await csrf(),callbackUrl:origin+"/login"});
  assert.equal(signout.headers.get("clear-site-data"), '"cache"');
  assert.equal(await db.authSession.findUnique({ where: { id: firstSession.id } }), null);
  for (const [key, value] of firstBrowser) jar.set(key, value);
  assert.equal(await (await request("/api/auth/session")).json(), null);
  isRedirect(await request("/dashboard"),"/login");
  jar.clear();
  for (const [key, value] of secondBrowser) jar.set(key, value);
  await assertSession(athlete.id,1);
  const settings = await (await request("/settings")).text();
  const logoutForm = [...settings.matchAll(/<form[^>]*>.*?<\/form>/gs)].find(([html]) => html.includes("خروج از حساب"))?.[0];
  const logoutId = logoutForm?.match(/name="(\$ACTION_ID_[a-f0-9]+)"/)?.[1];
  assert.ok(logoutId, "logout action must be present");
  const logoutBody = new FormData();
  logoutBody.set(logoutId, "");
  isRedirect(await request("/settings",{method:"POST",body:logoutBody}),"/login");
  assert.equal(await db.authSession.count({ where: { userId: athlete.id } }), 0);
  assert.equal(await db.securityEvent.count({ where: { actorId: athlete.id, action: "sign_out" } }), 2);

  const viewer = await db.user.create({data:{email:"viewer-http-"+randomUUID()+"@example.invalid",displayName:"Synthetic viewer",role:"VIEWER",passwordHash,mustChangePassword:false}});
  const denied = await login("unknown-"+randomUUID()+"@example.invalid","wrong");
  const wrong = await login(athlete.email,"wrong");
  assert.equal(new URL(denied.headers.get("location")).search, new URL(wrong.headers.get("location")).search);
  for (let attempt=0; attempt<12; attempt++) {
    await login(attempt % 2 ? athlete.email : athlete.username,"wrong");
  }
  const limited = await login(athlete.email,newPassword);
  assert.notEqual(new URL(limited.headers.get("location")).pathname,"/dashboard");
  isRedirect(await login(viewer.username,password),"/dashboard");
  await assertSession(viewer.id,0);
  await db.authSession.updateMany({ where: { userId: viewer.id }, data: { expiresAt: new Date(0) } });
  assert.equal((await (await request("/api/auth/session")).json())?.user, undefined);
  isRedirect(await request("/dashboard"),"/login");
  jar.clear();
  isRedirect(await login(coach.email,password),"/dashboard");
  await assertSession(coach.id,0);
  assert.equal((await request("/races")).status,200);
  await db.coachAssignment.update({where:{id:assignment.id},data:{revokedAt:new Date()}});
  assert.equal(await db.coachAssignment.count({where:{coachUserId:coach.id,revokedAt:null}}),0);
  // The existing JWT remains valid for personal settings, but not shared data.
  await assertSession(coach.id,0);
  for (const path of ["/dashboard","/races","/body"]) {
    const denied = await request(path);
    isRedirect(denied,"/settings");
    assert.equal(new URL(denied.headers.get("location"),origin).searchParams.get("access"),"denied");
  }
  assert.equal((await request("/settings")).status,200);
  await db.user.update({ where: { id: coach.id }, data: { isActive: false } });
  await db.user.update({ where: { id: coach.id }, data: { isActive: true } });
  isRedirect(await request("/settings"), "/login");
  if (process.env.TEST_TRUSTED_LOGIN_SOURCE === "true") {
    const source = { "x-real-ip": "192.0.2.10" };
    const account = await db.user.create({data:{email:"source-http-"+randomUUID()+"@example.invalid",displayName:"Synthetic source",role:"VIEWER",passwordHash,mustChangePassword:false}});
    for (let attempt=0; attempt<8; attempt++) await login(account.email,"wrong",source);
    const sameSource = await login(account.username,password,source);
    assert.notEqual(new URL(sameSource.headers.get("location")).pathname,"/dashboard");
    isRedirect(await login(coach.email,password,source),"/dashboard");
    jar.clear();
    isRedirect(await login(account.username,password),"/dashboard");
  }
  console.log("HTTP authentication smoke checks passed.");
} finally { await db.$disconnect(); }
