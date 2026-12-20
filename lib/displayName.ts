import type { Wish } from "@/types";

export const ANONYMOUS_NAMES = [
  "匿名小星星",
  "路过的小麋鹿",
  "圣诞小雪人",
  "暖心陌生人",
  "冬日来信者",
] as const;

export function anonymousNameForId(id: number): string {
  const index = Math.abs(Math.trunc(id)) % ANONYMOUS_NAMES.length;
  return ANONYMOUS_NAMES[index] ?? ANONYMOUS_NAMES[0];
}

export function displayName(wish: Pick<Wish, "id" | "nickname">): string {
  return wish.nickname.trim() || anonymousNameForId(wish.id);
}
