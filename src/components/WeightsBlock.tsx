"use client";

import { Block } from "./Block";
import { formatWeight, type Board } from "@/lib/useBoard";

const SIGNALS = [
  ["interestWeight", "Интерес", 2, "Сколько даёт совпадение с вашим интересом"],
  ["topicFeedbackWeight", "Отметки по теме", 1.5, "Вес ваших «интересно» и «не интересно» внутри темы"],
  ["sourceFeedbackWeight", "Источник", 1, "Поправка за отношение к конкретному изданию"],
  ["recencyWeight", "Свежесть", 2, "Максимальная надбавка за свежую публикацию"],
] as const;

export function WeightsBlock({ board }: { board: Board }) {
  const { state, change, topics, sources } = board;

  return (
    <Block title="Как устроена подборка" note="Четыре сигнала и их вес">
      {change.changed ? (
        <p className="ga-moved ga-moved-quiet">
          <span className="ga-num">{change.up}</span> вверх, <span className="ga-num">{change.down}</span> вниз после
          вашего действия
        </p>
      ) : null}

      <div className="ga-signals">
        {SIGNALS.map(([key, label, max, hint]) => (
          <label key={key} className="ga-signal">
            <span>
              {label}
              <b>{state.adaptation[key].toFixed(1).replace(".", ",")}</b>
            </span>
            <input
              type="range"
              min={0}
              max={max}
              step={0.1}
              value={state.adaptation[key]}
              aria-label={label}
              title={hint}
              onChange={(event) => board.setAdaptation({ [key]: Number(event.target.value) })}
              style={{
                backgroundImage: `linear-gradient(to right, var(--ga-ink) ${
                  (state.adaptation[key] / max) * 100
                }%, var(--ga-rule-soft) ${(state.adaptation[key] / max) * 100}%)`,
              }}
            />
            <span className="ga-signal-hint">{hint}</span>
          </label>
        ))}
      </div>

      <p className="ga-kicker ga-kicker-quiet">Ваши отметки по темам</p>
      {topics.length === 0 ? (
        <p className="ga-note">Пока нет отметок. Нажмите «Интересно» на паре новостей.</p>
      ) : (
        <dl className="ga-ledger">
          {topics.map((stat) => (
            <div key={stat.key} className="ga-ledger-row">
              <dt>{stat.label}</dt>
              <span className="ga-leader" aria-hidden />
              <dd>
                {stat.likes}/{stat.dislikes} {formatWeight(stat.weight)}
              </dd>
            </div>
          ))}
        </dl>
      )}

      <p className="ga-kicker ga-kicker-quiet">По изданиям</p>
      {sources.length === 0 ? (
        <p className="ga-note">Отметки по изданиям появятся вместе с первыми оценками.</p>
      ) : (
        <dl className="ga-ledger">
          {sources.map((stat) => (
            <div key={stat.key} className="ga-ledger-row">
              <dt>{stat.label}</dt>
              <span className="ga-leader" aria-hidden />
              <dd>
                {stat.likes}/{stat.dislikes} {formatWeight(stat.weight)}
              </dd>
            </div>
          ))}
        </dl>
      )}

      <p className="ga-rules">
        Отметки по теме считаются как «интересно минус не интересно», но не больше трёх в каждую сторону. Свежесть
        падает линейно: полный вес в момент публикации, ноль через двое суток.
      </p>

      <div className="ga-actions">
        <button type="button" className="ga-link" onClick={board.resetAdaptation}>
          Сбросить веса
        </button>
        <button type="button" className="ga-link" onClick={board.clearVotes} disabled={board.voteCount === 0}>
          Очистить отметки ({board.voteCount})
        </button>
        <button type="button" className="ga-link ga-link-danger" onClick={board.resetAll}>
          Сбросить всё
        </button>
      </div>
    </Block>
  );
}
