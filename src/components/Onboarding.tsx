"use client";

import { useState } from "react";
import { InterestPicker } from "./InterestPicker";
import { validateBirthDate } from "./ProfileTile";
import type { Topic } from "@/lib/topics";
import { todayISO } from "@/lib/date";

type Props = {
  onSave: (input: { name: string; birthDate: string; interests: Topic[] }) => void;
};

const FIELD =
  "mt-1.5 w-full rounded-control bg-card px-3 py-2.5 text-[13px] hairline transition-[box-shadow] duration-150 ease-out placeholder:text-faint focus:shadow-[inset_0_0_0_1px_rgba(75,58,209,0.45),0_0_0_3px_rgba(75,58,209,0.14)]";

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
    <section className="enter rounded-tile bg-card p-6 shadow-tile lg:p-8">
      <div className="grid gap-8 lg:grid-cols-[1.05fr_1fr] lg:items-center lg:gap-12">
        <div>
          <h1 className="text-[26px] font-semibold leading-[1.12] tracking-[-0.02em] lg:text-[32px]">
            Соберите свой день на одной странице
          </h1>
          <p className="mt-3 max-w-md text-[13px] leading-relaxed text-muted">
            Дата рождения нужна для возраста, знака зодиака и гороскопа. Интересы задают, какие
            новости поднимаются наверх. Всё остальное появится после первого шага.
          </p>
          <ul className="mt-6 space-y-3">
            {[
              "Привычки и календарь с отметками по дням.",
              "Новости с реальных источников и объяснением порядка.",
              "Гороскоп, карта дня и кубик, если захочется отвлечься.",
            ].map((item, index) => (
              <li key={item} className="flex items-start gap-3 text-[12.5px] leading-relaxed text-muted">
                <span className="mt-[1px] flex size-5 shrink-0 items-center justify-center rounded-full bg-paper text-[10.5px] font-semibold tabular-nums text-ink hairline-soft">
                  {index + 1}
                </span>
                {item}
              </li>
            ))}
          </ul>
        </div>

        <form onSubmit={submit} className="space-y-4 rounded-panel bg-paper/60 p-4 lg:p-5">
          <label className="block">
            <span className="text-[12px] text-muted">Как к вам обращаться</span>
            <input
              className={FIELD}
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Имя (можно пропустить)"
            />
          </label>

          <label className="block">
            <span className="text-[12px] text-muted">Дата рождения</span>
            <input
              type="date"
              required
              max={todayISO()}
              className={FIELD}
              value={birthDate}
              onChange={(event) => {
                setBirthDate(event.target.value);
                setError(null);
              }}
            />
          </label>

          <div>
            <span className="text-[12px] text-muted">Что вам интересно</span>
            <div className="mt-2">
              <InterestPicker value={interests} onChange={setInterests} />
            </div>
          </div>

          {error ? (
            <p className="rounded-control bg-badSoft px-3 py-2 text-[11.5px] leading-snug text-bad">{error}</p>
          ) : null}

          <button
            type="submit"
            className="press w-full rounded-control bg-accent px-4 py-2.5 text-[13px] font-semibold text-white hover:bg-accent/90"
          >
            Открыть мой день
          </button>
          <p className="text-[11px] leading-relaxed text-muted">
            Данные хранятся только в этом браузере, на сервер ничего не уходит.
          </p>
        </form>
      </div>
    </section>
  );
}
