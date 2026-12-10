"use client";

import { TOPICS, TOPIC_IDS, type Topic } from "@/lib/topics";

type Props = {
  value: Topic[];
  onChange: (topics: Topic[]) => void;
  max?: number;
};

/** Interests are set as stamps: one row of small labels, filled when chosen. */
export function InterestPicker({ value, onChange, max = 8 }: Props) {
  const full = value.length >= max;

  function toggle(topic: Topic) {
    if (value.includes(topic)) {
      onChange(value.filter((item) => item !== topic));
      return;
    }
    if (full) return;
    onChange([...value, topic]);
  }

  return (
    <div>
      <div className="ga-chips">
        {TOPIC_IDS.map((topic) => {
          const active = value.includes(topic);
          return (
            <button
              key={topic}
              type="button"
              aria-pressed={active}
              onClick={() => toggle(topic)}
              className={`ga-chip ${active ? "is-on" : ""} ${!active && full ? "is-full" : ""}`}
            >
              {TOPICS[topic].label}
            </button>
          );
        })}
      </div>
      <p className="ga-note">
        Выбрано <span className="ga-num">{value.length}</span> из <span className="ga-num">{max}</span>. Интересы
        задают базовый вес темы в подборке новостей.
      </p>
    </div>
  );
}
