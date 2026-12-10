"use client";

import { useState } from "react";
import { CheckIcon, ChevronDownIcon, RefreshIcon } from "./icons";
import { hoursAgoLabel } from "@/lib/date";
import { TOPICS } from "@/lib/topics";
import { formatWeight, type Board } from "@/lib/useBoard";
import type { RankedArticle } from "@/lib/ranking";

/** Weights are set as a printed ledger: label, dotted leader, number. */
function Ledger({ article }: { article: RankedArticle }) {
  return (
    <dl className="ga-ledger">
      {article.reasons.map((reason, index) => (
        <div key={index} className="ga-ledger-row">
          <dt>{reason.text}</dt>
          <span className="ga-leader" aria-hidden />
          <dd>{reason.kind === "none" ? "—" : formatWeight(reason.weight)}</dd>
        </div>
      ))}
      <div className="ga-ledger-row ga-ledger-total">
        <dt>Итоговый вес</dt>
        <span className="ga-leader" aria-hidden />
        <dd>{article.score.toFixed(2).replace(".", ",")}</dd>
      </div>
    </dl>
  );
}

function Votes({ board, article }: { board: Board; article: RankedArticle }) {
  const vote = board.state.votes[article.id]?.vote;
  return (
    <div className="ga-votes">
      <button
        type="button"
        data-vote="1"
        aria-pressed={vote === 1}
        className={vote === 1 ? "is-on" : ""}
        onClick={() => board.vote(article, 1)}
      >
        Интересно
      </button>
      <button
        type="button"
        data-vote="-1"
        aria-pressed={vote === -1}
        className={vote === -1 ? "is-on is-down" : ""}
        onClick={() => board.vote(article, -1)}
      >
        Не интересно
      </button>
    </div>
  );
}

function Byline({ article, now }: { article: RankedArticle; now: number }) {
  return (
    <p className="ga-byline">
      {article.source} · {hoursAgoLabel(article.publishedAt, now)} ·{" "}
      {article.topics.map((topic) => TOPICS[topic].label).join(", ")}
    </p>
  );
}

export function NewsColumn({ board }: { board: Board }) {
  const [visible, setVisible] = useState(8);
  const { payload, ranked, loading, error, change } = board;
  const lead = ranked[0];
  const rest = ranked.slice(1, visible);
  const failed = payload?.sources.filter((source) => !source.ok) ?? [];
  const reachable = (payload?.sources.length ?? 0) - failed.length;

  return (
    <main className="ga-main">
      <div className="ga-feed-head">
        <h1 className="ga-section-title">Подборка дня</h1>
        <p className="ga-feed-note">
          {payload ? (
            <>
              <span className="ga-num">{reachable}</span> из{" "}
              <span className="ga-num">{payload.sources.length}</span> источников · обновлено{" "}
              {new Date(payload.fetchedAt).toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit" })}
            </>
          ) : (
            "Открытые RSS-ленты, без заглушек"
          )}
        </p>
        <button type="button" className="ga-link ga-refresh" onClick={board.reload} disabled={loading}>
          <RefreshIcon size={12} className={loading ? "is-spinning" : ""} />
          {loading ? "Обновляю" : "Обновить"}
        </button>
      </div>

      {payload?.stale ? (
        <p className="ga-warn">Источники сейчас не отвечают. Показываем последнюю загруженную подборку.</p>
      ) : null}

      {failed.length > 0 ? (
        <p className="ga-warn ga-warn-quiet">
          Не отвечают: {failed.map((source) => `${source.name} (${source.error ?? "ошибка"})`).join(", ")}. Остальные
          источники работают.
        </p>
      ) : null}

      {change.changed ? (
        <p className="ga-moved">
          Первая десятка пересчитана: <span className="ga-num">{change.up}</span> вверх,{" "}
          <span className="ga-num">{change.down}</span> вниз
          {change.examples[0] ? (
            <>
              {" "}
              · «{change.examples[0].title}» {change.examples[0].from} → {change.examples[0].to}
            </>
          ) : null}
        </p>
      ) : null}

      {error && !payload ? (
        <div className="ga-empty">
          <p className="ga-empty-title">Не удалось загрузить новости</p>
          <p className="ga-note">{error}</p>
          <button type="button" className="ga-button" onClick={board.reload}>
            Повторить
          </button>
        </div>
      ) : null}

      {!payload && loading ? (
        <div className="ga-skeleton" aria-hidden>
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="ga-skeleton-item">
              <span className="ga-skeleton-line" style={{ width: "88%" }} />
              <span className="ga-skeleton-line" style={{ width: "62%" }} />
              <span className="ga-skeleton-line ga-skeleton-soft" style={{ width: "100%" }} />
            </div>
          ))}
        </div>
      ) : null}

      {lead ? (
        <article className="ga-lead">
          <p className="ga-lead-kicker">Главное</p>
          <h2 className="ga-lead-title">
            <a href={lead.link} target="_blank" rel="noopener noreferrer">
              {lead.title}
            </a>
          </h2>
          {lead.summary ? <p className="ga-lead-deck">{lead.summary}</p> : null}
          <Byline article={lead} now={board.now} />
          <Ledger article={lead} />
          <Votes board={board} article={lead} />
        </article>
      ) : null}

      {payload && ranked.length === 0 ? (
        <p className="ga-note">
          Источники ответили, но подходящих материалов нет. Попробуйте обновить позже.
        </p>
      ) : null}

      <ol className="ga-list">
        {rest.map((article, index) => (
          <li key={article.id} className="ga-item">
            <span className="ga-rank">{index + 2}</span>
            <div className="ga-item-body">
              <h3 className="ga-item-title">
                <a href={article.link} target="_blank" rel="noopener noreferrer">
                  {article.title}
                </a>
              </h3>
              <Byline article={article} now={board.now} />
              <Ledger article={article} />
              <Votes board={board} article={article} />
            </div>
          </li>
        ))}
      </ol>

      {ranked.length > visible ? (
        <button type="button" className="ga-more" onClick={() => setVisible((value) => value + 8)}>
          <ChevronDownIcon size={12} />
          Дальше по полосе · ещё {Math.min(8, ranked.length - visible)}
        </button>
      ) : null}

      {ranked.length > 0 ? (
        <p className="ga-note ga-feed-foot">
          <CheckIcon size={11} /> Подборка собрана из ваших интересов и отметок. Каждая строка над заголовком
          показывает, из чего сложился вес.
        </p>
      ) : null}
    </main>
  );
}
