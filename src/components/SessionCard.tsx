import Link from "next/link";
import { formatDateTime } from "@/lib/format";
import type { Session } from "@/lib/types";

export function SessionCard({
  session,
  editOnOpen = false,
  from,
  href,
}: {
  session: Session;
  editOnOpen?: boolean;
  from?: "today" | "calendar";
  href?: string;
}) {
  const preview = session.text.trim().slice(0, 100);
  const thumb = session.media[0]?.contentUrl;
  const hasTitle = Boolean(session.title.trim());
  const when = formatDateTime(session.startedAt);

  const params = new URLSearchParams();
  if (editOnOpen) params.set("edit", "1");
  if (from) params.set("from", from);
  const query = params.toString();
  const destination =
    href ?? (query ? `/session/${session.id}?${query}` : `/session/${session.id}`);

  return (
    <Link
      href={destination}
      className="block rounded-xl border border-clay-200 bg-white p-3 transition hover:border-clay-300 hover:bg-clay-50/50"
    >
      <div className="flex gap-3">
        {thumb ? (
          session.media[0]?.kind === "video" ? (
            <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-clay-200">
              <video
                src={thumb}
                muted
                playsInline
                preload="metadata"
                className="h-full w-full object-cover"
              />
              <span className="absolute inset-0 flex items-center justify-center bg-black/25 text-xs text-white">
                ▶
              </span>
            </div>
          ) : (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={thumb}
              alt=""
              className="h-16 w-16 shrink-0 rounded-lg object-cover"
            />
          )
        ) : null}

        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <h2 className="min-w-0 truncate text-sm font-medium leading-5 text-clay-900">
              {hasTitle ? session.title : when}
            </h2>
            {hasTitle ? (
              <time
                dateTime={session.startedAt}
                className="shrink-0 text-xs leading-5 text-clay-500"
              >
                {when}
              </time>
            ) : null}
          </div>

          {preview ? (
            <p className="mt-1 line-clamp-2 text-xs leading-5 text-clay-600">
              {preview}
            </p>
          ) : (
            <p className="mt-1 text-xs italic text-clay-400">No notes yet</p>
          )}
        </div>
      </div>
    </Link>
  );
}
