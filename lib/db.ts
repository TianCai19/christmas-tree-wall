import { neon, type NeonQueryFunction } from "@neondatabase/serverless";
import type { Wish } from "@/types";
import { isOrnamentId, type OrnamentId } from "@/lib/ornaments";

interface WishRow {
  id: number;
  nickname: string | null;
  message: string | null;
  ornament: string;
  photo_url: string | null;
  created_at: string | Date;
}

let sqlClient: NeonQueryFunction<false, false> | null = null;
let schemaPromise: Promise<void> | null = null;

function getSql(): NeonQueryFunction<false, false> {
  const databaseUrl = process.env.DATABASE_URL || process.env.POSTGRES_URL;
  if (!databaseUrl) {
    throw new Error("Database is not configured");
  }
  if (!sqlClient) {
    sqlClient = neon(databaseUrl);
  }
  return sqlClient;
}

async function initSchema(): Promise<void> {
  const sql = getSql();

  await sql`
    CREATE TABLE IF NOT EXISTS wishes (
      id SERIAL PRIMARY KEY,
      nickname VARCHAR(50) NOT NULL DEFAULT '',
      message TEXT NOT NULL DEFAULT '',
      ornament VARCHAR(32) NOT NULL DEFAULT 'red-bauble',
      photo_url TEXT,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;

  // Keep older installs compatible with optional nickname and message fields.
  await sql`
    ALTER TABLE wishes
    ALTER COLUMN nickname DROP NOT NULL,
    ALTER COLUMN nickname SET DEFAULT ''
  `;
  await sql`
    ALTER TABLE wishes
    ALTER COLUMN message DROP NOT NULL,
    ALTER COLUMN message SET DEFAULT ''
  `;

  // Seed the tree on the very first visit so it is never empty.
  await sql`
    INSERT INTO wishes (nickname, message, ornament, photo_url, created_at)
    SELECT
      seed.nickname,
      seed.message,
      seed.ornament,
      seed.photo_url,
      seed.created_at
    FROM (
      VALUES
        (
          '圣诞老人',
          '愿你的圣诞夜有热可可、暖灯光，还有一整年都说不完的好运。Ho ho ho！',
          'red-bauble',
          NULL::text,
          NOW() - INTERVAL '3 minutes'
        ),
        (
          '冬日小鹿',
          '踏着雪来啦～愿你被温柔包围，每个愿望都悄悄发芽。',
          'aurora',
          NULL::text,
          NOW() - INTERVAL '9 minutes'
        ),
        (
          '星光邮差',
          '把星星贴在树梢，把祝福寄到你心上：圣诞快乐，平安喜乐。',
          'gold-star',
          NULL::text,
          NOW() - INTERVAL '18 minutes'
        )
    ) AS seed(nickname, message, ornament, photo_url, created_at)
    WHERE NOT EXISTS (SELECT 1 FROM wishes)
  `;
}

function ensureSchema(): Promise<void> {
  if (!schemaPromise) {
    schemaPromise = initSchema().catch((error) => {
      schemaPromise = null;
      throw error;
    });
  }
  return schemaPromise;
}

function toWish(row: WishRow): Wish {
  return {
    id: Number(row.id),
    nickname: row.nickname ?? "",
    message: row.message ?? "",
    ornament: isOrnamentId(row.ornament) ? row.ornament : "red-bauble",
    photoUrl: row.photo_url || null,
    createdAt: new Date(row.created_at).toISOString(),
  };
}

export async function listWishes(): Promise<Wish[]> {
  await ensureSchema();
  const sql = getSql();
  const rows = (await sql`
    SELECT id, nickname, message, ornament, photo_url, created_at
    FROM wishes
    ORDER BY created_at DESC, id DESC
    LIMIT 200
  `) as WishRow[];
  return rows.map(toWish);
}

export async function createWish(input: {
  nickname: string;
  message: string;
  ornament: OrnamentId;
  photoUrl: string | null;
}): Promise<Wish> {
  await ensureSchema();
  const sql = getSql();
  const rows = (await sql`
    INSERT INTO wishes (nickname, message, ornament, photo_url)
    VALUES (${input.nickname ?? ""}, ${input.message ?? ""}, ${input.ornament}, ${input.photoUrl})
    RETURNING id, nickname, message, ornament, photo_url, created_at
  `) as WishRow[];
  if (!rows[0]) {
    throw new Error("Wish was not created");
  }
  return toWish(rows[0]);
}
