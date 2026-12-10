"use client";

import { useMemo, useState } from "react";
import { Tile } from "./Tile";
import { addDays, formatShortDate, isFuture, plural, todayISO } from "@/lib/date";
import type { Habit } from "@/lib/types";

const EMOJI = ["🌱", "💪", "📚", "🧘", "💧", "🛠", "🎧", "🌙"];

type Props = {
  habits: Habit[];
  done: Record<string, string[]>;
  selectedDate: string;
  onToggle: (habitId: string, date: string) => void;
  onAdd: (title: string, emoji: string) => void;
  onRemove: (habitId: string) => void;
};

function streakFor(dates: string[], fromDate: string): number {
  const set = new Set(dates);
  let cursor = set.has(fromDate) ? fromDate : addDays(fromDate, -1);
  let streak = 0;
  while (set.has(cursor)) {
    streak += 1;
    cursor = addDays(cursor, -1);
  }
  return streak;
}

export function HabitsTile({ habits, done, selectedDate, onToggle, onAdd, onRemove }: Props) {
  const [title, setTitle] = useState("");
  const [emoji, setEmoji] = useState(EMOJI[0]);
  const future = isFuture(selectedDate);
  const lastSeven = useMemo(
    () => Array.from({ length: 7 }, (_, index) => addDays(selectedDate, index - 6)),
    [selectedDate],
  );

  function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!title.trim()) return;
    onAdd(title, emoji);
    setTitle("");
  }

  return (
    <Tile
      title="Привычки"
      hint={`Отметки на ${formatShortDate(selectedDate)}`}
      className="lg:col-span-3"
    >
      {habits.length === 0 ? (
        <p className="rounded-xl border border-dashed border-line px-3 py-6 text-center text-xs text-muted">
          Пока пусто. Добавьте первую привычку, например «10 минут растяжки».
        </p>
      ) : (
        <ul className="space-y-2">
          {habits.map((habit) => {
            const dates = done[habit.id] ?? [];
            const isDone = dates.includes(selectedDate);
            const streak = streakFor(dates, selectedDate);
            return (
              <li key={habit.id} className="rounded-xl border border-line px-3 py-2.5">
                <div className="flex items-start gap-2">
                  <button
                    type="button"
                    aria-pressed={isDone}
                    aria-label={isDone ? `Снять отметку: ${habit.title}` : `Отметить: ${habit.title}`}
                    disabled={future}
                    onClick={() => onToggle(habit.id, selectedDate)}
                    className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border text-[11px] transition ${
                      isDone
                        ? "border-good bg-good text-white"
                        : "border-line text-transparent hover:border-good"
                    } ${future ? "cursor-not-allowed opacity-40" : ""}`}
                  >
                    ✓
                  </button>
                  <div className="min-w-0 flex-1">
                    <p className={`text-[13px] leading-snug ${isDone ? "text-muted line-through" : ""}`}>
                      <span className="mr-1">{habit.emoji}</span>
                      {habit.title}
                    </p>
                    <div className="mt-1.5 flex items-center gap-1">
                      {lastSeven.map((date) => (
                        <span
                          key={date}
                          title={`${formatShortDate(date)}${dates.includes(date) ? " — отмечено" : ""}`}
                          className={`h-1.5 w-2.5 shrink-0 rounded-full ${dates.includes(date) ? "bg-good" : "bg-line"}`}
                        />
                      ))}
                      <span className="ml-1 whitespace-nowrap text-[10px] text-muted">
                        {streak > 0 ? `${streak} ${plural(streak, ["день", "дня", "дней"])}` : "нет серии"}
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onRemove(habit.id)}
                    aria-label={`Удалить привычку: ${habit.title}`}
                    className="text-xs text-muted transition hover:text-red-600"
                  >
                    ✕
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {future ? (
        <p className="mt-3 rounded-lg bg-warmSoft px-3 py-2 text-[11px] leading-relaxed text-warm">
          День ещё не наступил. Отметки доступны только для сегодняшнего и прошлых дней.
        </p>
      ) : null}

      <form onSubmit={submit} className="mt-3 space-y-2">
        <div className="flex gap-1">
          {EMOJI.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setEmoji(item)}
              aria-pressed={emoji === item}
              className={`flex h-7 w-7 items-center justify-center rounded-lg border text-sm transition ${
                emoji === item ? "border-accent bg-accentSoft" : "border-line hover:bg-paper"
              }`}
            >
              {item}
            </button>
          ))}
        </div>
        <div className="flex gap-2">
          <input
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="Новая привычка"
            maxLength={60}
            className="min-w-0 flex-1 rounded-xl border border-line bg-white px-3 py-2 text-sm outline-none focus:border-accent"
          />
          <button
            type="submit"
            className="rounded-xl bg-accent px-3 py-2 text-sm font-medium text-white transition hover:opacity-90"
          >
            +
          </button>
        </div>
      </form>
    </Tile>
  );
}
