import fs from "node:fs";
import path from "node:path";
import { neon } from "@neondatabase/serverless";

const envPath = path.join(process.cwd(), ".env.local");
const env = fs.readFileSync(envPath, "utf8");
const match = env.match(/^DATABASE_URL=(.*)$/m);

if (!match) {
  console.error("DATABASE_URL was not found in .env.local");
  process.exit(1);
}

const databaseUrl = match[1].trim().replace(/^["']|["']$/g, "");
const sql = neon(databaseUrl);

await sql`ALTER TABLE wishes ALTER COLUMN message DROP NOT NULL`;
await sql`ALTER TABLE wishes ALTER COLUMN message SET DEFAULT ''`;
await sql`ALTER TABLE wishes ALTER COLUMN nickname DROP NOT NULL`;
await sql`ALTER TABLE wishes ALTER COLUMN nickname SET DEFAULT ''`;

console.log("Schema updated: nickname and message are now optional.");
