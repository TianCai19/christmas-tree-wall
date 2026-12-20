"use client";

import {
  BellRing,
  Heart,
  Snowflake,
  Sparkle,
  Sparkles,
  Star,
  type LucideIcon,
} from "lucide-react";
import { ORNAMENT_MAP, type OrnamentId } from "@/lib/ornaments";

const ICONS: Record<OrnamentId, LucideIcon> = {
  "red-bauble": Sparkle,
  "gold-star": Star,
  aurora: Sparkles,
  bell: BellRing,
  gingerbread: Heart,
  snowflake: Snowflake,
};

interface OrnamentIconProps {
  ornament: OrnamentId;
  className?: string;
  iconClassName?: string;
}

export default function OrnamentIcon({
  ornament,
  className = "h-10 w-10",
  iconClassName = "h-4 w-4",
}: OrnamentIconProps) {
  const style = ORNAMENT_MAP[ornament] ?? ORNAMENT_MAP["red-bauble"];
  const Icon = ICONS[style.id] ?? Sparkle;

  return (
    <span
      aria-hidden="true"
      className={`relative inline-flex shrink-0 items-center justify-center rounded-full ${className}`}
      style={{
        background: `radial-gradient(circle at 32% 26%, #ffffff 0%, ${style.colorA} 24%, ${style.colorB} 82%)`,
        boxShadow: `inset 0 -5px 12px rgba(0, 0, 0, 0.4), inset 0 3px 7px rgba(255, 255, 255, 0.35), 0 0 18px ${style.glow}`,
        color: style.ink,
      }}
    >
      <Icon
        className={iconClassName}
        strokeWidth={2.4}
        fill={style.id === "gold-star" ? "currentColor" : "none"}
      />
      <span className="pointer-events-none absolute left-[17%] top-[11%] h-[16%] w-[27%] -rotate-[24deg] rounded-full bg-white/60 blur-[1.5px]" />
    </span>
  );
}
