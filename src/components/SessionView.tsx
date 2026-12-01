"use client";

import { useState } from "react";
import { MediaLightbox } from "./MediaLightbox";
import { formatDateTime } from "@/lib/format";
import type { Session, SessionMedia } from "@/lib/types";

function MediaThumb({
  item,
  onOpen,
}: {
  item: SessionMedia;
  onOpen: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onOpen}
      className="relative overflow-hidden rounded-lg bg-clay-100 ring-1 ring-clay-200/60"
    >
      {item.kind === "video" ? (
        <>
          <video
            src={item.contentUrl}
            muted
            playsInline
            preload="metadata"
            className="aspect-[4/3] w-full object-cover"
          />
          <span className="absolute inset-0 flex items-center justify-center bg-black/25 text-lg text-white">
            ▶
          </span>
        </>
      ) : (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={item.contentUrl}
          alt={item.caption ?? item.filename}
          className="aspect-[4/3] w-full object-cover"
        />
      )}
    </button>
  );
}

export function SessionView({
  session,
  hideVisibility = false,
}: {
  session: Session;
  hideVisibility?: boolean;
}) {
  const hasTitle = Boolean(session.title.trim());
  const when = formatDateTime(session.startedAt);
  const notes = session.text.trim();
  const heroImage = session.media.find((item) => item.kind === "image");
  const galleryMedia = heroImage
    ? [
        ...session.media.filter((item) => item.id !== heroImage.id),
        heroImage,
      ]
    : session.media;
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  function openLightbox(item: SessionMedia) {
    const index = session.media.findIndex((media) => media.id === item.id);
    if (index >= 0) setLightboxIndex(index);
  }

  return (
    <>
      <article className="overflow-hidden rounded-2xl border border-clay-200/80 bg-white shadow-sm">
        {heroImage ? (
          <button
            type="button"
            onClick={() => openLightbox(heroImage)}
            className="relative block h-28 w-full overflow-hidden sm:h-36"
            aria-label="Open cover image"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={heroImage.contentUrl}
              alt=""
              className="absolute inset-0 h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/35 to-black/10" />
            <div className="relative flex h-full flex-col justify-end px-5 pb-4 text-left sm:px-8 sm:pb-5">
              <h1 className="text-lg font-semibold leading-tight text-white sm:text-xl">
                {hasTitle ? session.title : when}
              </h1>
              {hasTitle ? (
                <time
                  dateTime={session.startedAt}
                  className="mt-1 text-xs text-white/80"
                >
                  {when}
                </time>
              ) : null}
            </div>
          </button>
        ) : (
          <header className="border-b border-clay-100 px-5 py-4 sm:px-8 sm:py-5">
            <div className="flex items-start justify-between gap-4">
              <h1 className="text-xl font-semibold leading-tight text-clay-900 sm:text-2xl">
                {hasTitle ? session.title : when}
              </h1>
              {hasTitle ? (
                <time
                  dateTime={session.startedAt}
                  className="shrink-0 pt-0.5 text-xs text-clay-500"
                >
                  {when}
                </time>
              ) : null}
            </div>
          </header>
        )}

        <div className="px-5 py-5 sm:px-8 sm:py-6">
          {notes ? (
            <div className="whitespace-pre-wrap text-[15px] leading-7 text-clay-700">
              {notes}
            </div>
          ) : (
            <p className="text-sm italic text-clay-400">No notes yet.</p>
          )}

          {galleryMedia.length > 0 ? (
            <section className="mt-6 border-t border-clay-100 pt-5">
              <h2 className="mb-3 text-xs font-medium uppercase tracking-wide text-clay-500">
                Media
              </h2>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {galleryMedia.map((item) => (
                  <MediaThumb
                    key={item.id}
                    item={item}
                    onOpen={() => openLightbox(item)}
                  />
                ))}
              </div>
            </section>
          ) : null}
        </div>

        <footer className="border-t border-clay-100 px-5 py-3 sm:px-8">
          <dl className="flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-clay-500">
            {session.location.trim() ? (
              <div className="flex w-full gap-1">
                <dt>Location</dt>
                <dd className="text-clay-600">{session.location}</dd>
              </div>
            ) : null}
            <div className="flex gap-1">
              <dt>Started</dt>
              <dd className="text-clay-600">{formatDateTime(session.startedAt)}</dd>
            </div>
            <div className="flex gap-1">
              <dt>Updated</dt>
              <dd className="text-clay-600">{formatDateTime(session.updatedAt)}</dd>
            </div>
            {hideVisibility ? null : (
              <div className="flex gap-1">
                <dt>Status</dt>
                <dd className="capitalize text-clay-600">{session.visibility}</dd>
              </div>
            )}
          </dl>
        </footer>
      </article>

      {lightboxIndex !== null && session.media.length > 0 ? (
        <MediaLightbox
          items={session.media}
          initialIndex={lightboxIndex}
          onClose={() => setLightboxIndex(null)}
        />
      ) : null}
    </>
  );
}
