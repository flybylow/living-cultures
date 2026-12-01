import type { SessionMedia } from "@/lib/types";

export function SessionMediaDisplay({
  item,
  variant = "hero",
  className = "",
  onImageLoad,
}: {
  item: SessionMedia;
  variant?: "hero" | "thumb";
  className?: string;
  onImageLoad?: (width: number, height: number) => void;
}) {
  if (item.kind === "video") {
    return (
      <figure
        className={`overflow-hidden rounded-xl bg-clay-100/80 ring-1 ring-clay-200/60 ${className}`}
      >
        <video
          src={item.contentUrl}
          controls
          playsInline
          preload="metadata"
          className={[
            "block w-full bg-black object-contain",
            variant === "hero" ? "max-h-[min(42vh,20rem)]" : "max-h-28",
          ].join(" ")}
        />
      </figure>
    );
  }

  return (
    <figure
      className={`overflow-hidden rounded-xl bg-clay-100/80 ring-1 ring-clay-200/60 ${className}`}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={item.contentUrl}
        alt={item.caption ?? item.filename}
        onLoad={(event) => {
          const img = event.currentTarget;
          onImageLoad?.(img.naturalWidth, img.naturalHeight);
        }}
        className={[
          "block h-auto w-full object-contain",
          variant === "hero" ? "max-h-[min(72vh,40rem)]" : "max-h-28",
        ].join(" ")}
      />
    </figure>
  );
}
