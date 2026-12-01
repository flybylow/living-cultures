import { Suspense } from "react";
import { notFound } from "next/navigation";
import { SessionPageClient } from "@/components/SessionPageClient";
import { getSession, listSessions } from "@/lib/storage";

type PageProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ edit?: string; from?: string }>;
};

function sessionNeighbors(sessions: Awaited<ReturnType<typeof listSessions>>, currentId: string) {
  const sorted = [...sessions].sort(
    (a, b) => new Date(a.startedAt).getTime() - new Date(b.startedAt).getTime(),
  );
  const index = sorted.findIndex((entry) => entry.id === currentId);
  if (index < 0) return { prevId: null, nextId: null };
  return {
    prevId: index > 0 ? sorted[index - 1].id : null,
    nextId: index < sorted.length - 1 ? sorted[index + 1].id : null,
  };
}

export default async function SessionPage({ params, searchParams }: PageProps) {
  const { id } = await params;
  const { from } = await searchParams;
  const [session, sessions] = await Promise.all([getSession(id), listSessions()]);
  if (!session) notFound();

  const { prevId, nextId } = sessionNeighbors(sessions, id);

  return (
    <Suspense>
      <SessionPageClient
        initialSession={session}
        prevSessionId={prevId}
        nextSessionId={nextId}
        from={from === "today" || from === "calendar" ? from : undefined}
      />
    </Suspense>
  );
}
