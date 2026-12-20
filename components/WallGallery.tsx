"use client";

import { Sparkles } from "lucide-react";
import OrnamentIcon from "@/components/OrnamentIcon";
import { formatShanghaiShortDate } from "@/lib/format";
import { ORNAMENT_MAP } from "@/lib/ornaments";
import type { Wish } from "@/types";

interface WallGalleryProps {
  wishes: Wish[];
  loading: boolean;
  onSelect: (wish: Wish) => void;
}

function SkeletonCard() {
  return (
    <div className="mb-3 break-inside-avoid rounded-2xl border border-white/10 bg-[#0c1830]/70 p-2.5">
      <div className="aspect-[4/5] animate-pulse rounded-xl bg-white/[0.06]" />
      <div className="mt-3 h-3 w-2/3 animate-pulse rounded-full bg-white/[0.08]" />
      <div className="mt-2 h-2.5 w-full animate-pulse rounded-full bg-white/[0.05]" />
      <div className="mt-1.5 h-2.5 w-4/5 animate-pulse rounded-full bg-white/[0.05]" />
    </div>
  );
}

export default function WallGallery({
  wishes,
  loading,
  onSelect,
}: WallGalleryProps) {
  const showSkeleton = loading && wishes.length === 0;
  const showEmpty = !loading && wishes.length === 0;

  return (
    <div className="h-full overflow-y-auto overscroll-contain px-3 pb-4 pt-2 sm:px-6 sm:pt-3">
      <div className="mx-auto max-w-6xl">
        <div className="mb-4 flex items-end justify-between gap-3 px-1">
          <div>
            <h2 className="font-display text-xl font-semibold text-gold-200 sm:text-2xl">
              祝福照片墙
            </h2>
            <p className="mt-1 text-[11px] tracking-wide text-white/40">
              每一张，都是挂在心上的光
            </p>
          </div>
          <span className="shrink-0 rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 text-[10px] text-gold-100/60">
            {wishes.length} 份祝福
          </span>
        </div>

        {showSkeleton && (
          <div className="columns-2 gap-3 sm:columns-3 md:columns-4">
            {Array.from({ length: 8 }, (_, index) => (
              <SkeletonCard key={index} />
            ))}
          </div>
        )}

        {showEmpty && (
          <div className="flex flex-col items-center justify-center rounded-3xl border border-white/10 bg-white/[0.03] px-6 py-16 text-center">
            <div className="grid h-14 w-14 place-items-center rounded-full border border-gold-300/25 bg-gold-300/10">
              <Sparkles className="h-6 w-6 text-gold-300" />
            </div>
            <p className="mt-4 font-display text-lg text-cream">
              树上还空着一根枝头
            </p>
            <p className="mt-1.5 text-xs text-white/45">
              挂上第一份祝福，让这里亮起来
            </p>
          </div>
        )}

        {wishes.length > 0 && (
          <div className="columns-2 gap-3 sm:columns-3 md:columns-4">
            {wishes.map((wish) => {
              const tilt = ((((wish.id * 37) % 100) / 100) - 0.5) * 3;
              const style = ORNAMENT_MAP[wish.ornament];

              return (
                <button
                  type="button"
                  key={wish.id}
                  onClick={() => onSelect(wish)}
                  style={{ rotate: `${tilt}deg` }}
                  className="group mb-3 block w-full break-inside-avoid rounded-2xl border border-white/15 bg-[#f8f1e0] p-2.5 text-left text-[#2a2118] shadow-card transition duration-300 hover:-translate-y-1 hover:shadow-glow active:scale-[0.99]"
                >
                  <div className="overflow-hidden rounded-xl bg-[#e8dfc9]">
                    {wish.photoUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={wish.photoUrl}
                        alt={`${wish.nickname}的祝福照片`}
                        loading="lazy"
                        decoding="async"
                        draggable={false}
                        className="max-h-80 w-full object-cover transition duration-500 group-hover:scale-[1.03]"
                      />
                    ) : (
                      <div className="relative flex aspect-[4/5] items-center justify-center overflow-hidden bg-[radial-gradient(circle_at_30%_20%,rgba(255,255,255,0.7),transparent_45%),linear-gradient(150deg,#0d2b3e_0%,#0a1a2f_55%,#1a1428_100%)]">
                        <Sparkles className="absolute right-3 top-3 h-4 w-4 text-gold-200/70" />
                        <OrnamentIcon
                          ornament={wish.ornament}
                          className="h-20 w-20"
                          iconClassName="h-8 w-8"
                        />
                        <span className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/35 to-transparent" />
                        <span className="absolute bottom-3 left-0 right-0 text-center text-[10px] tracking-[0.2em] text-white/50">
                          {style.name}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="px-1 pb-1 pt-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate text-sm font-semibold">
                        {wish.nickname}
                      </span>
                      <OrnamentIcon
                        ornament={wish.ornament}
                        className="h-6 w-6"
                        iconClassName="h-3 w-3"
                      />
                    </div>
                    <p className="mt-1.5 line-clamp-4 whitespace-pre-line text-[12.5px] leading-relaxed text-[#5b4d3c]">
                      {wish.message}
                    </p>
                    <p className="mt-2 truncate text-[10px] tracking-wide text-[#8a7a63]">
                      {formatShanghaiShortDate(wish.createdAt)}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
