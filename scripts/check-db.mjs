import pg from "pg";
if (!process.env.DATABASE_URL) { console.error("DATABASE_URL is required."); process.exit(1); }
const client = new pg.Client({ connectionString: process.env.DATABASE_URL, connectionTimeoutMillis: 5000, query_timeout: 5000 });
try { await client.connect(); await client.query("SELECT 1"); console.log("PostgreSQL connectivity verified."); }
catch { console.error("PostgreSQL connectivity failed; check network and credentials."); process.exitCode = 1; }
finally { await client.end(); }
