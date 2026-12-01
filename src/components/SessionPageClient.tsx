"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { SessionEditor, type SaveStatus } from "./SessionEditor";
import { SessionView } from "./SessionView";
import type { Session } from "@/lib/types";

function SessionNavButton({
  label,
  direction,
  disabled,
  href,
}: {
  label: string;
  direction: "prev" | "next";
  disabled?: boolean;
  href: string;
}) {
  return (
    <Link
      href={href}
      aria-label={label}
      aria-disabled={disabled}
      className={[
        "flex h-8 w-8 items-center justify-center rounded-lg border border-clay-300 bg-white text-base leading-none text-clay-700 transition hover:bg-clay-50",
        disabled ? "pointer-events-none opacity-40" : "",
      ].join(" ")}
    >
      {direction === "prev" ? "‹" : "›"}
    </Link>
  );
}

export function SessionPageClient({
  initialSession,
  prevSessionId = null,
  nextSessionId = null,
  from,
}: {
  initialSession: Session;
  prevSessionId?: string | null;
  nextSessionId?: string | null;
  from?: "today" | "calendar";
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const isEditMode = searchParams.get("edit") === "1";
  const [session, setSession] = useState(initialSession);
  const [saveStatus, setSaveStatus] = useState<SaveStatus>("saved");

  useEffect(() => {
    setSession(initialSession);
    setSaveStatus("saved");
  }, [initialSession]);

  const backHref =
    from === "today"
      ? "/timeline?view=today"
      : from === "calendar"
        ? "/timeline?view=calendar"
        : "/timeline";

  function sessionHref(id: string) {
    const params = new URLSearchParams(searchParams.toString());
    const query = params.toString();
    return query ? `/session/${id}?${query}` : `/session/${id}`;
  }

  function enterEditMode() {
    setSaveStatus("saved");
    const params = new URLSearchParams(searchParams.toString());
    params.set("edit", "1");
    router.replace(`${pathname}?${params.toString()}`, { scroll: false });
  }

  function saveStatusLabel(status: SaveStatus) {
    switch (status) {
      case "saving":
        return "Saving…";
      case "unsaved":
        return "Unsaved";
      case "error":
        return "Save failed";
      default:
        return "Saved";
    }
  }

  function saveStatusClass(status: SaveStatus) {
    switch (status) {
      case "unsaved":
        return "text-amber-700";
      case "error":
        return "text-red-700";
      case "saving":
        return "text-clay-500";
      default:
        return "text-clay-500";
    }
  }

  function handleDone(updated: Session) {
    setSession(updated);
    const params = new URLSearchParams(searchParams.toString());
    params.delete("edit");
    const query = params.toString();
    router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
    router.refresh();
  }

  return (
    <div className="mx-auto max-w-4xl">
      <div className="mb-4 flex items-center justify-between gap-3">
        <Link
          href={backHref}
          className="text-sm font-medium text-clay-600 hover:text-clay-900"
        >
          ← Back
        </Link>

        <div className="flex items-center gap-1.5">
          <SessionNavButton
            label="Older session"
            direction="prev"
            href={prevSessionId ? sessionHref(prevSessionId) : "#"}
            disabled={!prevSessionId}
          />
          <SessionNavButton
            label="Newer session"
            direction="next"
            href={nextSessionId ? sessionHref(nextSessionId) : "#"}
            disabled={!nextSessionId}
          />
          {!isEditMode ? (
            <button
              type="button"
              onClick={enterEditMode}
              className="rounded-lg border border-clay-300 bg-white px-3 py-1.5 text-xs font-medium text-clay-700 hover:bg-clay-50"
            >
              Edit
            </button>
          ) : (
            <span className={`px-1 text-xs font-medium ${saveStatusClass(saveStatus)}`}>
              {saveStatusLabel(saveStatus)}
            </span>
          )}
        </div>
      </div>

      {!isEditMode ? (
        <SessionView session={session} />
      ) : (
        <SessionEditor
          session={session}
          onSessionChange={setSession}
          onSaveStatusChange={setSaveStatus}
          onDone={handleDone}
        />
      )}
    </div>
  );
}
