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
              className={`inline-flex items-center rounded-full border px-3 py-1.5 text-xs font-medium transition ${
                active ? `${TOPICS[topic].chip} ring-1 ring-inset ring-current` : "border-line text-muted hover:bg-paper"
              } ${!active && value.length >= max ? "opacity-40" : ""}`}
            >
              {TOPICS[topic].label}
            </button>
          );
        })}
      </div>
      <p className="mt-2 text-xs text-muted">
        Выбрано {value.length} из {max}. Интересы задают базовый вес темы в подборке новостей.
      </p>
    </div>
  );
}
