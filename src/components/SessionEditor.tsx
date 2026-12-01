"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  CameraIcon,
  ClearIcon,
  GalleryIcon,
  IconButton,
  VideoIcon,
} from "./IconButton";
import { SessionMediaDisplay } from "./SessionMediaDisplay";
import { VoiceInputButton } from "./VoiceInputButton";
import {
  formatFileSize,
  MAX_IMAGE_BYTES,
  MAX_VIDEO_BYTES,
  mediaKindFromFile,
  maxBytesForKind,
  tooLargeMessage,
} from "@/lib/media";
import {
  formatDateTime,
  isDateTitle,
  normalizeSessionTitle,
} from "@/lib/format";
import type { Session } from "@/lib/types";

export type SaveStatus = "saved" | "unsaved" | "saving" | "error";

interface SessionEditorProps {
  session: Session;
  onSessionChange?: (session: Session) => void;
  onSaveStatusChange?: (status: SaveStatus) => void;
  onDone: (session: Session) => void;
}

export function SessionEditor({
  session: initialSession,
  onSessionChange,
  onSaveStatusChange,
  onDone,
}: SessionEditorProps) {
  const router = useRouter();
  const galleryInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const videoInputRef = useRef<HTMLInputElement>(null);
  const titleInputRef = useRef<HTMLInputElement>(null);
  const [session, setSession] = useState(initialSession);
  const [title, setTitle] = useState(() =>
    normalizeSessionTitle(initialSession.title, initialSession.startedAt),
  );
  const [editingTitle, setEditingTitle] = useState(false);
  const [text, setText] = useState(initialSession.text);
  const [location, setLocation] = useState(initialSession.location);
  const [visibility, setVisibility] = useState(initialSession.visibility);
  const [saveState, setSaveState] = useState<"idle" | "saving" | "error">("idle");
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    setSession(initialSession);
    setTitle(normalizeSessionTitle(initialSession.title, initialSession.startedAt));
    setText(initialSession.text);
    setLocation(initialSession.location);
    setVisibility(initialSession.visibility);
  }, [initialSession.id]);

  useEffect(() => {
    const timeout = setTimeout(async () => {
      if (uploading) return;
      if (
        title === session.title &&
        text === session.text &&
        location === session.location &&
        visibility === session.visibility
      ) {
        return;
      }
      setSaveState("saving");
      try {
        const response = await fetch(`/api/sessions/${session.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ title, text, location, visibility }),
        });
        if (!response.ok) throw new Error("Save failed");
        const data = (await response.json()) as { session: Session };
        setSession(data.session);
        onSessionChange?.(data.session);
        setSaveState("idle");
      } catch {
        setSaveState("error");
      }
    }, 600);

    return () => clearTimeout(timeout);
  }, [
    title,
    text,
    location,
    visibility,
    session.id,
    session.title,
    session.text,
    session.location,
    session.visibility,
    uploading,
    onSessionChange,
  ]);

  const isDirty =
    title !== session.title ||
    text !== session.text ||
    location !== session.location ||
    visibility !== session.visibility;
  const saveStatus: SaveStatus =
    saveState === "error"
      ? "error"
      : saveState === "saving" || uploading
        ? "saving"
        : isDirty
          ? "unsaved"
          : "saved";

  useEffect(() => {
    onSaveStatusChange?.(saveStatus);
  }, [saveStatus, onSaveStatusChange]);

  async function handleUpload(files: FileList | null) {
    if (!files?.length) return;
    setUploading(true);
    setUploadError(null);
    try {
      for (const file of Array.from(files)) {
        const kind = mediaKindFromFile(file);
        if (!kind) {
          setUploadError("Only images and short videos are supported");
          break;
        }
        if (file.size > maxBytesForKind(kind)) {
          setUploadError(tooLargeMessage(kind, file.size));
          break;
        }

        const formData = new FormData();
        formData.append("file", file);
        const response = await fetch(`/api/sessions/${session.id}/media`, {
          method: "POST",
          body: formData,
        });
        if (!response.ok) {
          const data = (await response.json()) as { error?: string };
          setUploadError(data.error ?? "Upload failed");
          break;
        }
        const data = (await response.json()) as { session: Session };
        setSession(data.session);
        onSessionChange?.(data.session);
      }
    } finally {
      setUploading(false);
      if (galleryInputRef.current) galleryInputRef.current.value = "";
      if (cameraInputRef.current) cameraInputRef.current.value = "";
      if (videoInputRef.current) videoInputRef.current.value = "";
    }
  }

  function appendTranscript(fragment: string) {
    setText((current) => (current ? `${current}\n${fragment}` : fragment));
  }

  const dateTitle = formatDateTime(session.startedAt);
  const showingDateTitle = !editingTitle && !title.trim();
  const titleInputValue = editingTitle ? title : title.trim() || dateTitle;
  const showTitleClear = editingTitle ? Boolean(title.trim()) : true;

  function handleTitleFocus() {
    setEditingTitle(true);
    if (isDateTitle(title, session.startedAt)) {
      setTitle("");
    }
  }

  function handleTitleBlur() {
    setEditingTitle(false);
  }

  function handleClearTitle() {
    setTitle("");
    setEditingTitle(true);
    titleInputRef.current?.focus();
  }

  async function handleDeleteSession() {
    const confirmed = window.confirm(
      "Delete this session and all its images? This cannot be undone.",
    );
    if (!confirmed) return;

    setDeleting(true);
    try {
      const response = await fetch(`/api/sessions/${session.id}`, {
        method: "DELETE",
      });
      if (!response.ok) throw new Error("Delete failed");
      router.push("/timeline");
      router.refresh();
    } catch {
      setDeleting(false);
    }
  }

  async function handleDeleteImage(mediaId: string) {
    const confirmed = window.confirm("Remove this image?");
    if (!confirmed) return;

    try {
      const response = await fetch(
        `/api/sessions/${session.id}/media/${mediaId}`,
        { method: "DELETE" },
      );
      if (!response.ok) throw new Error("Delete failed");
      const data = (await response.json()) as { session: Session };
      setSession(data.session);
      onSessionChange?.(data.session);
    } catch {
      // no-op
    }
  }

  async function handleDoneClick() {
    setSaveState("saving");
    try {
      const response = await fetch(`/api/sessions/${session.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, text, location }),
      });
      if (!response.ok) throw new Error("Save failed");
      const data = (await response.json()) as { session: Session };
      setSession(data.session);
      onDone(data.session);
      router.refresh();
    } catch {
      setSaveState("error");
    }
  }

  return (
    <div>
      <div className="flex items-center gap-2">
        <input
          ref={titleInputRef}
          value={titleInputValue}
          onChange={(event) => setTitle(event.target.value)}
          onFocus={handleTitleFocus}
          onBlur={handleTitleBlur}
          placeholder="Name this session…"
          aria-label="Session title"
          className={[
            "min-w-0 flex-1 rounded-xl border border-clay-200 bg-white px-3 py-2 text-base font-medium outline-none ring-clay-300 focus:ring-2",
            showingDateTitle
              ? "text-clay-400"
              : "text-clay-900 placeholder:text-clay-400",
          ].join(" ")}
        />
        <div className="flex shrink-0 items-center gap-1">
          <VoiceInputButton onTranscript={appendTranscript} />
          <IconButton
            label="Choose photos or videos"
            onClick={() => galleryInputRef.current?.click()}
            disabled={uploading}
          >
            <GalleryIcon />
          </IconButton>
          <IconButton
            label="Take photo"
            onClick={() => cameraInputRef.current?.click()}
            disabled={uploading}
          >
            <CameraIcon />
          </IconButton>
          <IconButton
            label="Record video"
            onClick={() => videoInputRef.current?.click()}
            disabled={uploading}
          >
            <VideoIcon />
          </IconButton>
          {showTitleClear ? (
            <IconButton
              label="Clear title"
              onMouseDown={(event) => event.preventDefault()}
              onClick={handleClearTitle}
            >
              <ClearIcon />
            </IconButton>
          ) : null}
        </div>
        <input
          ref={galleryInputRef}
          type="file"
          accept="image/*,video/*"
          multiple
          className="hidden"
          onChange={(event) => handleUpload(event.target.files)}
        />
        <input
          ref={cameraInputRef}
          type="file"
          accept="image/*"
          capture="environment"
          className="hidden"
          onChange={(event) => handleUpload(event.target.files)}
        />
        <input
          ref={videoInputRef}
          type="file"
          accept="video/*"
          capture="environment"
          className="hidden"
          onChange={(event) => handleUpload(event.target.files)}
        />
      </div>

      {uploadError ? (
        <p className="mt-2 text-xs text-red-700">{uploadError}</p>
      ) : (
        <p className="mt-2 text-xs text-clay-500">
          Photos up to {formatFileSize(MAX_IMAGE_BYTES)} · videos up to{" "}
          {formatFileSize(MAX_VIDEO_BYTES)}
        </p>
      )}

      <textarea
        value={text}
        onChange={(event) => setText(event.target.value)}
        placeholder="What did you work on?"
        rows={10}
        aria-label="Session notes"
        className="mt-3 w-full resize-y rounded-xl border border-clay-200 bg-white p-3 text-sm leading-6 text-clay-800 outline-none ring-clay-300 focus:ring-2"
      />

      {session.media.length > 0 ? (
        <section className="mt-4">
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {session.media.map((item) => (
              <figure key={item.id} className="relative">
                <SessionMediaDisplay item={item} variant="thumb" />
                <button
                  type="button"
                  onClick={() => handleDeleteImage(item.id)}
                  className="absolute right-1.5 top-1.5 rounded-full bg-black/60 px-2 py-0.5 text-[10px] font-medium text-white"
                  aria-label={`Remove ${item.filename}`}
                >
                  ×
                </button>
              </figure>
            ))}
          </div>
        </section>
      ) : null}

      <section className="mt-6 border-t border-clay-200 pt-4">
        <label className="block text-[11px] font-medium text-clay-500">
          Location
          <input
            type="text"
            value={location}
            onChange={(event) => setLocation(event.target.value)}
            placeholder="Studio, academy, home…"
            className="mt-1 w-full rounded-lg border border-clay-200 bg-white px-3 py-2 text-sm text-clay-800 outline-none ring-clay-300 focus:ring-2"
          />
        </label>
        <dl className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-clay-500">
          <div className="flex gap-1">
            <dt>Started</dt>
            <dd className="text-clay-700">{formatDateTime(session.startedAt)}</dd>
          </div>
          <div className="flex gap-1">
            <dt>Updated</dt>
            <dd className="text-clay-700">{formatDateTime(session.updatedAt)}</dd>
          </div>
        </dl>
        <fieldset className="mt-4">
          <legend className="text-[11px] font-medium text-clay-500">Visibility</legend>
          <div className="mt-1 flex w-fit rounded-lg bg-clay-100 p-0.5">
            {(["private", "public"] as const).map((value) => (
              <button
                key={value}
                type="button"
                aria-pressed={visibility === value}
                onClick={() => setVisibility(value)}
                className={[
                  "rounded-md px-3 py-1.5 text-xs font-medium capitalize",
                  visibility === value
                    ? "bg-white text-clay-900 shadow-sm"
                    : "text-clay-600 hover:text-clay-900",
                ].join(" ")}
              >
                {value}
              </button>
            ))}
          </div>
          <p className="mt-1 text-[11px] text-clay-500">
            Public sessions appear on the work page.
          </p>
        </fieldset>
      </section>

      <section className="mt-4 flex items-center justify-between">
        <button
          type="button"
          onClick={handleDeleteSession}
          disabled={deleting}
          className="text-xs font-medium text-red-700 hover:text-red-800 disabled:opacity-60"
        >
          {deleting ? "Deleting…" : "Delete session"}
        </button>
        <button
          type="button"
          onClick={handleDoneClick}
          className="rounded-lg bg-clay-800 px-4 py-2 text-xs font-medium text-white hover:bg-clay-900"
        >
          Done
        </button>
      </section>
    </div>
  );
}
