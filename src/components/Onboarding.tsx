"use client";

import { useState } from "react";
import { InterestPicker } from "./InterestPicker";
import { validateBirthDate } from "./ProfileTile";
import type { Topic } from "@/lib/topics";
import { todayISO } from "@/lib/date";

type Props = {
  onSave: (input: { name: string; birthDate: string; interests: Topic[] }) => void;
};

export function Onboarding({ onSave }: Props) {
  const [name, setName] = useState("");
  const [birthDate, setBirthDate] = useState("");
  const [interests, setInterests] = useState<Topic[]>(["tech", "ai", "science"]);
  const [error, setError] = useState<string | null>(null);

  function submit(event: React.FormEvent) {
    event.preventDefault();
    const problem = validateBirthDate(birthDate);
    if (problem) {
      setError(problem);
      return;
    }
    if (interests.length === 0) {
      setError("Выберите хотя бы один интерес.");
      return;
    }
    onSave({ name, birthDate, interests });
  }

  return (
    <section className="rounded-tile border border-line bg-card p-6 shadow-tile lg:p-8">
      <div className="grid gap-8 lg:grid-cols-[1.1fr_1fr]">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-accent">Первый запуск</p>
          <h1 className="mt-2 text-2xl font-semibold leading-tight lg:text-3xl">
            Соберите свой день на одной странице
          </h1>
          <p className="mt-3 max-w-md text-sm leading-relaxed text-muted">
            Дата рождения нужна для возраста, знака зодиака и гороскопа. Интересы задают,
            какие новости поднимаются наверх. Всё остальное появится после первого шага.
          </p>
          <ul className="mt-5 space-y-2 text-sm text-muted">
            <li className="flex gap-2">
              <span className="text-accent">1</span> Привычки и календарь с отметками по дням.
            </li>
            <li className="flex gap-2">
              <span className="text-accent">2</span> Новости с реальных источников и объяснением порядка.
            </li>
            <li className="flex gap-2">
              <span className="text-accent">3</span> Гороскоп, карта дня и кубик, если захочется отвлечься.
            </li>
          </ul>
        </div>

        <form onSubmit={submit} className="space-y-4">
          <label className="block">
            <span className="text-xs font-medium text-muted">Как к вам обращаться</span>
            <input
              className="mt-1 w-full rounded-xl border border-line bg-white px-3 py-2 text-sm outline-none focus:border-accent"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Имя (можно пропустить)"
            />
          </label>

          <label className="block">
            <span className="text-xs font-medium text-muted">Дата рождения</span>
            <input
              type="date"
              required
              max={todayISO()}
              className="mt-1 w-full rounded-xl border border-line bg-white px-3 py-2 text-sm outline-none focus:border-accent"
              value={birthDate}
              onChange={(event) => {
                setBirthDate(event.target.value);
                setError(null);
              }}
            />
          </label>

          <div>
            <span className="text-xs font-medium text-muted">Что вам интересно</span>
            <div className="mt-2">
              <InterestPicker value={interests} onChange={setInterests} />
            </div>
          </div>

          {error ? <p className="rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700">{error}</p> : null}

          <button
            type="submit"
            className="w-full rounded-xl bg-accent px-4 py-2.5 text-sm font-semibold text-white transition hover:opacity-90"
          >
            Открыть мой день
          </button>
          <p className="text-xs leading-relaxed text-muted">
            Данные хранятся только в этом браузере, на сервер ничего не уходит.
          </p>
        </form>
      </div>
    </section>
  );
}
