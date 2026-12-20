import { NextResponse } from "next/server";
import { put } from "@vercel/blob";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const ALLOWED_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
]);
const MAX_FILE_SIZE = 4 * 1024 * 1024;

function json(data: unknown, status = 200) {
  return NextResponse.json(data, {
    status,
    headers: { "Cache-Control": "no-store" },
  });
}

function extensionFor(type: string): string {
  switch (type) {
    case "image/png":
      return "png";
    case "image/webp":
      return "webp";
    case "image/gif":
      return "gif";
    default:
      return "jpg";
  }
}

export async function POST(request: Request) {
  try {
    let formData: FormData;

    try {
      formData = await request.formData();
    } catch {
      return json({ error: "上传内容过大或格式不正确" }, 413);
    }

    const file = formData.get("file");
    if (!(file instanceof File)) {
      return json({ error: "请选择一张照片" }, 400);
    }
    if (file.size <= 0) {
      return json({ error: "照片文件为空" }, 400);
    }
    if (file.size > MAX_FILE_SIZE) {
      return json({ error: "照片不能超过 4MB" }, 413);
    }

    const contentType = file.type.toLowerCase();
    if (!ALLOWED_TYPES.has(contentType)) {
      return json({ error: "仅支持 JPG、PNG、WebP 或 GIF 图片" }, 415);
    }

    const blob = await put(
      `wishes/${Date.now()}-${Math.random().toString(36).slice(2, 10)}.${extensionFor(contentType)}`,
      file,
      {
        access: "public",
        addRandomSuffix: true,
        contentType,
      },
    );

    return json({ url: blob.url });
  } catch (error) {
    console.error("POST /api/upload failed", error);
    return json({ error: "照片上传失败，请稍后再试" }, 500);
  }
}
