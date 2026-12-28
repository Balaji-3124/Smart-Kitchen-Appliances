"use client";

import { useEffect, useRef } from "react";
import KikoChat from "@/components/kiko/KikoChat";

export default function KikoDrawer() {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const open = () => {
      const dialog = dialogRef.current;
      if (dialog && !dialog.open) dialog.showModal();
    };
    window.addEventListener("ska-open-kiko", open);
    return () => window.removeEventListener("ska-open-kiko", open);
  }, []);

  return (
    <dialog
      ref={dialogRef}
      aria-label="KIKO chat"
      onClick={(event) => {
        if (event.target === event.currentTarget) dialogRef.current?.close();
      }}
      className="fixed inset-y-0 right-0 left-auto m-0 h-dvh max-h-none w-[min(420px,100vw)] max-w-none overflow-hidden border-0 bg-transparent p-0 shadow-2xl backdrop:bg-black/20"
    >
      <div className="flex h-full flex-col bg-[#FAF7EF]">
        <div className="flex shrink-0 items-center justify-between border-b border-[#E9DFD3] bg-[#FFFCF5] px-5 py-3">
          <span className="text-sm font-bold text-[#C7441C]">KIKO chat</span>
          <button type="button" aria-label="Close KIKO chat" onClick={() => dialogRef.current?.close()} className="flex h-9 w-9 items-center justify-center rounded-full border border-[#E9DFD3] text-xl text-[#29231F]">×</button>
        </div>
        <div className="min-h-0 flex-1"><KikoChat /></div>
      </div>
    </dialog>
  );
}
