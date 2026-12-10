"use client";

import { useMemo, useState } from "react";
import { Tile } from "./Tile";
import { CheckIcon, CloseIcon, PlusIcon } from "./icons";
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
      className="flex flex-col lg:col-span-3"
    >
      {habits.length === 0 ? (
        <p className="rounded-panel bg-paper/80 px-3 py-6 text-center text-[11.5px] leading-relaxed text-muted">
          Пока пусто. Добавьте первую привычку, например «10 минут растяжки».
        </p>
      ) : (
        <ul className="divide-y divide-line/70">
          {habits.map((habit) => {
            const dates = done[habit.id] ?? [];
            const isDone = dates.includes(selectedDate);
            const streak = streakFor(dates, selectedDate);
            return (
              <li key={habit.id} className="flex items-start gap-2 py-2.5 first:pt-0 last:pb-0">
                <button
                  type="button"
                  aria-pressed={isDone}
                  aria-label={isDone ? `Снять отметку: ${habit.title}` : `Отметить: ${habit.title}`}
                  disabled={future}
                  onClick={() => onToggle(habit.id, selectedDate)}
                  className={`press hit-40 mt-0.5 flex size-[22px] shrink-0 items-center justify-center rounded-[6px] ${
                    isDone
                      ? "bg-good text-white"
                      : "text-transparent hairline hover:bg-paper hover:text-good/40"
                  } ${future ? "cursor-not-allowed opacity-40" : ""}`}
                >
                  <CheckIcon size={13} />
                </button>

                <div className="min-w-0 flex-1">
                  <p className={`text-[12.5px] leading-snug ${isDone ? "text-muted" : ""}`}>
                    <span className="mr-1">{habit.emoji}</span>
                    <span className={isDone ? "line-through" : ""}>{habit.title}</span>
                  </p>
                  <div className="mt-1.5 flex items-center gap-1">
                    {lastSeven.map((date) => (
                      <span
                        key={date}
                        title={`${formatShortDate(date)}${dates.includes(date) ? " — отмечено" : ""}`}
                        className={`h-1 w-2.5 shrink-0 rounded-full ${dates.includes(date) ? "bg-good" : "bg-line"}`}
                      />
                    ))}
                    <span className="ml-1 whitespace-nowrap text-[10.5px] tabular-nums text-muted">
                      {streak > 0 ? `${streak} ${plural(streak, ["день", "дня", "дней"])}` : "нет серии"}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onRemove(habit.id)}
                  aria-label={`Удалить привычку: ${habit.title}`}
                  className="press hit-40 -mr-1 flex size-6 shrink-0 items-center justify-center rounded-control text-faint hover:bg-paper hover:text-bad"
                >
                  <CloseIcon size={13} />
                </button>
              </li>
            );
          })}
        </ul>
      )}

      {future ? (
        <p className="mt-3 rounded-control bg-warmSoft px-3 py-2 text-[11px] leading-relaxed text-warm">
          День ещё не наступил. Отметки доступны только для сегодняшнего и прошлых дней.
        </p>
      ) : null}

      <form onSubmit={submit} className="mt-auto border-t border-line/70 pt-3">
        <div className="grid grid-cols-4 gap-1">
          {EMOJI.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setEmoji(item)}
              aria-pressed={emoji === item}
              aria-label={`Иконка ${item}`}
              className={`press flex h-7 items-center justify-center rounded-control text-[13px] leading-none ${
                emoji === item ? "bg-accentSoft hairline-accent" : "hover:bg-paper hairline-soft"
              }`}
            >
              {item}
            </button>
          ))}
        </div>
        <div className="mt-2 flex gap-1.5">
          <input
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="Новая привычка"
            maxLength={60}
            aria-label="Новая привычка"
            className="min-w-0 flex-1 rounded-control bg-card px-2.5 py-2 text-[12.5px] hairline transition-[box-shadow] duration-150 ease-out placeholder:text-faint focus:shadow-[inset_0_0_0_1px_rgba(75,58,209,0.45),0_0_0_3px_rgba(75,58,209,0.14)]"
          />
          <button
            type="submit"
            aria-label="Добавить привычку"
            className="press flex size-[34px] shrink-0 items-center justify-center rounded-control bg-accent text-white hover:bg-accent/90"
          >
            <PlusIcon size={16} />
          </button>
        </div>
      </form>
    </Tile>
  );
}
