export const ORNAMENT_IDS = [
  "red-bauble",
  "gold-star",
  "aurora",
  "bell",
  "gingerbread",
  "snowflake",
] as const;

export type OrnamentId = (typeof ORNAMENT_IDS)[number];

export interface OrnamentStyle {
  id: OrnamentId;
  name: string;
  description: string;
  colorA: string;
  colorB: string;
  glow: string;
  ink: string;
}

export const ORNAMENTS: OrnamentStyle[] = [
  {
    id: "red-bauble",
    name: "经典红球",
    description: "莓果红 · 金色挂环",
    colorA: "#ff7a8a",
    colorB: "#9f1239",
    glow: "rgba(244, 63, 94, 0.55)",
    ink: "#fff7f7",
  },
  {
    id: "gold-star",
    name: "鎏金星芒",
    description: "香槟金 · 星光闪耀",
    colorA: "#ffe9a8",
    colorB: "#c47a12",
    glow: "rgba(232, 180, 90, 0.6)",
    ink: "#6b3f05",
  },
  {
    id: "aurora",
    name: "极光蓝球",
    description: "极光蓝 · 微光流转",
    colorA: "#7dd3fc",
    colorB: "#312e81",
    glow: "rgba(56, 189, 248, 0.55)",
    ink: "#effbff",
  },
  {
    id: "bell",
    name: "圣诞铃铛",
    description: "黄铜金 · 清脆一声",
    colorA: "#fde68a",
    colorB: "#b45309",
    glow: "rgba(245, 158, 11, 0.55)",
    ink: "#5b2e05",
  },
  {
    id: "gingerbread",
    name: "姜饼暖心",
    description: "焦糖棕 · 糖霜暖心",
    colorA: "#d9a066",
    colorB: "#7c3f1d",
    glow: "rgba(217, 160, 102, 0.55)",
    ink: "#fff7ed",
  },
  {
    id: "snowflake",
    name: "雪花水晶",
    description: "冰晶蓝 · 雪落成花",
    colorA: "#e0f2fe",
    colorB: "#0e7490",
    glow: "rgba(165, 243, 252, 0.6)",
    ink: "#f0fdff",
  },
];

export const ORNAMENT_MAP = Object.fromEntries(
  ORNAMENTS.map((ornament) => [ornament.id, ornament]),
) as Record<OrnamentId, OrnamentStyle>;

export function isOrnamentId(value: unknown): value is OrnamentId {
  return (
    typeof value === "string" &&
    (ORNAMENT_IDS as readonly string[]).includes(value)
  );
}
