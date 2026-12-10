"use client";

import { useState } from "react";
import { Tile } from "./Tile";
import { InterestPicker } from "./InterestPicker";
import { TOPICS, type Topic } from "@/lib/topics";
import { ageOn, formatLongDate, isValidISODate, parseISODate, plural, todayISO } from "@/lib/date";
import { zodiacFor } from "@/lib/zodiac";
import type { Profile } from "@/lib/types";

type Props = {
  profile: Profile;
  onSave: (input: { name: string; birthDate: string; interests: Topic[] }) => void;
};

const FIELD =
  "mt-1 w-full rounded-control bg-card px-3 py-2 text-[13px] hairline transition-[box-shadow] duration-150 ease-out focus:shadow-[inset_0_0_0_1px_rgba(75,58,209,0.45),0_0_0_3px_rgba(75,58,209,0.14)]";

export function validateBirthDate(value: string): string | null {
  if (!value) return "Укажите дату рождения.";
  if (!isValidISODate(value)) return "Дата выглядит неверно. Формат: день, месяц, год.";
  const age = ageOn(value, todayISO());
  if (parseISODate(value).getTime() > Date.now()) return "Дата рождения не может быть в будущем.";
  if (age > 120) return "Проверьте год: получается больше 120 лет.";
  if (age < 5) return "Проверьте год: возраст меньше пяти лет.";
  return null;
}

export function ProfileTile({ profile, onSave }: Props) {
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(profile.name);
  const [birthDate, setBirthDate] = useState(profile.birthDate);
  const [interests, setInterests] = useState<Topic[]>(profile.interests);
  const [error, setError] = useState<string | null>(null);

  const age = ageOn(profile.birthDate, todayISO());
  const sign = zodiacFor(profile.birthDate);

  function startEditing() {
    setName(profile.name);
    setBirthDate(profile.birthDate);
    setInterests(profile.interests);
    setError(null);
    setEditing(true);
  }

  function save() {
    const problem = validateBirthDate(birthDate);
    if (problem) {
      setError(problem);
      return;
    }
    if (interests.length === 0) {
      setError("Выберите хотя бы один интерес, иначе подборка будет случайной.");
      return;
    }
    onSave({ name, birthDate, interests });
    setEditing(false);
  }

  if (editing) {
    return (
      <Tile title="Профиль" hint="Дата рождения и интересы" className="lg:col-span-4">
        <div className="space-y-3">
          <label className="block">
            <span className="text-[12px] text-muted">Как обращаться</span>
            <input
              className={FIELD}
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Имя"
            />
          </label>
          <label className="block">
            <span className="text-[12px] text-muted">Дата рождения</span>
            <input
              type="date"
              className={FIELD}
              value={birthDate}
              max={todayISO()}
              onChange={(event) => setBirthDate(event.target.value)}
            />
          </label>
          {error ? (
            <p className="rounded-control bg-badSoft px-3 py-2 text-[11.5px] leading-snug text-bad">{error}</p>
          ) : null}
          <div>
            <span className="text-[12px] text-muted">Интересы</span>
            <div className="mt-2">
              <InterestPicker value={interests} onChange={setInterests} />
            </div>
          </div>
          <div className="flex gap-2 pt-1">
            <button
              type="button"
              onClick={save}
              className="press inline-flex items-center rounded-control bg-accent px-3 py-2 text-[13px] font-medium text-white hover:bg-accent/90"
            >
              Сохранить
            </button>
            <button
              type="button"
              onClick={() => setEditing(false)}
              className="press inline-flex items-center rounded-control px-3 py-2 text-[13px] font-medium text-muted hairline hover:bg-paper hover:text-ink"
            >
              Отмена
            </button>
          </div>
        </div>
      </Tile>
    );
  }

  return (
    <Tile
      title="Профиль"
      action={
        <button
          type="button"
          onClick={startEditing}
          className="press -mr-1 -mt-1 rounded-control px-2.5 py-1.5 text-[12px] font-medium text-muted hover:bg-paper hover:text-ink"
        >
          Изменить
        </button>
      }
      className="flex flex-col lg:col-span-4"
    >
      <p className="text-[19px] font-semibold leading-tight tracking-[-0.01em]">
        {profile.name ? profile.name : "Без имени"}
      </p>
      <p className="mt-1 text-[12.5px] text-muted">
        <span className="tabular-nums">{age}</span> {plural(age, ["год", "года", "лет"])}
        <span className="mx-1.5 text-line">·</span>
        {formatLongDate(profile.birthDate)}
      </p>

      <div className="mt-4 flex items-center gap-3">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-accentSoft text-[15px] leading-none text-accent">
          {sign.symbol}
        </span>
        <div className="min-w-0">
          <p className="text-[13px] font-medium leading-tight">{sign.name}</p>
          <p className="mt-0.5 text-[11.5px] text-muted">Стихия: {sign.element.toLowerCase()}</p>
        </div>
      </div>

      <div className="mt-auto border-t border-line/70 pt-3.5">
        <p className="text-[12px] text-muted">Интересы</p>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {profile.interests.map((topic) => (
            <span
              key={topic}
              className="inline-flex items-center rounded-full bg-paper px-2.5 py-1 text-[11.5px] font-medium text-ink/80 hairline-soft"
            >
              {TOPICS[topic].label}
            </span>
          ))}
        </div>
      </div>
    </Tile>
  );
}
