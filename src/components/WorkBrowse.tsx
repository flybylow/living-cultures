"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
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

export type WorkFilter = "all" | "calendar" | "today";

const filters: { view: WorkFilter; label: string; href: string }[] = [
  { view: "all", label: "Timeline", href: "/work" },
  { view: "calendar", label: "Calendar", href: "/work?view=calendar" },
  { view: "today", label: "Today", href: "/work?view=today" },
];

export function WorkBrowse({
  sessions,
  view,
}: {
  sessions: Session[];
  view: WorkFilter;
}) {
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
      ? "Pick a date to see the work."
      : view === "today"
        ? "Sessions from today."
        : "Every session, newest first.";

  function selectDate(dateKey: string) {
    if (!workDates.has(dateKey)) return;
    setSelectedDate(dateKey);
    setViewMonth(startOfMonth(parseDateKey(dateKey)));
  }

  return (
    <div className="pb-16">
      <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
        <h1 className="font-arty text-4xl text-clay-900">Work</h1>
        <nav aria-label="Filter the work" className="flex w-fit rounded-lg bg-clay-100 p-0.5">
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
                  active ? "bg-white text-clay-900 shadow-sm" : "text-clay-600 hover:text-clay-900",
                ].join(" ")}
              >
                {filter.label}
              </Link>
            );
          })}
        </nav>
      </div>
      <p className="mt-3 text-sm leading-6 text-clay-600">{subtitle}</p>

      {sorted.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-dashed border-clay-300 bg-white/70 p-8 text-center">
          <p className="text-clay-700">Coming soon.</p>
        </div>
      ) : view === "calendar" ? (
        <div className="mt-8 grid items-start gap-6 md:grid-cols-[15rem_minmax(0,1fr)]">
          <WorkCalendar
            workDates={workDates}
            selectedDate={selectedDate}
            viewMonth={viewMonth}
            onSelectDate={selectDate}
            onViewMonthChange={setViewMonth}
          />
          <SessionGrid
            sessions={visibleSessions}
            from={from}
            heading={selectedDate ? formatDayHeading(parseDateKey(selectedDate)) : null}
            empty={selectedDate ? "No sessions on this date." : "Select a highlighted date."}
          />
        </div>
      ) : (
        <div className="mt-8">
          <SessionGrid
            sessions={visibleSessions}
            from={from}
            empty={view === "today" ? "No sessions yet today." : "Coming soon."}
          />
        </div>
      )}
    </div>
  );
}

function SessionGrid({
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
        <h2 className="mb-3 text-sm font-medium uppercase tracking-wide text-clay-500">{heading}</h2>
      ) : null}
      {sessions.length > 0 ? (
        <div className="grid gap-3 sm:grid-cols-2">
          {sessions.map((session) => (
            <SessionCard
              key={session.id}
              session={session}
              from={from}
              href={from ? `/work/${session.id}?from=${from}` : `/work/${session.id}`}
            />
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-clay-300 bg-white/70 p-8 text-center">
          <p className="text-clay-700">{empty}</p>
        </div>
      )}
    </section>
  );
}
