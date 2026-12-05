import {randomBytes,randomUUID} from 'node:crypto';
import {spawn} from 'node:child_process';
import assert from 'node:assert/strict';
import {PrismaClient} from '@prisma/client';
import {hash} from 'argon2';
import pg from 'pg';
const {chromium}=await import(process.env.GARMIN_PLAYWRIGHT_MODULE);
assert.equal(new URL(process.env.DATABASE_URL).pathname,'/athlete_os_test');
const db=new PrismaClient(),client=new pg.Client({connectionString:process.env.DATABASE_URL});await client.connect();
const name='error_check_'+randomBytes(8).toString('hex'),password=randomBytes(24).toString('hex');
const user=await db.user.create({data:{email:randomUUID()+'@example.invalid',displayName:'Error test',role:'ATHLETE',passwordHash:await hash(password),mustChangePassword:false,athleteProfile:{create:{}}},include:{athleteProfile:true}});
await client.query(`CREATE ROLE ${name} LOGIN PASSWORD '${password}'`);
await client.query(`GRANT USAGE ON SCHEMA public TO ${name}`);
await client.query(`GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO ${name}`);
await client.query(`REVOKE SELECT ON garmin_records FROM ${name}`);
const url=new URL(process.env.DATABASE_URL);url.username=name;url.password=password;
const server=spawn(process.execPath,['node_modules/next/dist/bin/next','start','-H','127.0.0.1','-p','3001'],{cwd:process.cwd(),env:{...process.env,DATABASE_URL:url.toString(),AUTH_URL:'http://localhost:3001'},stdio:'ignore'});
let browser;
try{
 for(let i=0;i<60;i++){try{const r=await fetch('http://localhost:3001/api/health');if(r.ok)break;}catch{}await new Promise(r=>setTimeout(r,250));}
 browser=await chromium.launch({executablePath:process.env.GARMIN_CHROMIUM_PATH,args:['--no-sandbox']});
 const page=await browser.newPage();
 const csrf=await page.request.get('http://localhost:3001/api/auth/csrf').then(r=>r.json());
 await page.request.post('http://localhost:3001/api/auth/callback/credentials',{form:{csrfToken:csrf.csrfToken,email:user.email,password,callbackUrl:'http://localhost:3001/health'}});
 await page.goto('http://localhost:3001/health');
 await page.getByRole('heading',{name:'خطا در نمایش صفحه'}).waitFor();
 assert.ok(await page.getByRole('button',{name:'تلاش دوباره'}).isVisible());
 assert.doesNotMatch(await page.locator('body').innerText(),/Prisma|password|permission denied/i);
 await client.query(`GRANT SELECT ON garmin_records TO ${name}`);
 await page.getByRole('button',{name:'تلاش دوباره'}).click();
 // Retry must refetch server components, without a manual reload.
 await page.getByRole('heading',{name:'سلامت و ریکاوری',exact:true}).waitFor();
 console.log('Database read failure renders redacted error state; retry refetch succeeds without reload.');
}finally{
 await browser?.close();server.kill('SIGTERM');
 await db.athleteProfile.delete({where:{id:user.athleteProfile.id}});await db.user.delete({where:{id:user.id}});
 await client.query(`DROP OWNED BY ${name}`);await client.query(`DROP ROLE ${name}`);await client.end();await db.$disconnect();
}
