"use client";

import { TOPICS, TOPIC_IDS, type Topic } from "@/lib/topics";

type Props = {
  value: Topic[];
  onChange: (topics: Topic[]) => void;
  max?: number;
};

export function InterestPicker({ value, onChange, max = 8 }: Props) {
  function toggle(topic: Topic) {
    if (value.includes(topic)) {
      onChange(value.filter((item) => item !== topic));
      return;
    }
    if (value.length >= max) return;
    onChange([...value, topic]);
  }

  const full = value.length >= max;

  return (
    <div>
      <div className="flex flex-wrap gap-1.5">
        {TOPIC_IDS.map((topic) => {
          const active = value.includes(topic);
          return (
            <button
              key={topic}
              type="button"
              aria-pressed={active}
              onClick={() => toggle(topic)}
              className={`press inline-flex items-center rounded-full px-2.5 py-1 text-[11.5px] font-medium ${
                active
                  ? "bg-accentSoft text-accent hairline-accent"
                  : "text-muted hairline-soft hover:bg-paper hover:text-ink"
              } ${!active && full ? "cursor-not-allowed opacity-40" : ""}`}
            >
              {TOPICS[topic].label}
            </button>
          );
        })}
      </div>
      <p className="mt-2 text-[11px] leading-relaxed text-muted">
        Выбрано <span className="tabular-nums">{value.length}</span> из{" "}
        <span className="tabular-nums">{max}</span>. Интересы задают базовый вес темы в подборке
        новостей.
      </p>
    </div>
  );
}
