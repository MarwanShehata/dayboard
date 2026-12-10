"use client";

import { useMemo, useState } from "react";
import { Tile } from "./Tile";
import { ChevronLeftIcon, ChevronRightIcon } from "./icons";
import {
  capitalise,
  formatMonthYear,
  formatShortDate,
  monthGrid,
  parseISODate,
  todayISO,
} from "@/lib/date";
import type { Habit } from "@/lib/types";

const WEEKDAYS = ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"];

type Props = {
  selectedDate: string;
  onSelect: (iso: string) => void;
  habits: Habit[];
  done: Record<string, string[]>;
};

export function CalendarTile({ selectedDate, onSelect, habits, done }: Props) {
  const initial = parseISODate(selectedDate);
  const [view, setView] = useState({ year: initial.getFullYear(), month: initial.getMonth() });
  const today = todayISO();

  const counts = useMemo(() => {
    const map = new Map<string, number>();
    for (const habit of habits) {
      for (const date of done[habit.id] ?? []) {
        map.set(date, (map.get(date) ?? 0) + 1);
      }
    }
    return map;
  }, [habits, done]);

  const cells = monthGrid(view.year, view.month);

  function shiftMonth(delta: number) {
    const next = new Date(view.year, view.month + delta, 1);
    setView({ year: next.getFullYear(), month: next.getMonth() });
  }

  const navButton =
    "press hit-40 flex size-7 items-center justify-center rounded-control text-muted hover:bg-paper hover:text-ink";

  return (
    <Tile
      title="Календарь"
      hint={`Выбранный день: ${formatShortDate(selectedDate)}`}
      className="lg:col-span-5"
      action={
        <div className="-mr-1 -mt-1 flex items-center gap-1">
          <button type="button" onClick={() => shiftMonth(-1)} aria-label="Предыдущий месяц" className={navButton}>
            <ChevronLeftIcon size={16} />
          </button>
          <button type="button" onClick={() => shiftMonth(1)} aria-label="Следующий месяц" className={navButton}>
            <ChevronRightIcon size={16} />
          </button>
        </div>
      }
    >
      <div className="mb-3 flex items-baseline justify-between">
        <p className="text-[14px] font-medium tracking-[-0.01em]">
          {capitalise(formatMonthYear(view.year, view.month))}
        </p>
        <button
          type="button"
          onClick={() => {
            onSelect(today);
            const parsed = parseISODate(today);
            setView({ year: parsed.getFullYear(), month: parsed.getMonth() });
          }}
          className="press rounded-control px-2 py-1 text-[12px] font-medium text-muted hover:bg-paper hover:text-ink"
        >
          Сегодня
        </button>
      </div>

      <div className="grid grid-cols-7 gap-1 text-center text-[11px] text-faint">
        {WEEKDAYS.map((day) => (
          <span key={day}>{day}</span>
        ))}
      </div>

      <div className="mt-1.5 grid grid-cols-7 gap-1">
        {cells.map((iso, index) => {
          if (!iso) return <span key={`empty-${index}`} className="h-10 rounded-control" />;
          const dayNumber = Number(iso.slice(8));
          const isSelected = iso === selectedDate;
          const isToday = iso === today;
          const isFuture = iso > today;
          const marked = counts.get(iso) ?? 0;
          return (
            <button
              key={iso}
              type="button"
              onClick={() => onSelect(iso)}
              aria-pressed={isSelected}
              className={`press relative flex h-10 flex-col items-center justify-center rounded-control text-[13px] tabular-nums ${
                isSelected
                  ? "bg-accent font-medium text-white"
                  : isFuture
                    ? "text-faint hover:bg-paper"
                    : "text-ink hover:bg-paper"
              } ${isToday && !isSelected ? "font-semibold text-accent shadow-[inset_0_0_0_1px_rgba(75,58,209,0.35)]" : ""}`}
            >
              <span>{dayNumber}</span>
              {marked > 0 ? (
                <span className="absolute bottom-1.5 flex gap-0.5">
                  {Array.from({ length: Math.min(marked, 3) }).map((_, dot) => (
                    <span
                      key={dot}
                      className={`size-1 rounded-full ${isSelected ? "bg-white/80" : "bg-good"}`}
                    />
                  ))}
                </span>
              ) : null}
            </button>
          );
        })}
      </div>

      <p className="mt-3 text-[11px] leading-relaxed text-muted">
        Точка под числом значит, что в этот день отмечена хотя бы одна привычка. Отметки относятся
        к выбранному дню.
      </p>
    </Tile>
  );
}
