"use client";

import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type DragEvent,
  type FormEvent,
} from "react";
import { ImagePlus, LoaderCircle, Sparkles, X } from "lucide-react";
import FadeImage from "@/components/FadeImage";
import Modal, { useModalClose } from "@/components/Modal";
import OrnamentIcon from "@/components/OrnamentIcon";
import { compressImage } from "@/lib/image";
import { ORNAMENTS, type OrnamentId } from "@/lib/ornaments";
import type { Wish } from "@/types";

interface AddWishModalProps {
  onClose: () => void;
  onCreated: (wish: Wish) => void;
}

type UploadStage = "idle" | "photo" | "wish";

const QUICK_BLESSINGS = [
  { emoji: "🎄", text: "圣诞快乐" },
  { emoji: "✨", text: "平安喜乐" },
  { emoji: "❄️", text: "冬日好运" },
  { emoji: "🎁", text: "岁岁欢喜" },
  { emoji: "🦌", text: "愿你被温柔以待" },
];

export default function AddWishModal({
  onClose,
  onCreated,
}: AddWishModalProps) {
  const [nickname, setNickname] = useState("");
  const [message, setMessage] = useState("");
  const [ornament, setOrnament] = useState<OrnamentId>("red-bauble");
  const [compressedPhoto, setCompressedPhoto] = useState<Blob | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [photoBusy, setPhotoBusy] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadStage, setUploadStage] = useState<UploadStage>("idle");
  const [dragActive, setDragActive] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const previewUrlRef = useRef<string | null>(null);
  const requestClose = useModalClose();

  const updatePreview = (url: string | null) => {
    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current);
    }
    previewUrlRef.current = url;
    setPreview(url);
  };

  useEffect(() => {
    return () => {
      if (previewUrlRef.current) {
        URL.revokeObjectURL(previewUrlRef.current);
      }
    };
  }, []);

  const handleFile = async (file: File | null) => {
    setError(null);
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("请选择图片文件");
      return;
    }
    if (file.size > 30 * 1024 * 1024) {
      setError("照片太大了，请选择 30MB 以内的图片");
      return;
    }

    setPhotoBusy(true);
    try {
      const compressed = await compressImage(file);
      setCompressedPhoto(compressed);
      updatePreview(URL.createObjectURL(compressed));
    } catch {
      setCompressedPhoto(null);
      updatePreview(null);
      setError("这张照片无法读取，请换一张试试");
    } finally {
      setPhotoBusy(false);
    }
  };

  const handleInputChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0] ?? null;
    event.target.value = "";
    void handleFile(file);
  };

  const handleDragOver = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setDragActive(true);
  };

  const handleDragLeave = () => {
    setDragActive(false);
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setDragActive(false);
    const file = event.dataTransfer.files?.[0] ?? null;
    void handleFile(file);
  };

  const clearPhoto = () => {
    setCompressedPhoto(null);
    updatePreview(null);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (uploading || photoBusy) return;

    const trimmedNickname = nickname.trim();
    const trimmedMessage = message.trim();

    if (trimmedNickname.length > 30) {
      setError("昵称最多 30 个字符");
      return;
    }
    if (trimmedMessage.length > 280) {
      setError("祝福最多 280 个字符");
      return;
    }
    if (!trimmedMessage && !compressedPhoto) {
      setError("写一句祝福，或传一张照片就可以挂上树啦 ✨");
      return;
    }

    setUploading(true);
    setError(null);

    try {
      let photoUrl = "";

      if (compressedPhoto) {
        setUploadStage("photo");
        const formData = new FormData();
        formData.append("file", compressedPhoto, "blessing.jpg");
        const uploadResponse = await fetch("/api/upload", {
          method: "POST",
          body: formData,
        });
        const uploadData = (await uploadResponse.json().catch(() => null)) as {
          url?: string;
          error?: string;
        } | null;

        if (!uploadResponse.ok || !uploadData?.url) {
          throw new Error(uploadData?.error || "照片上传失败，请稍后再试");
        }
        photoUrl = uploadData.url;
      }

      setUploadStage("wish");
      const response = await fetch("/api/wishes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nickname: trimmedNickname,
          message: trimmedMessage,
          ornament,
          photoUrl,
        }),
      });
      const data = (await response.json().catch(() => null)) as {
        wish?: Wish;
        error?: string;
      } | null;

      if (!response.ok || !data?.wish) {
        throw new Error(data?.error || "祝福没能挂上，请稍后再试");
      }

      onCreated(data.wish);
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : "出了点小问题，请稍后再试",
      );
    } finally {
      setUploading(false);
      setUploadStage("idle");
    }
  };

  return (
    <Modal
      onClose={onClose}
      labelledBy="add-wish-title"
      dismissible={!uploading}
      className="sm:max-w-lg"
    >
      <button
        type="button"
        onClick={requestClose}
        disabled={uploading}
        aria-label="关闭"
        className="absolute right-3 top-3 z-20 grid h-9 w-9 place-items-center rounded-full border border-white/10 bg-[#081226]/80 text-white/60 backdrop-blur-md transition hover:border-gold-300/30 hover:text-gold-200 disabled:opacity-40"
      >
        <X className="h-4 w-4" />
      </button>

      <form
        onSubmit={(event) => void handleSubmit(event)}
        className="px-5 pt-7 sm:px-7"
      >
        <div className="pr-8">
          <p className="text-[10px] tracking-[0.28em] text-gold-300/70">
            HANG A BLESSING
          </p>
          <h2
            id="add-wish-title"
            className="mt-1.5 font-display text-2xl font-semibold text-cream"
          >
            挂上你的祝福
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-white/45">
            写下心愿，它会亮在圣诞树的枝头
          </p>
        </div>

        <div className="mt-6 space-y-4">
          <div>
            <label
              htmlFor="nickname"
              className="mb-1.5 flex items-center justify-between text-xs text-gold-100/80"
            >
              <span>昵称（可选）</span>
              <span className="tabular-nums text-[10px] text-white/30">
                {nickname.length}/30
              </span>
            </label>
            <input
              id="nickname"
              name="nickname"
              value={nickname}
              onChange={(event) => setNickname(event.target.value)}
              maxLength={30}
              placeholder="留空也可以，做一颗匿名小星星"
              autoComplete="nickname"
              className="field"
            />
          </div>

          <div>
            <label
              htmlFor="message"
              className="mb-1.5 flex items-center justify-between text-xs text-gold-100/80"
            >
              <span>圣诞祝福（可选）</span>
              <span className="tabular-nums text-[10px] text-white/30">
                {message.length}/280
              </span>
            </label>
            <textarea
              id="message"
              name="message"
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              maxLength={280}
              rows={4}
              placeholder="写下想送给这个冬天的祝福…"
              className="field resize-none leading-relaxed"
            />
            <div className="mt-2 flex flex-wrap gap-1.5">
              {QUICK_BLESSINGS.map((blessing) => (
                <button
                  type="button"
                  key={blessing.text}
                  onClick={() => {
                    setMessage(`${blessing.emoji} ${blessing.text}`);
                    setError(null);
                  }}
                  className="rounded-full border border-gold-300/20 bg-gold-300/[0.06] px-2.5 py-1 text-[11px] text-gold-100/80 transition hover:border-gold-300/45 hover:bg-gold-300/15 hover:text-gold-100 active:scale-95"
                >
                  {blessing.emoji} {blessing.text}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="mb-2 text-xs text-gold-100/80">选择一颗挂饰</p>
            <div className="grid grid-cols-3 gap-2">
              {ORNAMENTS.map((item) => {
                const selected = ornament === item.id;
                return (
                  <button
                    type="button"
                    key={item.id}
                    onClick={() => setOrnament(item.id)}
                    aria-pressed={selected}
                    className={`relative flex flex-col items-center gap-1.5 rounded-2xl border p-2.5 transition active:scale-[0.98] ${
                      selected
                        ? "border-gold-300/60 bg-gold-300/10 shadow-glow"
                        : "border-white/10 bg-white/[0.03] hover:bg-white/[0.06]"
                    }`}
                  >
                    <OrnamentIcon
                      ornament={item.id}
                      className={`h-10 w-10 transition ${selected ? "scale-110" : ""}`}
                      iconClassName="h-4 w-4"
                    />
                    <span className="text-[10px] text-cream/85">
                      {item.name}
                    </span>
                    <span className="sr-only">{item.description}</span>
                    {selected && (
                      <span className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-gold-300 shadow-[0_0_8px_rgba(242,212,146,0.9)]" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <p className="mb-2 text-xs text-gold-100/80">
              添加一张照片 <span className="text-white/30">（可选，照片也可以是一份祝福）</span>
            </p>
            <div
              role="button"
              tabIndex={0}
              onClick={() => fileInputRef.current?.click()}
              onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  fileInputRef.current?.click();
                }
              }}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              className={`relative flex min-h-[112px] cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed px-4 py-4 text-center transition ${
                dragActive
                  ? "border-gold-300/70 bg-gold-300/10"
                  : "border-white/15 bg-white/[0.02]"
              } ${uploading ? "pointer-events-none opacity-60" : ""}`}
            >
              {preview ? (
                <div className="flex w-full items-center gap-3 text-left">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <FadeImage
                    src={preview}
                    alt="照片预览"
                    className="h-20 w-20 shrink-0 rounded-xl object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs text-cream">
                      {photoBusy ? "正在压缩照片…" : "照片已准备好"}
                    </p>
                    <p className="mt-1 text-[10px] text-white/35">
                      已压缩至{" "}
                      {compressedPhoto
                        ? `${(compressedPhoto.size / 1024 / 1024).toFixed(2)} MB`
                        : "…"}
                      · 上传更快
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={(event) => {
                      event.stopPropagation();
                      clearPhoto();
                    }}
                    aria-label="移除照片"
                    className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-white/10 bg-white/[0.05] text-white/55 transition hover:border-rose-300/40 hover:text-rose-200"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              ) : (
                <>
                  <span className="grid h-11 w-11 place-items-center rounded-full border border-gold-300/20 bg-gold-300/10 text-gold-300">
                    {photoBusy ? (
                      <LoaderCircle className="h-5 w-5 animate-spin" />
                    ) : (
                      <ImagePlus className="h-5 w-5" />
                    )}
                  </span>
                  <p className="mt-2 text-xs text-cream/80">
                    {photoBusy ? "正在压缩照片…" : "点击或拖入一张照片"}
                  </p>
                  <p className="mt-0.5 text-[10px] text-white/30">
                    自动压缩到 1600px · 上传更快
                  </p>
                </>
              )}

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleInputChange}
                onClick={(event) => event.stopPropagation()}
                className="hidden"
              />
            </div>
          </div>
        </div>

        <div className="sticky bottom-0 -mx-5 mt-2 border-t border-white/5 bg-[#0c1830]/95 px-5 pb-[calc(env(safe-area-inset-bottom)+1rem)] pt-3 backdrop-blur-xl sm:-mx-7 sm:px-7">
          {error && (
            <div
              role="alert"
              className="mb-2 rounded-xl border border-rose-300/20 bg-rose-500/10 px-3 py-2.5 text-xs leading-relaxed text-rose-100"
            >
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={uploading || photoBusy}
            className="flex h-[52px] w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-b from-gold-300 via-gold-400 to-gold-500 text-sm font-semibold text-[#3a2405] shadow-glow transition hover:brightness-105 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {uploading ? (
              <>
                <LoaderCircle className="h-4 w-4 animate-spin" />
                {uploadStage === "photo" ? "正在上传照片…" : "正在挂上祝福…"}
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" />
                挂上祝福
              </>
            )}
          </button>
        </div>
      </form>
    </Modal>
  );
}
