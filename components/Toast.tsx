"use client";

export default function Toast({ message }: { message: string }) {
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-36 z-[90] flex justify-center px-4">
      <div className="animate-toast rounded-full border border-gold-300/30 bg-[#0a152c]/95 px-5 py-3 text-center text-xs font-medium text-gold-100 shadow-glow backdrop-blur-xl sm:text-sm">
        {message}
      </div>
    </div>
  );
}
