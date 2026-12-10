"use client";

import { useState } from "react";
import { Tile } from "./Tile";
import { TOPICS } from "@/lib/topics";
import { hoursAgoLabel } from "@/lib/date";
import type { RankedArticle, VoteMap } from "@/lib/ranking";
import type { NewsPayload } from "@/lib/types";

const VISIBLE_STEP = 8;

type Props = {
  ranked: RankedArticle[];
  payload: NewsPayload | null;
  loading: boolean;
  error: string | null;
  votes: VoteMap;
  now: number;
  onVote: (article: RankedArticle, value: 1 | -1) => void;
  onRetry: () => void;
};

function formatWeight(weight: number): string {
  const sign = weight > 0 ? "+" : "";
  return `${sign}${weight.toFixed(2)}`;
}

function Skeleton() {
  return (
    <ul className="space-y-4" aria-hidden>
      {Array.from({ length: 4 }).map((_, index) => (
        <li key={index} className="animate-pulse space-y-2 border-b border-line pb-4 last:border-0">
          <div className="h-3.5 w-4/5 rounded bg-line" />
          <div className="h-3 w-1/3 rounded bg-line/70" />
          <div className="h-3 w-1/2 rounded bg-line/50" />
        </li>
      ))}
    </ul>
  );
}

export function NewsTile({ ranked, payload, loading, error, votes, now, onVote, onRetry }: Props) {
  const [visible, setVisible] = useState(VISIBLE_STEP);
  const failed = payload?.sources.filter((source) => !source.ok) ?? [];
  const reachable = (payload?.sources.length ?? 0) - failed.length;

  return (
    <Tile
      title="Новости"
      hint={
        payload
          ? `${reachable} из ${payload.sources.length} источников ответили · обновлено ${new Date(
              payload.fetchedAt,
            ).toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit" })}`
          : "Реальные источники, без заглушек"
      }
      className="lg:col-span-8"
      action={
        <button
          type="button"
          onClick={onRetry}
          disabled={loading}
          className="rounded-lg border border-line px-2.5 py-1 text-xs font-medium text-muted transition hover:bg-paper hover:text-ink disabled:opacity-50"
        >
          {loading ? "Обновляю…" : "Обновить"}
        </button>
      }
    >
      {payload?.stale ? (
        <p className="mb-3 rounded-lg bg-warmSoft px-3 py-2 text-xs leading-relaxed text-warm">
          Источники сейчас не отвечают. Показываем последнюю загруженную подборку.
        </p>
      ) : null}

      {failed.length > 0 && payload ? (
        <p className="mb-3 rounded-lg bg-red-50 px-3 py-2 text-xs leading-relaxed text-red-700">
          Не отвечают: {failed.map((source) => `${source.name} (${source.error ?? "ошибка"})`).join(", ")}.
          Остальные источники работают.
        </p>
      ) : null}

      {loading && !payload ? <Skeleton /> : null}

      {error && !payload ? (
        <div className="rounded-xl border border-dashed border-line px-4 py-8 text-center">
          <p className="text-sm font-medium">Не удалось загрузить новости</p>
          <p className="mt-1 text-xs text-muted">{error}</p>
          <button
            type="button"
            onClick={onRetry}
            className="mt-3 rounded-xl bg-accent px-3 py-2 text-sm font-medium text-white transition hover:opacity-90"
          >
            Повторить
          </button>
        </div>
      ) : null}

      {payload && ranked.length === 0 ? (
        <p className="rounded-xl border border-dashed border-line px-4 py-8 text-center text-sm text-muted">
          Источники ответили, но подходящих материалов нет. Попробуйте обновить позже.
        </p>
      ) : null}

      {ranked.length > 0 ? (
        <>
          <ol className="divide-y divide-line">
            {ranked.slice(0, visible).map((article, index) => {
              const vote = votes[article.id]?.vote;
              return (
                <li key={article.id} className="py-4 first:pt-0 last:pb-0">
                  <div className="flex gap-3">
                    <span className="mt-0.5 w-5 shrink-0 text-right text-xs font-semibold text-muted">
                      {index + 1}
                    </span>
                    <div className="min-w-0 flex-1">
                      <a
                        href={article.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sm font-medium leading-snug transition hover:text-accent"
                      >
                        {article.title}
                      </a>
                      <p className="mt-1 text-[11px] text-muted">
                        {article.source} · {hoursAgoLabel(article.publishedAt, now)}
                      </p>

                      {article.topics.length > 0 ? (
                        <div className="mt-2 flex flex-wrap gap-1">
                          {article.topics.map((topic) => (
                            <span
                              key={topic}
                              className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-medium ${TOPICS[topic].chip}`}
                            >
                              {TOPICS[topic].label}
                            </span>
                          ))}
                        </div>
                      ) : null}

                      <ul className="mt-2 space-y-0.5">
                        {article.reasons.map((reason, reasonIndex) => (
                          <li key={reasonIndex} className="flex items-baseline gap-1.5 text-[11px] text-muted">
                            <span
                              className={`w-10 shrink-0 text-right font-mono ${
                                reason.weight > 0 ? "text-good" : reason.weight < 0 ? "text-red-600" : "text-muted/70"
                              }`}
                            >
                              {reason.kind === "none" ? "—" : formatWeight(reason.weight)}
                            </span>
                            <span>{reason.text}</span>
                          </li>
                        ))}
                        <li className="flex items-baseline gap-1.5 text-[11px] font-medium text-ink/70">
                          <span className="w-10 shrink-0 text-right font-mono">{article.score.toFixed(2)}</span>
                          <span>итоговый вес</span>
                        </li>
                      </ul>

                      <div className="mt-2 flex gap-1.5">
                        <button
                          type="button"
                          aria-pressed={vote === 1}
                          onClick={() => onVote(article, 1)}
                          className={`rounded-lg border px-2 py-1 text-[11px] font-medium transition ${
                            vote === 1
                              ? "border-good bg-goodSoft text-good"
                              : "border-line text-muted hover:bg-paper hover:text-ink"
                          }`}
                        >
                          Интересно
                        </button>
                        <button
                          type="button"
                          aria-pressed={vote === -1}
                          onClick={() => onVote(article, -1)}
                          className={`rounded-lg border px-2 py-1 text-[11px] font-medium transition ${
                            vote === -1
                              ? "border-red-300 bg-red-50 text-red-700"
                              : "border-line text-muted hover:bg-paper hover:text-ink"
                          }`}
                        >
                          Не интересно
                        </button>
                      </div>
                    </div>
                  </div>
                </li>
              );
            })}
          </ol>

          {ranked.length > visible ? (
            <button
              type="button"
              onClick={() => setVisible((value) => value + VISIBLE_STEP)}
              className="mt-4 w-full rounded-xl border border-line py-2 text-sm font-medium text-muted transition hover:bg-paper hover:text-ink"
            >
              Показать ещё {Math.min(VISIBLE_STEP, ranked.length - visible)}
            </button>
          ) : null}
        </>
      ) : null}
    </Tile>
  );
}
