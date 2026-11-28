import { PrismaClient } from "@prisma/client";
import { argon2id,hash } from "argon2";
import { z } from "zod";
import { readFileSync } from "node:fs";
const db=new PrismaClient();
try {
  const input=z.object({email:z.string().trim().toLowerCase().email().max(254),password:z.string().min(16).max(128)}).strict().parse(JSON.parse(readFileSync(0,"utf8")));
  const passwordHash=await hash(input.password,{type:argon2id,memoryCost:19456,timeCost:2,parallelism:1});
  const result=await db.user.updateMany({where:{email:input.email,isActive:true},data:{passwordHash,mustChangePassword:true,sessionVersion:{increment:1}}});
  if(result.count!==1)throw Error();
  console.log("Password reset; prior sessions invalidated.");
} catch { console.error("Password reset failed. Verify the input and account status."); process.exitCode=1; }
finally {await db.$disconnect();}
