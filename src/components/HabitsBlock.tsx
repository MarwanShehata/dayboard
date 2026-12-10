"use client";

import { useState } from "react";
import { Block } from "./Block";
import { CheckIcon, CloseIcon, PlusIcon } from "./icons";
import { addDays, formatShortDate, isFuture, plural } from "@/lib/date";
import type { Board } from "@/lib/useBoard";

const EMOJI = ["🌱", "💪", "📚", "🧘", "💧", "🛠", "🎧", "🌙"];

export function HabitsBlock({ board }: { board: Board }) {
  const { state, day } = board;
  const [title, setTitle] = useState("");
  const [emoji, setEmoji] = useState(EMOJI[0]);
  const future = isFuture(day);

  function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!title.trim()) return;
    board.addHabit(title, emoji);
    setTitle("");
  }

  return (
    <Block title="Привычки" note={`Отметки на ${formatShortDate(day)}`}>
      {state.habits.length === 0 ? (
        <p className="ga-note">Пока пусто. Добавьте первую привычку, например «10 минут растяжки».</p>
      ) : (
        <ul className="ga-habits">
          {state.habits.map((habit) => {
            const dates = state.done[habit.id] ?? [];
            const isDone = dates.includes(day);
            let streak = 0;
            let cursor = isDone ? day : addDays(day, -1);
            while (dates.includes(cursor)) {
              streak += 1;
              cursor = addDays(cursor, -1);
            }
            return (
              <li key={habit.id} className={isDone ? "is-done" : ""}>
                <button
                  type="button"
                  className="ga-check"
                  aria-pressed={isDone}
                  aria-label={isDone ? `Снять отметку: ${habit.title}` : `Отметить: ${habit.title}`}
                  disabled={future}
                  onClick={() => board.toggleHabit(habit.id, day)}
                >
                  {isDone ? <CheckIcon size={11} strokeWidth={2.4} /> : null}
                </button>
                <div className="ga-habit-body">
                  <p className="ga-habit-title">
                    {habit.emoji} {habit.title}
                  </p>
                  <div className="ga-week">
                    {Array.from({ length: 7 }, (_, index) => addDays(day, index - 6)).map((date) => (
                      <i
                        key={date}
                        className={dates.includes(date) ? "is-on" : ""}
                        title={`${formatShortDate(date)}${dates.includes(date) ? " — отмечено" : ""}`}
                      />
                    ))}
                    <span className="ga-streak">
                      {streak > 0 ? `${streak} ${plural(streak, ["день", "дня", "дней"])}` : "нет серии"}
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  className="ga-remove"
                  aria-label={`Удалить привычку: ${habit.title}`}
                  onClick={() => board.removeHabit(habit.id)}
                >
                  <CloseIcon size={12} />
                </button>
              </li>
            );
          })}
        </ul>
      )}

      {future ? (
        <p className="ga-note">День ещё не наступил. Отметки доступны только для сегодняшнего и прошлых дней.</p>
      ) : null}

      <form className="ga-add" onSubmit={submit}>
        <div className="ga-emojis">
          {EMOJI.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setEmoji(item)}
              aria-pressed={emoji === item}
              aria-label={`Иконка ${item}`}
              className={emoji === item ? "is-on" : ""}
            >
              {item}
            </button>
          ))}
        </div>
        <div className="ga-add-row">
          <input
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="Новая привычка"
            maxLength={60}
            aria-label="Новая привычка"
          />
          <button type="submit" aria-label="Добавить привычку">
            <PlusIcon size={14} />
          </button>
        </div>
      </form>
    </Block>
  );
}
