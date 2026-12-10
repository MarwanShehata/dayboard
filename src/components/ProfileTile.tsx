"use client";

import { useState } from "react";
import { Tile } from "./Tile";
import { InterestPicker } from "./InterestPicker";
import { TOPICS, type Topic } from "@/lib/topics";
import { ageOn, formatLongDate, isValidISODate, parseISODate, todayISO } from "@/lib/date";
import { zodiacFor } from "@/lib/zodiac";
import type { Profile } from "@/lib/types";

type Props = {
  profile: Profile;
  onSave: (input: { name: string; birthDate: string; interests: Topic[] }) => void;
};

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
            <span className="text-xs font-medium text-muted">Как обращаться</span>
            <input
              className="mt-1 w-full rounded-xl border border-line bg-white px-3 py-2 text-sm outline-none focus:border-accent"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Имя"
            />
          </label>
          <label className="block">
            <span className="text-xs font-medium text-muted">Дата рождения</span>
            <input
              type="date"
              className="mt-1 w-full rounded-xl border border-line bg-white px-3 py-2 text-sm outline-none focus:border-accent"
              value={birthDate}
              max={todayISO()}
              onChange={(event) => setBirthDate(event.target.value)}
            />
          </label>
          {error ? <p className="rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700">{error}</p> : null}
          <div>
            <span className="text-xs font-medium text-muted">Интересы</span>
            <div className="mt-2">
              <InterestPicker value={interests} onChange={setInterests} />
            </div>
          </div>
          <div className="flex gap-2 pt-1">
            <button
              type="button"
              onClick={save}
              className="inline-flex items-center rounded-xl bg-accent px-3 py-2 text-sm font-medium text-white transition hover:opacity-90"
            >
              Сохранить
            </button>
            <button
              type="button"
              onClick={() => setEditing(false)}
              className="inline-flex items-center rounded-xl border border-line px-3 py-2 text-sm font-medium transition hover:bg-paper"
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
          className="rounded-lg border border-line px-2.5 py-1 text-xs font-medium text-muted transition hover:bg-paper hover:text-ink"
        >
          Изменить
        </button>
      }
      className="lg:col-span-4"
    >
      <p className="text-xl font-semibold leading-tight">
        {profile.name ? profile.name : "Без имени"}
      </p>
      <p className="mt-1 text-sm text-muted">
        {age} {age % 10 === 1 && age % 100 !== 11 ? "год" : "лет"} · {formatLongDate(profile.birthDate)}
      </p>

      <div className="mt-4 flex items-center gap-3 rounded-xl border border-line bg-paper/60 px-3 py-2.5">
        <span className="text-2xl leading-none text-accent">{sign.symbol}</span>
        <div>
          <p className="text-sm font-medium">{sign.name}</p>
          <p className="text-xs text-muted">Стихия: {sign.element.toLowerCase()}</p>
        </div>
      </div>

      <div className="mt-4">
        <p className="text-xs font-medium text-muted">Интересы</p>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {profile.interests.map((topic) => (
            <span
              key={topic}
              className={`inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-medium ${TOPICS[topic].chip}`}
            >
              {TOPICS[topic].label}
            </span>
          ))}
        </div>
      </div>
    </Tile>
  );
}
