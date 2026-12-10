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
    >
      {change.changed ? (
        <div className="mb-4 rounded-xl border border-accent/20 bg-accentSoft/60 px-3 py-2.5">
          <p className="text-xs font-semibold text-accent">
            Первая десятка пересчитана: {change.up} вверх, {change.down} вниз
          </p>
          {change.examples.length > 0 ? (
            <ul className="mt-1 space-y-0.5">
              {change.examples.map((example) => (
                <li key={example.title} className="truncate text-[11px] text-muted">
                  «{example.title}»: {example.from} → {example.to}
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-3">
        <div>
          <p className="text-xs leading-relaxed text-muted">
            Каждая статья получает вес из четырёх сигналов. Ниже видно, сколько даёт каждый,
            и эти числа можно менять, чтобы посмотреть, как поедет порядок.
          </p>
          <div className="mt-3 space-y-3">
            {SIGNALS.map((signal) => (
              <label key={signal.key} className="block">
                <span className="flex items-baseline justify-between text-xs font-medium">
                  {signal.label}
                  <span className="font-mono text-muted">{adaptation[signal.key].toFixed(1)}</span>
                </span>
                <input
                  type="range"
                  min={0}
                  max={signal.max}
                  step={0.1}
                  value={adaptation[signal.key]}
                  onChange={(event) => onSet({ [signal.key]: Number(event.target.value) })}
                  className="mt-1 w-full accent-[#4b3ad1]"
                  aria-label={signal.label}
                />
                <span className="text-[11px] text-muted">{signal.hint}</span>
              </label>
            ))}
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={onResetParams}
              className="rounded-lg border border-line px-2.5 py-1.5 text-xs font-medium text-muted transition hover:bg-paper hover:text-ink"
            >
              Сбросить веса
            </button>
            <button
              type="button"
              onClick={onClearVotes}
              disabled={voteCount === 0}
              className="rounded-lg border border-line px-2.5 py-1.5 text-xs font-medium text-muted transition hover:bg-paper hover:text-ink disabled:opacity-40"
            >
              Очистить отметки ({voteCount})
            </button>
            <button
              type="button"
              onClick={onResetAll}
              className="rounded-lg border border-red-200 px-2.5 py-1.5 text-xs font-medium text-red-700 transition hover:bg-red-50"
            >
              Сбросить всё
            </button>
          </div>
        </div>

        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-muted">
            Ваши отметки по темам
          </p>
          {topicStats.length === 0 ? (
            <p className="mt-2 text-xs text-muted">
              Пока нет отметок. Нажмите «Интересно» на паре новостей, и здесь появятся веса.
            </p>
          ) : (
            <ul className="mt-2 space-y-1.5">
              {topicStats.map((stat) => (
                <li key={stat.key} className="flex items-center justify-between gap-2 text-xs">
                  <span className="truncate">{stat.label}</span>
                  <span className="shrink-0 font-mono text-muted">
                    {stat.likes}/{stat.dislikes}
                    <span className={`ml-2 ${stat.weight >= 0 ? "text-good" : "text-red-600"}`}>
                      {stat.weight >= 0 ? "+" : ""}
                      {stat.weight.toFixed(2)}
                    </span>
                  </span>
                </li>
              ))}
            </ul>
          )}

          <p className="mt-4 text-[11px] font-semibold uppercase tracking-[0.1em] text-muted">
            По источникам
          </p>
          {sourceStats.length === 0 ? (
            <p className="mt-2 text-xs text-muted">Отметки по изданиям появятся вместе с первыми оценками.</p>
          ) : (
            <ul className="mt-2 space-y-1.5">
              {sourceStats.map((stat) => (
                <li key={stat.key} className="flex items-center justify-between gap-2 text-xs">
                  <span className="truncate">{stat.label}</span>
                  <span className="shrink-0 font-mono text-muted">
                    {stat.likes}/{stat.dislikes}
                    <span className={`ml-2 ${stat.weight >= 0 ? "text-good" : "text-red-600"}`}>
                      {stat.weight >= 0 ? "+" : ""}
                      {stat.weight.toFixed(2)}
                    </span>
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="text-xs leading-relaxed text-muted">
          <p className="text-[11px] font-semibold uppercase tracking-[0.1em]">Правила</p>
          <ul className="mt-2 space-y-2">
            <li>
              Отметки по теме считаются как «интересно минус не интересно», но не больше трёх
              в каждую сторону. Так одна случайная оценка не переворачивает весь список.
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
