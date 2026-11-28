import test from "node:test";
import assert from "node:assert/strict";
import { randomUUID, randomBytes } from "node:crypto";
import { PrismaClient } from "@prisma/client";
import { argon2id, hash, verify } from "argon2";

test("PostgreSQL migration, password hashing and uniqueness constraints", async () => {
  const db = new PrismaClient();
  // Refuse to run on an actual staging or production database.
  const url = new URL(process.env.DATABASE_URL ?? "");
  assert.equal(url.pathname, "/athlete_os_test");
  try {
    const nonce = randomUUID();
    const password = randomBytes(24).toString("hex");
    const passwordHash = await hash(password, { type: argon2id, memoryCost: 19456, timeCost: 2, parallelism: 1 });
    assert.match(passwordHash, /^\$argon2id\$/);
    assert.equal(await verify(passwordHash, password), true);
    assert.equal(await verify(passwordHash, "wrong"), false);
    const athlete = await db.user.create({data: { email: "test-" + nonce + "@example.invalid", displayName: "Test athlete", passwordHash, role: "ATHLETE", athleteProfile: {create:{}} }, include: {athleteProfile:true}});
    const coach = await db.user.create({data: { email: "coach-" + nonce + "@example.invalid", displayName: "Test coach", passwordHash, role: "COACH" }});
    const profile = athlete.athleteProfile.id;
    assert.equal(athlete.mustChangePassword,true);
    await db.coachAssignment.create({data:{athleteId:profile,coachUserId:coach.id}});
    await assert.rejects(db.coachAssignment.create({data:{athleteId:profile,coachUserId:coach.id}}));
    const training={athleteId:profile,trainingDate:new Date("2030-01-01T00:00:00Z"),slot:"AM",sport:"RUNNING",title:"Synthetic test",createdBy:athlete.id,updatedBy:athlete.id};
    await db.trainingSession.create({data:training});
    await db.trainingSession.create({data:training});
    assert.equal(await db.trainingSession.count({where:{athleteId:profile}}),2);
    await assert.rejects(db.trainingSession.create({data:{...training,targetDurationMin:0}}));
    const race={athleteId:profile,raceDate:new Date("2030-02-01T00:00:00Z"),raceType:"RUNNING",name:"Synthetic race",createdBy:athlete.id,updatedBy:athlete.id,isPrimary:true};
    await db.race.create({data:race});
    await assert.rejects(db.race.create({data:race}));
    await assert.rejects(db.race.create({data:{...race,isPrimary:false,actualFinishSeconds:100}}));
    await db.user.update({where:{id:athlete.id},data:{sessionVersion:{increment:1},mustChangePassword:false}});
    assert.equal((await db.user.findUnique({where:{id:athlete.id}})).sessionVersion,1);
  } finally { await db.$disconnect(); }
});
