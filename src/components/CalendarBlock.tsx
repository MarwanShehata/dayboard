"use client";

import { useMemo, useState } from "react";
import { Block } from "./Block";
import { ChevronLeftIcon, ChevronRightIcon } from "./icons";
import { capitalise, formatMonthYear, formatShortDate, monthGrid, parseISODate } from "@/lib/date";
import type { Board } from "@/lib/useBoard";

const WEEKDAYS = ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"];

export function CalendarBlock({ board }: { board: Board }) {
  const { day, today, state } = board;
  const initial = parseISODate(day);
  const [view, setView] = useState({ year: initial.getFullYear(), month: initial.getMonth() });

  const counts = useMemo(() => {
    const map = new Map<string, number>();
    for (const habit of state.habits) {
      for (const date of state.done[habit.id] ?? []) map.set(date, (map.get(date) ?? 0) + 1);
    }
    return map;
  }, [state.habits, state.done]);

  const cells = monthGrid(view.year, view.month);

  function shiftMonth(delta: number) {
    const next = new Date(view.year, view.month + delta, 1);
    setView({ year: next.getFullYear(), month: next.getMonth() });
  }

  return (
    <Block title="Календарь" note={`Выбран ${formatShortDate(day)}`}>
      <div className="ga-month">
        <button type="button" className="ga-arrow" aria-label="Предыдущий месяц" onClick={() => shiftMonth(-1)}>
          <ChevronLeftIcon size={14} />
        </button>
        <p className="ga-month-name">{capitalise(formatMonthYear(view.year, view.month))}</p>
        <button type="button" className="ga-arrow" aria-label="Следующий месяц" onClick={() => shiftMonth(1)}>
          <ChevronRightIcon size={14} />
        </button>
      </div>

      <div className="ga-weekdays">
        {WEEKDAYS.map((weekday) => (
          <span key={weekday}>{weekday}</span>
        ))}
      </div>

      <div className="ga-grid">
        {cells.map((iso, index) => {
          if (!iso) return <span key={`gap-${index}`} />;
          const marked = counts.get(iso) ?? 0;
          const isSelected = iso === day;
          const isToday = iso === today;
          return (
            <button
              key={iso}
              type="button"
              onClick={() => board.selectDate(iso)}
              aria-pressed={isSelected}
              className={`ga-cell ${isSelected ? "is-on" : ""} ${isToday ? "is-today" : ""} ${
                iso > today ? "is-future" : ""
              }`}
            >
              {Number(iso.slice(8))}
              {marked > 0 ? <i className="ga-dot" aria-hidden /> : null}
            </button>
          );
        })}
      </div>

      {day !== today ? (
        <button type="button" className="ga-link" onClick={board.backToToday}>
          Вернуться к сегодня
        </button>
      ) : null}
    </Block>
  );
}
