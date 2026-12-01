"use client";

import { useCallback, useEffect, useState } from "react";
import type { SessionMedia } from "@/lib/types";

function NavButton({
  label,
  direction,
  onClick,
}: {
  label: string;
  direction: "prev" | "next";
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={(event) => {
        event.stopPropagation();
        onClick();
      }}
      aria-label={label}
      className={[
        "absolute top-1/2 z-10 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-white/15 text-2xl text-white hover:bg-white/25 sm:h-14 sm:w-14",
        direction === "prev" ? "left-3 sm:left-4" : "right-3 sm:right-4",
      ].join(" ")}
    >
      {direction === "prev" ? "‹" : "›"}
    </button>
  );
}

export function MediaLightbox({
  items,
  initialIndex,
  onClose,
}: {
  items: SessionMedia[];
  initialIndex: number;
  onClose: () => void;
}) {
  const [index, setIndex] = useState(initialIndex);
  const item = items[index];
  const hasMultiple = items.length > 1;

  useEffect(() => {
    setIndex(initialIndex);
  }, [initialIndex]);

  const goPrev = useCallback(() => {
    setIndex((current) => (current - 1 + items.length) % items.length);
  }, [items.length]);

  const goNext = useCallback(() => {
    setIndex((current) => (current + 1) % items.length);
  }, [items.length]);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
      if (!hasMultiple) return;
      if (event.key === "ArrowLeft") goPrev();
      if (event.key === "ArrowRight") goNext();
    }
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [onClose, goPrev, goNext, hasMultiple]);

  if (!item) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/95 p-4 pt-14 pb-10"
      role="dialog"
      aria-modal="true"
      aria-label="Media gallery"
      onClick={onClose}
    >
      <button
        type="button"
        onClick={onClose}
        className="absolute right-4 top-4 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-white/15 text-2xl text-white hover:bg-white/25"
        style={{ top: "max(1rem, env(safe-area-inset-top))" }}
        aria-label="Close"
      >
        ×
      </button>

      {hasMultiple ? (
        <>
          <NavButton label="Previous" direction="prev" onClick={goPrev} />
          <NavButton label="Next" direction="next" onClick={goNext} />
          <p className="absolute bottom-4 left-1/2 z-10 -translate-x-1/2 text-sm text-white/80">
            {index + 1} / {items.length}
          </p>
        </>
      ) : null}

      <div
        className="max-h-full max-w-full px-14 sm:px-16"
        onClick={(event) => event.stopPropagation()}
      >
        {item.kind === "video" ? (
          <video
            key={item.id}
            src={item.contentUrl}
            controls
            autoPlay
            playsInline
            className="max-h-[85vh] max-w-full object-contain"
          />
        ) : (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            key={item.id}
            src={item.contentUrl}
            alt={item.caption ?? item.filename}
            className="max-h-[85vh] max-w-full object-contain"
          />
        )}
      </div>
    </div>
  );
}
