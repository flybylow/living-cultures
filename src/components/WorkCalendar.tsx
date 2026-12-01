"use client";

import { useMemo } from "react";
import {
  WEEKDAY_LABELS,
  addMonths,
  formatMonthYear,
  getMonthGrid,
  toDateKey,
} from "@/lib/calendar";

interface WorkCalendarProps {
  workDates: Set<string>;
  selectedDate: string | null;
  viewMonth: Date;
  onSelectDate: (dateKey: string) => void;
  onViewMonthChange: (month: Date) => void;
}

export function WorkCalendar({
  workDates,
  selectedDate,
  viewMonth,
  onSelectDate,
  onViewMonthChange,
}: WorkCalendarProps) {
  const todayKey = toDateKey(new Date());
  const cells = useMemo(() => getMonthGrid(viewMonth), [viewMonth]);

  return (
    <div className="w-full rounded-lg border border-clay-200 bg-white p-2">
      <div className="mb-1.5 flex items-center justify-between">
        <button
          type="button"
          onClick={() => onViewMonthChange(addMonths(viewMonth, -1))}
          className="rounded px-1.5 py-0.5 text-xs text-clay-600 hover:bg-clay-100"
          aria-label="Previous month"
        >
          ‹
        </button>
        <p className="text-xs font-medium text-clay-900">
          {formatMonthYear(viewMonth)}
        </p>
        <button
          type="button"
          onClick={() => onViewMonthChange(addMonths(viewMonth, 1))}
          className="rounded px-1.5 py-0.5 text-xs text-clay-600 hover:bg-clay-100"
          aria-label="Next month"
        >
          ›
        </button>
      </div>

      <div className="grid grid-cols-7 gap-px text-center">
        {WEEKDAY_LABELS.map((label) => (
          <div
            key={label}
            className="pb-0.5 text-[9px] font-medium uppercase text-clay-400"
          >
            {label.slice(0, 1)}
          </div>
        ))}

        {cells.map((date, index) => {
          if (!date) {
            return <div key={`empty-${index}`} className="h-7" />;
          }

          const dateKey = toDateKey(date);
          const hasWork = workDates.has(dateKey);
          const isSelected = selectedDate === dateKey;
          const isToday = dateKey === todayKey;

          return (
            <button
              key={dateKey}
              type="button"
              onClick={() => onSelectDate(dateKey)}
              disabled={!hasWork}
              className={[
                "relative flex h-7 items-center justify-center rounded text-[11px] transition",
                isSelected
                  ? "bg-clay-800 font-medium text-white"
                  : hasWork
                    ? "bg-clay-100 font-medium text-clay-900 hover:bg-clay-200"
                    : "text-clay-300",
                isToday && !isSelected && hasWork
                  ? "ring-1 ring-clay-400 ring-inset"
                  : "",
              ].join(" ")}
              aria-label={`${dateKey}${hasWork ? ", has sessions" : ""}`}
              aria-pressed={isSelected}
            >
              {date.getDate()}
            </button>
          );
        })}
      </div>
    </div>
  );
}
