"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { LoaderCircle } from "lucide-react";
import AddWishModal from "@/components/AddWishModal";
import CelebrationOverlay from "@/components/CelebrationOverlay";
import Dock, { type View } from "@/components/Dock";
import Header from "@/components/Header";
import Toast from "@/components/Toast";
import TreeCanvas from "@/components/TreeCanvas";
import WallGallery from "@/components/WallGallery";
import WishDetailModal from "@/components/WishDetailModal";
import { displayName } from "@/lib/displayName";
import { MusicBox } from "@/lib/music";
import type { Wish } from "@/types";

export default function Home() {
  const [wishes, setWishes] = useState<Wish[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [view, setView] = useState<View>("tree");
  const [selected, setSelected] = useState<Wish | null>(null);
  const [addOpen, setAddOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [musicOn, setMusicOn] = useState(false);
  const [burstKey, setBurstKey] = useState(0);
  const [focusWishId, setFocusWishId] = useState<number | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const musicRef = useRef<MusicBox | null>(null);

  const loadWishes = useCallback(async (silent = false) => {
    if (!silent) {
      setRefreshing(true);
    }

    try {
      const response = await fetch("/api/wishes", { cache: "no-store" });
      const data = (await response.json().catch(() => null)) as {
        wishes?: Wish[];
        error?: string;
      } | null;

      if (!response.ok || !data?.wishes) {
        throw new Error(data?.error || "祝福加载失败，请稍后再试");
      }

      setWishes(data.wishes);
      setLoadError(null);
    } catch (error) {
      setLoadError(
        error instanceof Error ? error.message : "祝福加载失败，请稍后再试",
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void loadWishes();
  }, [loadWishes]);

  useEffect(() => {
    const interval = window.setInterval(() => {
      void loadWishes(true);
    }, 45000);

    return () => window.clearInterval(interval);
  }, [loadWishes]);

  useEffect(() => {
    if (!toast) return;

    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
    }, 3200);

    return () => {
      if (toastTimerRef.current) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, [toast]);

  useEffect(() => {
    return () => {
      musicRef.current?.stop();
    };
  }, []);

  useEffect(() => {
    if (!focusWishId) return;
    const timer = window.setTimeout(() => setFocusWishId(null), 5200);
    return () => window.clearTimeout(timer);
  }, [focusWishId]);

  const showToast = useCallback((message: string) => {
    setToast(message);
  }, []);

  const toggleMusic = useCallback(async () => {
    try {
      if (!musicRef.current) {
        musicRef.current = new MusicBox();
      }
      if (musicOn) {
        musicRef.current.stop();
        setMusicOn(false);
      } else {
        await musicRef.current.start();
        setMusicOn(true);
      }
    } catch {
      setMusicOn(false);
    }
  }, [musicOn]);

  const handleCreated = useCallback(
    (wish: Wish) => {
      setWishes((previous) => [
        wish,
        ...previous.filter((item) => item.id !== wish.id),
      ].slice(0, 200));
      setAddOpen(false);
      setView("tree");
      setFocusWishId(wish.id);
      setBurstKey((key) => key + 1);
      showToast(`🎄 ${displayName(wish)} 的祝福已挂上枝头`);
    },
    [showToast],
  );

  return (
    <div className="relative flex h-dvh w-full flex-col overflow-hidden bg-midnight-950 text-cream">
      <div aria-hidden className="pointer-events-none fixed inset-0 z-0">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_-10%,rgba(232,180,90,0.16),transparent_55%),radial-gradient(ellipse_at_15%_110%,rgba(16,185,129,0.14),transparent_55%),radial-gradient(ellipse_at_88%_85%,rgba(59,130,246,0.1),transparent_55%)]" />
      </div>

      <Header
        count={wishes.length}
        loading={loading}
        refreshing={refreshing}
        musicOn={musicOn}
        onRefresh={() => void loadWishes()}
        onToggleMusic={() => void toggleMusic()}
      />

      {loadError && (
        <div className="relative z-20 mx-3 mb-2 flex items-center justify-between gap-3 rounded-xl border border-rose-300/20 bg-rose-500/10 px-3 py-2 text-[11px] text-rose-100 backdrop-blur-md">
          <span className="truncate">{loadError}</span>
          <button
            type="button"
            onClick={() => void loadWishes()}
            className="shrink-0 underline underline-offset-2"
          >
            重试
          </button>
        </div>
      )}

      <main className="relative z-10 min-h-0 flex-1">
        <div key={view} className="h-full animate-view-in">
          {view === "tree" ? (
            <TreeCanvas
              wishes={wishes}
              focusWishId={focusWishId}
              onSelect={(wish) => setSelected(wish)}
            />
          ) : (
            <WallGallery
              wishes={wishes}
              loading={loading}
              onSelect={(wish) => setSelected(wish)}
            />
          )}
        </div>

        {view === "tree" && loading && (
          <div className="pointer-events-none absolute inset-x-0 top-2 z-20 flex justify-center">
            <div className="flex items-center gap-2 rounded-full border border-white/10 bg-[#0a152c]/70 px-3 py-1.5 text-[10px] text-white/55 backdrop-blur-md">
              <LoaderCircle className="h-3 w-3 animate-spin" />
              正在点亮圣诞树…
            </div>
          </div>
        )}
      </main>

      <Dock
        view={view}
        onViewChange={setView}
        onAdd={() => setAddOpen(true)}
      />

      {selected && (
        <WishDetailModal
          wish={selected}
          onClose={() => setSelected(null)}
        />
      )}

      {addOpen && (
        <AddWishModal
          onClose={() => setAddOpen(false)}
          onCreated={handleCreated}
        />
      )}

      {toast && <Toast message={toast} />}
      <CelebrationOverlay burstKey={burstKey} />
    </div>
  );
}
