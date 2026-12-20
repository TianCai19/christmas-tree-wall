"use client";

import { LayoutGrid, Plus, TreePine, type LucideIcon } from "lucide-react";

export type View = "tree" | "wall";

interface DockProps {
  view: View;
  onViewChange: (view: View) => void;
  onAdd: () => void;
}

function ViewButton({
  active,
  onClick,
  icon: Icon,
  label,
}: {
  active: boolean;
  onClick: () => void;
  icon: LucideIcon;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`flex h-full flex-1 items-center justify-center gap-1.5 rounded-2xl px-1 text-[10px] font-medium transition sm:gap-2 sm:text-[11px] md:text-xs ${
        active
          ? "bg-gradient-to-b from-gold-300 to-gold-400 text-[#3a2405] shadow-glow"
          : "text-white/55 hover:text-gold-100"
      }`}
    >
      <Icon className="h-3.5 w-3.5 sm:h-4 sm:w-4" strokeWidth={2.2} />
      <span className="truncate">{label}</span>
    </button>
  );
}

export default function Dock({ view, onViewChange, onAdd }: DockProps) {
  return (
    <div className="relative z-30 shrink-0 px-3 pb-[calc(env(safe-area-inset-bottom)+0.75rem)] pt-2 sm:px-6 sm:pb-5">
      <div className="mx-auto flex w-full max-w-xl items-center gap-2 rounded-[28px] border border-white/10 bg-[#0a152c]/90 p-2 shadow-[0_-8px_40px_rgba(0,0,0,0.5)] backdrop-blur-2xl sm:gap-3">
        <button
          type="button"
          onClick={onAdd}
          className="group flex h-[52px] flex-[1.05] items-center justify-center gap-1.5 rounded-[20px] bg-gradient-to-b from-gold-300 via-gold-400 to-gold-500 text-[13px] font-semibold text-[#3a2405] shadow-glow transition hover:brightness-105 active:scale-[0.98] sm:gap-2 sm:text-sm"
        >
          <Plus className="h-4 w-4 transition-transform duration-300 group-hover:rotate-90" />
          挂上祝福
        </button>

        <div className="flex h-[52px] flex-[1.45] items-center rounded-[20px] border border-white/10 bg-white/[0.04] p-1">
          <ViewButton
            active={view === "tree"}
            onClick={() => onViewChange("tree")}
            icon={TreePine}
            label="3D 圣诞树"
          />
          <ViewButton
            active={view === "wall"}
            onClick={() => onViewChange("wall")}
            icon={LayoutGrid}
            label="祝福照片墙"
          />
        </div>
      </div>
    </div>
  );
}
