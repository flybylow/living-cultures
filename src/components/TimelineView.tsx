"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { NewSessionButton } from "./NewSessionButton";
import { SessionCard } from "./SessionCard";
import { WorkCalendar } from "./WorkCalendar";
import {
  dateKeyFromIso,
  parseDateKey,
  startOfMonth,
  toDateKey,
} from "@/lib/calendar";
import { formatDayHeading } from "@/lib/format";
import type { Session } from "@/lib/types";

export type TimelineFilter = "all" | "calendar" | "today";

const filters: { view: TimelineFilter; label: string; href: string }[] = [
  { view: "all", label: "Timeline", href: "/timeline" },
  { view: "calendar", label: "Calendar", href: "/timeline?view=calendar" },
  { view: "today", label: "Today", href: "/timeline?view=today" },
];

interface TimelineViewProps {
  sessions: Session[];
  view: TimelineFilter;
}

export function TimelineView({ sessions, view }: TimelineViewProps) {
  const sorted = useMemo(
    () =>
      [...sessions].sort(
        (a, b) => new Date(b.startedAt).getTime() - new Date(a.startedAt).getTime(),
      ),
    [sessions],
  );

  const [selectedDate, setSelectedDate] = useState<string | null>(() =>
    sorted[0] ? dateKeyFromIso(sorted[0].startedAt) : null,
  );
  const [viewMonth, setViewMonth] = useState(() =>
    startOfMonth(sorted[0] ? parseDateKey(dateKeyFromIso(sorted[0].startedAt)) : new Date()),
  );

  const workDates = useMemo(
    () => new Set(sorted.map((session) => dateKeyFromIso(session.startedAt))),
    [sorted],
  );

  const todayKey = toDateKey(new Date());
  const visibleSessions =
    view === "today"
      ? sorted.filter((session) => dateKeyFromIso(session.startedAt) === todayKey)
      : view === "calendar"
        ? sorted.filter((session) => dateKeyFromIso(session.startedAt) === selectedDate)
        : sorted;

  const from = view === "today" ? "today" : view === "calendar" ? "calendar" : undefined;
  const subtitle =
    view === "calendar"
      ? "Pick a date to see what you worked on."
      : view === "today"
        ? "Sessions from today."
        : "Every session, newest first.";

  function selectDate(dateKey: string) {
    if (!workDates.has(dateKey)) return;
    setSelectedDate(dateKey);
    setViewMonth(startOfMonth(parseDateKey(dateKey)));
  }

  return (
    <div className="mx-auto max-w-3xl">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-5">
          <h2 className="text-2xl font-semibold text-clay-900">Timeline</h2>
          <nav aria-label="Filter the timeline" className="flex w-fit rounded-lg bg-clay-100 p-0.5">
            {filters.map((filter) => {
              const active = filter.view === view;
              return (
                <Link
                  key={filter.view}
                  href={filter.href}
                  scroll={false}
                  aria-current={active ? "page" : undefined}
                  className={[
                    "rounded-md px-3 py-1.5 text-sm font-medium",
                    active
                      ? "bg-white text-clay-900 shadow-sm"
                      : "text-clay-600 hover:text-clay-900",
                  ].join(" ")}
                >
                  {filter.label}
                </Link>
              );
            })}
          </nav>
        </div>
        <NewSessionButton from={from} />
      </div>

      <p className="mb-4 text-sm text-clay-600">{subtitle}</p>

      {sorted.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-clay-300 bg-white/70 p-8 text-center">
          <p className="text-clay-700">Your research log is empty.</p>
          <div className="mt-6 flex justify-center">
            <NewSessionButton label="Create your first session" from={from} />
          </div>
        </div>
      ) : view === "calendar" ? (
        <div className="grid items-start gap-6 md:grid-cols-[15rem_minmax(0,1fr)]">
          <WorkCalendar
            workDates={workDates}
            selectedDate={selectedDate}
            viewMonth={viewMonth}
            onSelectDate={selectDate}
            onViewMonthChange={setViewMonth}
          />
          <SessionList
            sessions={visibleSessions}
            from={from}
            heading={selectedDate ? formatDayHeading(parseDateKey(selectedDate)) : null}
            empty={selectedDate ? "No sessions on this date." : "Select a highlighted date."}
          />
        </div>
      ) : (
        <SessionList
          sessions={visibleSessions}
          from={from}
          empty={
            view === "today"
              ? "No sessions yet today."
              : "Your research log is empty."
          }
        />
      )}
    </div>
  );
}

function SessionList({
  sessions,
  from,
  heading,
  empty,
}: {
  sessions: Session[];
  from?: "today" | "calendar";
  heading?: string | null;
  empty: string;
}) {
  return (
    <section>
      {heading ? (
        <h3 className="mb-3 text-sm font-medium uppercase tracking-wide text-clay-500">
          {heading}
        </h3>
      ) : null}
      {sessions.length > 0 ? (
        <div className="space-y-2">
          {sessions.map((session) => (
            <SessionCard key={session.id} session={session} from={from} />
          ))}
        </div>
      ) : (
        <div className="rounded-xl border border-dashed border-clay-300 bg-white/70 p-6 text-center">
          <p className="text-sm text-clay-700">{empty}</p>
        </div>
      )}
    </section>
  );
}
