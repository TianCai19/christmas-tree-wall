"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";

const ModalCloseContext = createContext<() => void>(() => {});

export function useModalClose(): () => void {
  return useContext(ModalCloseContext);
}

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
  const [closing, setClosing] = useState(false);
  const onCloseRef = useRef(onClose);
  const dismissibleRef = useRef(dismissible);
  const requestCloseRef = useRef<() => void>(() => {});
  const closeTimerRef = useRef<number | null>(null);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    dismissibleRef.current = dismissible;
  }, [dismissible]);

  const requestClose = useCallback(() => {
    if (!dismissibleRef.current || closing) return;
    setClosing(true);
    closeTimerRef.current = window.setTimeout(() => {
      onCloseRef.current();
    }, 190);
  }, [closing]);

  useEffect(() => {
    requestCloseRef.current = requestClose;
  }, [requestClose]);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        requestCloseRef.current();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
      if (closeTimerRef.current) {
        window.clearTimeout(closeTimerRef.current);
      }
    };
  }, []);

  return createPortal(
    <ModalCloseContext.Provider value={requestClose}>
      <div className="fixed inset-0 z-[100] flex items-end justify-center sm:items-center sm:p-4">
        <button
          type="button"
          tabIndex={-1}
          aria-label="关闭"
          className={`absolute inset-0 bg-[#02040a]/80 backdrop-blur-md ${
            closing ? "animate-fade-out" : "animate-fade-in"
          }`}
          onClick={requestClose}
        />
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby={labelledBy}
          className={`relative z-10 max-h-[92dvh] w-full overflow-y-auto overscroll-contain rounded-t-[28px] border border-white/15 bg-[#0c1830] shadow-[0_30px_80px_rgba(0,0,0,0.7)] sm:rounded-[28px] ${
            closing ? "animate-scale-out" : "animate-scale-in"
          } ${className}`}
        >
          {children}
        </div>
      </div>
    </ModalCloseContext.Provider>,
    document.body,
  );
}
