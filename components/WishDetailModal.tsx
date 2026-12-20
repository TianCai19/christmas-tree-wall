"use client";

import { Clock, Sparkles, X } from "lucide-react";
import FadeImage from "@/components/FadeImage";
import Modal, { useModalClose } from "@/components/Modal";
import OrnamentIcon from "@/components/OrnamentIcon";
import { displayName } from "@/lib/displayName";
import { formatShanghaiDate } from "@/lib/format";
import { ORNAMENT_MAP } from "@/lib/ornaments";
import type { Wish } from "@/types";

interface WishDetailModalProps {
  wish: Wish;
  onClose: () => void;
}

export default function WishDetailModal({
  wish,
  onClose,
}: WishDetailModalProps) {
  const style = ORNAMENT_MAP[wish.ornament];
  const name = displayName(wish);
  const message = wish.message.trim();
  const requestClose = useModalClose();

  return (
    <Modal onClose={onClose} labelledBy="wish-detail-title" className="max-w-md">
      <button
        type="button"
        onClick={requestClose}
        aria-label="关闭祝福"
        className="absolute right-3 top-3 z-20 grid h-9 w-9 place-items-center rounded-full border border-white/10 bg-[#081226]/80 text-white/60 backdrop-blur-md transition hover:border-gold-300/30 hover:text-gold-200 active:scale-95"
      >
        <X className="h-4 w-4" />
      </button>

      <div className="relative px-5 pb-[calc(env(safe-area-inset-bottom)+1.5rem)] pt-8 sm:px-7">
        <div
          className="relative mx-auto w-[82%] rotate-[-2deg] bg-[#fbf4e4] p-2 pb-8 shadow-[0_24px_60px_rgba(0,0,0,0.55)]"
          style={{ borderRadius: "3px" }}
        >
          <span className="washi-tape absolute -top-3 left-1/2 h-6 w-16 -translate-x-1/2 rotate-[-4deg] rounded-sm" />
          <span className="star-sticker absolute -right-3 -top-3 h-8 w-8 rotate-12" />
          {wish.photoUrl ? (
            <FadeImage
              src={wish.photoUrl}
              alt={`${name}的祝福照片`}
              draggable={false}
              className="aspect-[4/5] w-full bg-[#e8dfc9] object-cover"
            />
          ) : (
            <div className="relative flex aspect-[4/5] items-center justify-center overflow-hidden bg-[radial-gradient(circle_at_30%_20%,rgba(255,255,255,0.75),transparent_45%),linear-gradient(150deg,#123a3a_0%,#0c2230_55%,#2a1b2e_100%)]">
              <OrnamentIcon
                ornament={wish.ornament}
                className="h-24 w-24 animate-float"
                iconClassName="h-10 w-10"
              />
              <Sparkles className="absolute bottom-4 right-4 h-4 w-4 text-gold-200/70" />
            </div>
          )}
          <p className="absolute inset-x-0 bottom-2 text-center font-display text-xs text-[#6b5a44]">
            {name}
          </p>
        </div>

        <div className="mt-5 flex items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-2.5">
            <OrnamentIcon
              ornament={wish.ornament}
              className="h-10 w-10"
              iconClassName="h-4 w-4"
            />
            <div className="min-w-0">
              <h2
                id="wish-detail-title"
                className="truncate text-base font-semibold text-cream"
              >
                {name}
              </h2>
              <p className="text-[11px] text-gold-200/60">{style.name}</p>
            </div>
          </div>
          <span className="flex shrink-0 items-center gap-1 rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 text-[10px] text-white/45">
            <Clock className="h-3 w-3" />
            {formatShanghaiDate(wish.createdAt)} · UTC+8
          </span>
        </div>

        {message ? (
          <p className="mt-5 whitespace-pre-wrap text-[15px] leading-7 text-cream/90">
            {message}
          </p>
        ) : (
          <p className="mt-5 text-[14px] italic leading-7 text-cream/60">
            {wish.photoUrl
              ? "一张照片，也是一份暖暖的祝福 ✨"
              : "愿这份祝福，在冬夜里一直亮着。"}
          </p>
        )}

        <div className="mt-6 flex items-center gap-2 rounded-2xl border border-gold-300/15 bg-gold-300/[0.06] px-4 py-3">
          <Sparkles className="h-4 w-4 shrink-0 text-gold-300" />
          <p className="text-xs leading-relaxed text-gold-100/70">
            愿这份祝福，在冬夜里一直亮着。
          </p>
        </div>
      </div>
    </Modal>
  );
}
