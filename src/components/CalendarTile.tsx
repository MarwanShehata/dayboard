"use client";

import { useMemo, useState } from "react";
import { Tile } from "./Tile";
import { addDays, formatMonthYear, formatShortDate, monthGrid, parseISODate, todayISO } from "@/lib/date";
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

  return (
    <Tile
      title="Календарь"
      hint={`Выбранный день: ${formatShortDate(selectedDate)}`}
      className="lg:col-span-5"
      action={
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => shiftMonth(-1)}
            aria-label="Предыдущий месяц"
            className="h-7 w-7 rounded-lg border border-line text-muted transition hover:bg-paper hover:text-ink"
          >
            ‹
          </button>
          <button
            type="button"
            onClick={() => shiftMonth(1)}
            aria-label="Следующий месяц"
            className="h-7 w-7 rounded-lg border border-line text-muted transition hover:bg-paper hover:text-ink"
          >
            ›
          </button>
        </div>
      }
    >
      <div className="mb-2 flex items-center justify-between">
        <p className="text-sm font-medium capitalize">{formatMonthYear(view.year, view.month)}</p>
        <button
          type="button"
          onClick={() => {
            onSelect(today);
            const parsed = parseISODate(today);
            setView({ year: parsed.getFullYear(), month: parsed.getMonth() });
          }}
          className="rounded-lg border border-line px-2 py-1 text-xs font-medium text-muted transition hover:bg-paper hover:text-ink"
        >
          Сегодня
        </button>
      </div>

      <div className="grid grid-cols-7 gap-1 text-center text-[11px] text-muted">
        {WEEKDAYS.map((day) => (
          <span key={day}>{day}</span>
        ))}
      </div>

      <div className="mt-1 grid grid-cols-7 gap-1">
        {cells.map((iso, index) => {
          if (!iso) return <span key={`empty-${index}`} className="h-9 rounded-lg" />;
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
              className={`relative flex h-9 flex-col items-center justify-center rounded-lg text-sm transition ${
                isSelected
                  ? "bg-accent text-white"
                  : isFuture
                    ? "text-muted/60 hover:bg-paper"
                    : "text-ink hover:bg-paper"
              } ${isToday && !isSelected ? "ring-1 ring-inset ring-accent/50" : ""}`}
            >
              <span className={isToday ? "font-semibold" : ""}>{dayNumber}</span>
              {marked > 0 ? (
                <span className="absolute bottom-1 flex gap-0.5">
                  {Array.from({ length: Math.min(marked, 3) }).map((_, dot) => (
                    <span
                      key={dot}
                      className={`h-1 w-1 rounded-full ${isSelected ? "bg-white/80" : "bg-good"}`}
                    />
                  ))}
                </span>
              ) : null}
            </button>
          );
        })}
      </div>

      <p className="mt-3 text-xs text-muted">
        Точка под числом значит, что в этот день отмечена хотя бы одна привычка. Отметки
        относятся к выбранному дню.
      </p>
    </Tile>
  );
}
