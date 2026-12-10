"use client";

import { useState } from "react";
import { Tile } from "./Tile";
import { TopicChip } from "./TopicChip";
import { CheckIcon, ChevronDownIcon, CloseIcon, RefreshIcon } from "./icons";
import { hoursAgoLabel } from "@/lib/date";
import type { Topic } from "@/lib/topics";
import type { RankedArticle, VoteMap } from "@/lib/ranking";
import type { NewsPayload } from "@/lib/types";

const VISIBLE_STEP = 8;

type Props = {
  ranked: RankedArticle[];
  payload: NewsPayload | null;
  loading: boolean;
  error: string | null;
  votes: VoteMap;
  interests: Topic[];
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
        <li key={index} className="animate-pulse space-y-2 border-b border-line/70 pb-4 last:border-0">
          <div className="h-3.5 w-4/5 rounded bg-paper" />
          <div className="h-3 w-1/3 rounded bg-paper/80" />
          <div className="h-8 w-full rounded-control bg-paper/60" />
        </li>
      ))}
    </ul>
  );
}

export function NewsTile({
  ranked,
  payload,
  loading,
  error,
  votes,
  interests,
  now,
  onVote,
  onRetry,
}: Props) {
  const [visible, setVisible] = useState(VISIBLE_STEP);
  const failed = payload?.sources.filter((source) => !source.ok) ?? [];
  const reachable = (payload?.sources.length ?? 0) - failed.length;

  return (
    <Tile
      title="Новости"
      hint={
        payload ? (
          <>
            <span className="tabular-nums">{reachable}</span> из{" "}
            <span className="tabular-nums">{payload.sources.length}</span> источников ответили
            <span className="mx-1.5 text-line">·</span>
            обновлено{" "}
            <span className="tabular-nums">
              {new Date(payload.fetchedAt).toLocaleTimeString("ru-RU", {
                hour: "2-digit",
                minute: "2-digit",
              })}
            </span>
          </>
        ) : (
          "Реальные источники, без заглушек"
        )
      }
      className="lg:col-span-8"
      action={
        <button
          type="button"
          onClick={onRetry}
          disabled={loading}
          className="press -mr-1 -mt-1 inline-flex items-center gap-1.5 rounded-control px-2.5 py-1.5 text-[12px] font-medium text-muted hover:bg-paper hover:text-ink disabled:opacity-50"
        >
          <RefreshIcon size={14} className={loading ? "animate-spin" : ""} />
          {loading ? "Обновляю…" : "Обновить"}
        </button>
      }
    >
      {payload?.stale ? (
        <p className="mb-3 rounded-panel bg-warmSoft px-3 py-2 text-[11.5px] leading-relaxed text-warm">
          Источники сейчас не отвечают. Показываем последнюю загруженную подборку.
        </p>
      ) : null}

      {failed.length > 0 && payload ? (
        <p className="mb-3 rounded-panel bg-badSoft px-3 py-2 text-[11.5px] leading-relaxed text-bad">
          Не отвечают: {failed.map((source) => `${source.name} (${source.error ?? "ошибка"})`).join(", ")}.
          Остальные источники работают.
        </p>
      ) : null}

      {loading && !payload ? <Skeleton /> : null}

      {error && !payload ? (
        <div className="rounded-panel bg-paper/70 px-4 py-8 text-center">
          <p className="text-[13px] font-medium">Не удалось загрузить новости</p>
          <p className="mt-1 text-[11.5px] leading-relaxed text-muted">{error}</p>
          <button
            type="button"
            onClick={onRetry}
            className="press mt-3 rounded-control bg-accent px-3 py-2 text-[12.5px] font-medium text-white hover:bg-accent/90"
          >
            Повторить
          </button>
        </div>
      ) : null}

      {payload && ranked.length === 0 ? (
        <p className="rounded-panel bg-paper/70 px-4 py-8 text-center text-[12.5px] leading-relaxed text-muted">
          Источники ответили, но подходящих материалов нет. Попробуйте обновить позже.
        </p>
      ) : null}

      {ranked.length > 0 ? (
        <>
          <ol className="divide-y divide-line/70">
            {ranked.slice(0, visible).map((article, index) => {
              const vote = votes[article.id]?.vote;
              return (
                <li key={article.id} className="py-4 first:pt-0 last:pb-0">
                  <div className="flex gap-3">
                    <span className="mt-[3px] w-4 shrink-0 text-right text-[11px] tabular-nums text-faint">
                      {index + 1}
                    </span>
                    <div className="min-w-0 flex-1">
                      <a
                        href={article.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[14px] font-medium leading-snug tracking-[-0.005em] transition-colors duration-150 ease-out hover:text-accent"
                      >
                        {article.title}
                      </a>
                      <p className="mt-1 text-[11.5px] text-muted">
                        {article.source}
                        <span className="mx-1.5 text-line">·</span>
                        <span className="tabular-nums">{hoursAgoLabel(article.publishedAt, now)}</span>
                      </p>

                      {article.topics.length > 0 ? (
                        <div className="mt-2 flex flex-wrap gap-1">
                          {article.topics.map((topic) => (
                            <TopicChip
                              key={topic}
                              topic={topic}
                              tone={interests.includes(topic) ? "active" : "neutral"}
                            />
                          ))}
                        </div>
                      ) : null}

                      <div className="mt-2.5 rounded-panel bg-paper/60 px-2.5 py-2">
                        {article.reasons.map((reason, reasonIndex) => (
                          <div
                            key={reasonIndex}
                            className="flex items-baseline justify-between gap-3 text-[11px] leading-relaxed"
                          >
                            <span className="min-w-0 text-muted">{reason.text}</span>
                            <span
                              className={`shrink-0 font-mono tabular-nums ${
                                reason.weight > 0
                                  ? "text-good"
                                  : reason.weight < 0
                                    ? "text-bad"
                                    : "text-faint"
                              }`}
                            >
                              {reason.kind === "none" ? "—" : formatWeight(reason.weight)}
                            </span>
                          </div>
                        ))}
                        <div className="mt-1.5 flex items-baseline justify-between gap-3 border-t border-line/80 pt-1.5 text-[11px] font-medium">
                          <span>Итоговый вес</span>
                          <span className="font-mono tabular-nums">{article.score.toFixed(2)}</span>
                        </div>
                      </div>

                      <div className="mt-2.5 flex gap-1.5">
                        <button
                          type="button"
                          aria-pressed={vote === 1}
                          onClick={() => onVote(article, 1)}
                          className={`press inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-medium ${
                            vote === 1
                              ? "bg-goodSoft text-good shadow-[inset_0_0_0_1px_rgba(28,122,69,0.22)]"
                              : "text-muted hairline-soft hover:bg-paper hover:text-ink"
                          }`}
                        >
                          <CheckIcon size={12} />
                          Интересно
                        </button>
                        <button
                          type="button"
                          aria-pressed={vote === -1}
                          onClick={() => onVote(article, -1)}
                          className={`press inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-medium ${
                            vote === -1
                              ? "bg-badSoft text-bad shadow-[inset_0_0_0_1px_rgba(163,49,31,0.2)]"
                              : "text-muted hairline-soft hover:bg-paper hover:text-ink"
                          }`}
                        >
                          <CloseIcon size={12} />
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
              className="press mt-4 inline-flex w-full items-center justify-center gap-1.5 rounded-control py-2 text-[12.5px] font-medium text-muted hairline hover:bg-paper hover:text-ink"
            >
              <ChevronDownIcon size={14} />
              Показать ещё {Math.min(VISIBLE_STEP, ranked.length - visible)}
            </button>
          ) : null}
        </>
      ) : null}
    </Tile>
  );
}
