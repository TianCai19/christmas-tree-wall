import { NextResponse } from "next/server";
import { createWish, listWishes } from "@/lib/db";
import { isOrnamentId } from "@/lib/ornaments";

export const dynamic = "force-dynamic";

function json(data: unknown, status = 200) {
  return NextResponse.json(data, {
    status,
    headers: { "Cache-Control": "no-store" },
  });
}

export async function GET() {
  try {
    const wishes = await listWishes();
    return json({ wishes });
  } catch (error) {
    console.error("GET /api/wishes failed", error);
    return json({ error: "祝福暂时加载失败，请稍后再试" }, 500);
  }
}

export async function POST(request: Request) {
  try {
    let body: unknown;

    try {
      body = await request.json();
    } catch {
      return json({ error: "请求格式不正确" }, 400);
    }

    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return json({ error: "请求格式不正确" }, 400);
    }

    const data = body as Record<string, unknown>;
    const nickname =
      typeof data.nickname === "string" ? data.nickname.trim() : "";
    const message =
      typeof data.message === "string" ? data.message.trim() : "";
    const ornament = data.ornament;
    const rawPhotoUrl = data.photoUrl ?? data.photo_url;

    if (!nickname) {
      return json({ error: "请填写你的昵称" }, 400);
    }
    if (nickname.length > 30) {
      return json({ error: "昵称最多 30 个字符" }, 400);
    }
    if (!message) {
      return json({ error: "写下一句圣诞祝福吧" }, 400);
    }
    if (message.length > 280) {
      return json({ error: "祝福最多 280 个字符" }, 400);
    }
    if (!isOrnamentId(ornament)) {
      return json({ error: "请选择一颗挂饰" }, 400);
    }

    let photoUrl: string | null = null;
    if (typeof rawPhotoUrl === "string" && rawPhotoUrl.trim()) {
      const value = rawPhotoUrl.trim();
      if (value.length > 2048) {
        return json({ error: "照片地址无效" }, 400);
      }
      try {
        const url = new URL(value);
        if (url.protocol !== "https:") {
          throw new Error("Only https is allowed");
        }
        photoUrl = value;
      } catch {
        return json({ error: "照片地址无效" }, 400);
      }
    }

    const wish = await createWish({
      nickname,
      message,
      ornament,
      photoUrl,
    });

    return json({ wish }, 201);
  } catch (error) {
    console.error("POST /api/wishes failed", error);
    return json({ error: "祝福暂时没能挂上，请稍后再试" }, 500);
  }
}
