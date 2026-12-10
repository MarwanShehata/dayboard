"use client";

import { Tile } from "./Tile";
import type { Adaptation, OrderChange, Stat, VoteMap } from "@/lib/ranking";

type Props = {
  adaptation: Adaptation;
  votes: VoteMap;
  topicStats: Stat[];
  sourceStats: Stat[];
  change: OrderChange;
  onSet: (patch: Partial<Adaptation>) => void;
  onResetParams: () => void;
  onClearVotes: () => void;
  onResetAll: () => void;
};

const SIGNALS: { key: keyof Adaptation; label: string; hint: string; max: number }[] = [
  { key: "interestWeight", label: "Интерес", hint: "Сколько даёт совпадение с вашим интересом", max: 2 },
  { key: "topicFeedbackWeight", label: "Отметки по теме", hint: "Вес ваших «интересно» и «не интересно» внутри темы", max: 1.5 },
  { key: "sourceFeedbackWeight", label: "Источник", hint: "Поправка за отношение к конкретному изданию", max: 1 },
  { key: "recencyWeight", label: "Свежесть", hint: "Максимальная надбавка за свежую публикацию", max: 2 },
];

/** The filled part of the track shows where the value sits without a second element. */
function trackFill(value: number, max: number): string {
  const percent = Math.round((value / max) * 100);
  return `linear-gradient(to right, #4b3ad1 0%, #4b3ad1 ${percent}%, #e4dfd5 ${percent}%, #e4dfd5 100%)`;
}

function StatList({ stats, empty }: { stats: Stat[]; empty: string }) {
  if (stats.length === 0) return <p className="mt-2 text-[11.5px] leading-relaxed text-muted">{empty}</p>;

  return (
    <ul className="mt-2 divide-y divide-line/60">
      {stats.map((stat) => (
        <li key={stat.key} className="flex items-baseline justify-between gap-2 py-1.5 text-[11.5px]">
          <span className="min-w-0 truncate">{stat.label}</span>
          <span className="shrink-0 font-mono text-[11px] tabular-nums text-muted">
            {stat.likes}/{stat.dislikes}
            <span className={`ml-2 ${stat.weight >= 0 ? "text-good" : "text-bad"}`}>
              {stat.weight >= 0 ? "+" : ""}
              {stat.weight.toFixed(2)}
            </span>
          </span>
        </li>
      ))}
    </ul>
  );
}

export function AdaptationTile({
  adaptation,
  votes,
  topicStats,
  sourceStats,
  change,
  onSet,
  onResetParams,
  onClearVotes,
  onResetAll,
}: Props) {
  const voteCount = Object.keys(votes).length;

  return (
    <Tile
      title="Как устроена подборка"
      hint="Четыре сигнала, их веса и что изменилось после ваших действий"
      className="lg:col-span-12"
      tone="flat"
    >
      {change.changed ? (
        <div className="mb-4 rounded-panel bg-accentSoft/70 px-3 py-2.5">
          <p className="text-[12px] font-medium text-accent">
            Первая десятка пересчитана: <span className="tabular-nums">{change.up}</span> вверх,{" "}
            <span className="tabular-nums">{change.down}</span> вниз
          </p>
          {change.examples.length > 0 ? (
            <ul className="mt-1 space-y-0.5">
              {change.examples.map((example) => (
                <li key={example.title} className="truncate text-[11px] leading-relaxed text-muted">
                  «{example.title}»: <span className="tabular-nums">{example.from}</span> →{" "}
                  <span className="tabular-nums">{example.to}</span>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-3">
        <div>
          <p className="text-[11.5px] leading-relaxed text-muted">
            Каждая статья получает вес из четырёх сигналов. Ниже видно, сколько даёт каждый, и эти
            числа можно менять, чтобы посмотреть, как поедет порядок.
          </p>
          <div className="mt-3 space-y-3.5">
            {SIGNALS.map((signal) => (
              <label key={signal.key} className="block">
                <span className="flex items-baseline justify-between text-[12px] font-medium">
                  {signal.label}
                  <span className="font-mono text-[11px] font-normal tabular-nums text-muted">
                    {adaptation[signal.key].toFixed(1)}
                  </span>
                </span>
                <input
                  type="range"
                  min={0}
                  max={signal.max}
                  step={0.1}
                  value={adaptation[signal.key]}
                  onChange={(event) => onSet({ [signal.key]: Number(event.target.value) })}
                  className="mt-1"
                  style={{ backgroundImage: trackFill(adaptation[signal.key], signal.max) }}
                  aria-label={signal.label}
                />
                <span className="text-[11px] leading-relaxed text-muted">{signal.hint}</span>
              </label>
            ))}
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={onResetParams}
              className="press rounded-control px-2.5 py-1.5 text-[11.5px] font-medium text-muted hairline hover:bg-card hover:text-ink"
            >
              Сбросить веса
            </button>
            <button
              type="button"
              onClick={onClearVotes}
              disabled={voteCount === 0}
              className="press rounded-control px-2.5 py-1.5 text-[11.5px] font-medium text-muted hairline hover:bg-card hover:text-ink disabled:opacity-40"
            >
              Очистить отметки (<span className="tabular-nums">{voteCount}</span>)
            </button>
            <button
              type="button"
              onClick={onResetAll}
              className="press rounded-control px-2.5 py-1.5 text-[11.5px] font-medium text-bad shadow-[inset_0_0_0_1px_rgba(163,49,31,0.25)] hover:bg-badSoft"
            >
              Сбросить всё
            </button>
          </div>
        </div>

        <div>
          <p className="text-[12px] font-medium text-ink">Ваши отметки по темам</p>
          <StatList
            stats={topicStats}
            empty="Пока нет отметок. Нажмите «Интересно» на паре новостей, и здесь появятся веса."
          />

          <p className="mt-4 text-[12px] font-medium text-ink">По источникам</p>
          <StatList stats={sourceStats} empty="Отметки по изданиям появятся вместе с первыми оценками." />
        </div>

        <div>
          <p className="text-[12px] font-medium text-ink">Правила</p>
          <ul className="mt-2 space-y-2 text-[11.5px] leading-relaxed text-muted">
            <li>
              Отметки по теме считаются как «интересно минус не интересно», но не больше трёх в
              каждую сторону. Так одна случайная оценка не переворачивает весь список.
            </li>
            <li>Свежесть падает линейно: полный вес в момент публикации, ноль через двое суток.</li>
            <li>
              Изменение интересов пересчитывает всё сразу. Панель выше показывает, какие статьи
              поднялись или опустились после вашего действия.
            </li>
            <li>
              Профиль, привычки, отметки и веса лежат в localStorage этого браузера. «Сбросить всё»
              стирает их и возвращает страницу к первому запуску.
            </li>
          </ul>
        </div>
      </div>
    </Tile>
  );
}
