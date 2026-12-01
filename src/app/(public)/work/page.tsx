import type { Metadata } from "next";
import { WorkBrowse, type WorkFilter } from "@/components/WorkBrowse";
import { getPublicSessions } from "@/lib/storage";

export const metadata: Metadata = {
  title: "Work",
  description: "Selected sessions from Living Container.",
};

type PageProps = { searchParams: Promise<{ view?: string }> };

function filterFromView(view: string | undefined): WorkFilter {
  if (view === "calendar" || view === "today") return view;
  return "all";
}

export default async function WorkPage({ searchParams }: PageProps) {
  const { view } = await searchParams;
  const sessions = await getPublicSessions();
  return <WorkBrowse sessions={sessions} view={filterFromView(view)} />;
}
