"use client";

import { RefreshCw, Sparkles, TreePine } from "lucide-react";

interface HeaderProps {
  count: number;
  loading: boolean;
  refreshing: boolean;
  musicOn: boolean;
  onRefresh: () => void;
  onToggleMusic: () => void;
}

export default function Header({
  count,
  loading,
  refreshing,
  musicOn,
  onRefresh,
  onToggleMusic,
}: HeaderProps) {
  return (
    <header className="relative z-30 shrink-0 px-2.5 pb-2 pt-[calc(env(safe-area-inset-top)+0.7rem)] sm:px-6 sm:pb-3 sm:pt-5">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 sm:gap-3">
        <div className="flex min-w-0 items-center gap-2 sm:gap-3">
          <div className="relative grid h-10 w-10 shrink-0 place-items-center rounded-2xl border border-gold-300/25 bg-gradient-to-br from-gold-400/25 to-emerald-500/15 shadow-glow sm:h-12 sm:w-12">
            <TreePine className="h-5 w-5 text-gold-300 sm:h-6 sm:w-6" />
            <span className="absolute -right-1 -top-1 h-2.5 w-2.5 rounded-full bg-gold-300 shadow-[0_0_12px_2px_rgba(242,212,146,0.8)]" />
          </div>
          <div className="min-w-0">
            <h1 className="gold-text truncate font-display text-lg font-semibold tracking-wide sm:text-xl">
              大家的圣诞树
            </h1>
            <p className="text-[9px] tracking-[0.2em] text-gold-200/55 sm:text-[10px] sm:tracking-[0.22em]">
              <span className="sm:hidden">公开圣诞祝福树 ✨</span>
              <span className="hidden sm:inline">
                MERRY CHRISTMAS, EVERYONE ✨
              </span>
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1 sm:gap-2">
          <div className="flex items-center gap-1.5 rounded-full border border-gold-300/20 bg-white/[0.05] px-2 py-1.5 backdrop-blur-md sm:px-3">
            <Sparkles className="h-3 w-3 text-gold-300 sm:h-3.5 sm:w-3.5" />
            <span className="text-[9px] font-medium text-gold-100 sm:text-xs">
              {loading ? (
                "正在点亮…"
              ) : (
                <>
                  已挂满{" "}
                  <span className="font-semibold text-gold-300">{count}</span>{" "}
                  份祝福
                </>
              )}
            </span>
          </div>
          <button
            type="button"
            onClick={onToggleMusic}
            aria-pressed={musicOn}
            aria-label={musicOn ? "关闭音乐盒" : "打开音乐盒"}
            title={musicOn ? "关闭音乐盒" : "打开音乐盒"}
            className={`grid h-8 w-8 place-items-center rounded-full border transition active:scale-95 sm:h-10 sm:w-10 ${
              musicOn
                ? "border-gold-300/45 bg-gold-300/15 text-gold-200 shadow-glow"
                : "border-white/10 bg-white/[0.04] text-white/55 hover:border-gold-300/30 hover:text-gold-200"
            }`}
          >
            <span className="text-sm leading-none sm:text-base">
              {musicOn ? "🎶" : "🎵"}
            </span>
          </button>
          <button
            type="button"
            onClick={onRefresh}
            aria-label="刷新祝福"
            className="grid h-8 w-8 place-items-center rounded-full border border-white/10 bg-white/[0.04] text-white/55 transition hover:border-gold-300/30 hover:text-gold-200 active:scale-95 sm:h-10 sm:w-10"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""} sm:h-4 sm:w-4`}
            />
          </button>
        </div>
      </div>
    </header>
  );
}
