import { TimelineView, type TimelineFilter } from "@/components/TimelineView";
import { listSessions } from "@/lib/storage";

type PageProps = { searchParams: Promise<{ view?: string }> };

function filterFromView(view: string | undefined): TimelineFilter {
  if (view === "calendar" || view === "today") return view;
  return "all";
}

export default async function TimelinePage({ searchParams }: PageProps) {
  const { view } = await searchParams;
  const sessions = await listSessions();
  return <TimelineView sessions={sessions} view={filterFromView(view)} />;
}
