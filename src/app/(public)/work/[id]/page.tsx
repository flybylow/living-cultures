import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SessionView } from "@/components/SessionView";
import { getPublicSession, getPublicSessions } from "@/lib/storage";
import type { Session } from "@/lib/types";

type PageProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ from?: string }>;
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  const session = await getPublicSession(id);
  if (!session) return { title: "Work" };
  const title = session.title.trim() || "Session";
  const description = session.text.trim().slice(0, 160) || "A session from Living Container.";
  return { title, description };
}

function publicNeighbors(sessions: Session[], currentId: string) {
  const sorted = [...sessions].sort(
    (a, b) => new Date(a.startedAt).getTime() - new Date(b.startedAt).getTime(),
  );
  const index = sorted.findIndex((entry) => entry.id === currentId);
  if (index < 0) return { previous: null, next: null };
  return {
    previous: index > 0 ? sorted[index - 1] : null,
    next: index < sorted.length - 1 ? sorted[index + 1] : null,
  };
}

function SessionStep({
  label,
  direction,
  href,
}: {
  label: string;
  direction: "previous" | "next";
  href: string | null;
}) {
  const className = [
    "flex h-8 w-8 items-center justify-center rounded-lg border border-clay-300 bg-white text-base leading-none text-clay-700 transition hover:bg-clay-50",
    href ? "" : "pointer-events-none opacity-40",
  ].join(" ");
  const mark = direction === "previous" ? "‹" : "›";

  if (!href) {
    return (
      <span aria-label={label} aria-disabled="true" className={className}>
        {mark}
      </span>
    );
  }

  return (
    <Link href={href} aria-label={label} className={className}>
      {mark}
    </Link>
  );
}

function workHref(id: string, from: string | undefined) {
  if (from === "today" || from === "calendar") return `/work/${id}?from=${from}`;
  return `/work/${id}`;
}

export default async function PublicSessionPage({ params, searchParams }: PageProps) {
  const { id } = await params;
  const { from } = await searchParams;
  const [session, sessions] = await Promise.all([getPublicSession(id), getPublicSessions()]);
  if (!session) notFound();

  const { previous, next } = publicNeighbors(sessions, id);
  const backHref =
    from === "today" ? "/work?view=today" : from === "calendar" ? "/work?view=calendar" : "/work";

  return (
    <div className="pb-16">
      <div className="flex items-center justify-between gap-3">
        <Link href={backHref} className="text-sm font-medium text-clay-600 hover:text-clay-900">
          ← Work
        </Link>
        <div className="flex items-center gap-1.5">
          <SessionStep
            label="Previous session"
            direction="previous"
            href={previous ? workHref(previous.id, from) : null}
          />
          <SessionStep
            label="Next session"
            direction="next"
            href={next ? workHref(next.id, from) : null}
          />
        </div>
      </div>
      <div className="mt-4">
        <SessionView session={session} hideVisibility />
      </div>
    </div>
  );
}
