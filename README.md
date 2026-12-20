# 圣诞祝福树 · Christmas Blessing Tree

A mobile-first, public Christmas blessing & photo wall. Visitors hang blessings
and optional photos on a glowing, interactive 3D particle tree, then browse
everything in a polaroid gallery.

## Features

- **Interactive 3D tree** — Canvas 2D with real perspective projection, emerald
  and gold spiral particles, twinkling star topper, falling snow, warm bokeh,
  and a gently rotating tree. Drag or swipe to rotate; tap ornaments and pinned
  polaroid cards to open a blessing.
- **Blessing wall** — masonry gallery of polaroid cards for easy mobile browsing.
- **Add a blessing** — nickname, message, six ornament styles, and an optional
  photo. Photos are resized/compressed client-side to a maximum of 1600px and
  JPEG quality 0.82 before upload.
- **Live counts & details** — the header shows the current wish count; each
  detail modal shows the photo, ornament, full message, nickname, and a
  timestamp formatted in Asia/Shanghai (UTC+8).
- **Public by design** — no login, no password.

## Tech Stack

- Next.js (App Router) + TypeScript + Tailwind CSS
- `@neondatabase/serverless` for Postgres
- `@vercel/blob` for public photo storage
- `lucide-react` for UI icons
- No 3D model files: the tree is drawn with Canvas 2D

## Getting Started

```bash
npm install
npm run dev
```

Create `.env.local` with:

```bash
DATABASE_URL=...
# or
POSTGRES_URL=...
BLOB_READ_WRITE_TOKEN=...
```

The `wishes` table is created automatically on the first API request. If it is
empty, three festive seed blessings are inserted so the tree is never bare.

## API

| Method | Route          | Description                                        |
| ------ | -------------- | -------------------------------------------------- |
| GET    | `/api/wishes`  | Latest 200 wishes (`Cache-Control: no-store`)      |
| POST   | `/api/wishes`  | Validate and insert a blessing, returns `201`      |
| POST   | `/api/upload`  | Multipart `file` upload (jpeg/png/webp/gif, ≤ 4MB) |

All errors return JSON and never expose stack traces or secrets.

## Deployment

The project is linked to Vercel. Set `DATABASE_URL` (or `POSTGRES_URL`) and
`BLOB_READ_WRITE_TOKEN` in the Vercel project, then:

```bash
vercel --prod
```

`next.config.ts` sets `images.unoptimized: true` so Vercel Blob photos render
directly without the image optimizer.
