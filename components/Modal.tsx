"use client";

import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";

interface ModalProps {
  onClose: () => void;
  labelledBy: string;
  dismissible?: boolean;
  children: React.ReactNode;
  className?: string;
}

export default function Modal({
  onClose,
  labelledBy,
  dismissible = true,
  children,
  className = "max-w-md",
}: ModalProps) {
  const onCloseRef = useRef(onClose);
  const dismissibleRef = useRef(dismissible);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    dismissibleRef.current = dismissible;
  }, [dismissible]);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && dismissibleRef.current) {
        onCloseRef.current();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  return createPortal(
    <div className="fixed inset-0 z-[100] flex items-end justify-center sm:items-center sm:p-4">
      <button
        type="button"
        tabIndex={-1}
        aria-label="关闭"
        className="absolute inset-0 animate-fade-in bg-[#02040a]/80 backdrop-blur-md"
        onClick={() => {
          if (dismissibleRef.current) {
            onCloseRef.current();
          }
        }}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={labelledBy}
        className={`relative z-10 max-h-[92dvh] w-full animate-scale-in overflow-y-auto overscroll-contain rounded-t-[28px] border border-white/15 bg-[#0c1830] shadow-[0_30px_80px_rgba(0,0,0,0.7)] sm:rounded-[28px] ${className}`}
      >
        {children}
      </div>
    </div>,
    document.body,
  );
}
