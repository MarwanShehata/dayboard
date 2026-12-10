"use client";

import { useMemo, useState } from "react";
import { formatWeight, greeting, useBoard, useProfileForm } from "../useBoard";
import {
  CheckIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  CloseIcon,
  PlusIcon,
  RefreshIcon,
  RotateCcwIcon,
} from "../icons";
import {
  addDays,
  ageOn,
  capitalise,
  formatLongDate,
  formatMonthYear,
  formatShortDate,
  hoursAgoLabel,
  isFuture,
  monthGrid,
  parseISODate,
  plural,
  todayISO,
} from "@/lib/date";
import { TOPICS, TOPIC_IDS } from "@/lib/topics";
import { horoscopeFor } from "@/lib/horoscope";
import { cardById } from "@/lib/tarot";
import type { RankedArticle } from "@/lib/ranking";

const WEEKDAYS = ["пн", "вт", "ср", "чт", "пт", "сб", "вс"];
const EMOJI = ["🌱", "💪", "📚", "🧘", "💧", "🛠", "🎧", "🌙"];

/** The chip says which signal fired; the full sentence sits in its tooltip. */
const KIND_LABEL: Record<string, string> = {
  interest: "интерес",
  topic: "тема",
  source: "издание",
  recency: "свежесть",
  none: "без сигналов",
};

export function PultBoard() {
  const board = useBoard();
  const form = useProfileForm(board);
  const [tab, setTab] = useState<"day" | "feed" | "weights">("feed");
  const [editing, setEditing] = useState(false);
  const [visible, setVisible] = useState(12);
  const [title, setTitle] = useState("");
  const [emoji, setEmoji] = useState(EMOJI[0]);
  const initial = parseISODate(board.day);
  const [view, setView] = useState({ year: initial.getFullYear(), month: initial.getMonth() });

  const { state, day, today } = board;
  const profile = state.profile;
  const age = profile ? ageOn(profile.birthDate, today) : 0;
  const hour = new Date().getHours();

  const counts = useMemo(() => {
    const map = new Map<string, number>();
    for (const habit of state.habits) {
      for (const date of state.done[habit.id] ?? []) map.set(date, (map.get(date) ?? 0) + 1);
    }
    return map;
  }, [state.habits, state.done]);

  const cells = monthGrid(view.year, view.month);
  const failed = board.payload?.sources.filter((source) => !source.ok) ?? [];
  const reachable = (board.payload?.sources.length ?? 0) - failed.length;
  const doneToday = state.habits.filter((habit) => (state.done[habit.id] ?? []).includes(day)).length;
  const maxScore = Math.max(1, ...board.ranked.map((article) => article.score));
  const draw = state.tarot[day];
  const card = draw ? cardById(draw.cardId) : null;
  const horoscope = board.sign ? horoscopeFor(board.sign.id, day) : null;
  const clock = new Date(board.now).toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit" });

  function shiftMonth(delta: number) {
    const next = new Date(view.year, view.month + delta, 1);
    setView({ year: next.getFullYear(), month: next.getMonth() });
  }

  function submitHabit(event: React.FormEvent) {
    event.preventDefault();
    if (!title.trim()) return;
    board.addHabit(title, emoji);
    setTitle("");
  }

  return (
    <div className="pn" data-tab={tab}>
      <header className="pn-bar">
        <p className="pn-brand">
          dayboard<span>/</span>пульт
        </p>
        <p className="pn-clock">
          {clock}
          <span className="pn-dim"> · {capitalise(formatLongDate(today))}</span>
        </p>
        <p className="pn-status">
          <span className={reachable === (board.payload?.sources.length ?? 0) ? "is-ok" : "is-warn"}>
            {board.payload ? `${reachable}/${board.payload.sources.length}` : "—"}
          </span>{" "}
          источников
          {board.payload ? (
            <span className="pn-dim">
              {" "}
              · {new Date(board.payload.fetchedAt).toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit" })}
            </span>
          ) : null}
        </p>
        <button type="button" className="pn-btn pn-btn-ghost" onClick={board.reload} disabled={board.loading}>
          <RefreshIcon size={13} className={board.loading ? "is-spinning" : ""} />
          {board.loading ? "обновляю" : "обновить"}
        </button>
      </header>

      <nav className="pn-tabs" aria-label="Разделы">
        <button type="button" aria-pressed={tab === "day"} onClick={() => setTab("day")}>
          день
        </button>
        <button type="button" aria-pressed={tab === "feed"} onClick={() => setTab("feed")}>
          лента
        </button>
        <button type="button" aria-pressed={tab === "weights"} onClick={() => setTab("weights")}>
          веса
        </button>
      </nav>

      <div className="pn-shell">
        <aside className="pn-pane pn-side">
          {!profile ? (
            <form
              className="pn-card"
              onSubmit={(event) => {
                event.preventDefault();
                form.submit();
              }}
            >
              <p className="pn-label">первый запуск</p>
              <h1 className="pn-onboard-title">Соберите свой день на одной странице</h1>
              <label className="pn-field">
                <span>имя</span>
                <input value={form.name} onChange={(event) => form.setName(event.target.value)} placeholder="можно пропустить" />
              </label>
              <label className="pn-field">
                <span>дата рождения</span>
                <input type="date" required max={todayISO()} value={form.birthDate} onChange={(event) => form.setBirthDate(event.target.value)} />
              </label>
              <div className="pn-field">
                <span>интересы</span>
                <div className="pn-chips">
                  {TOPIC_IDS.map((topic) => (
                    <button
                      key={topic}
                      type="button"
                      aria-pressed={form.interests.includes(topic)}
                      onClick={() => form.toggle(topic)}
                      className={`pn-chip ${form.interests.includes(topic) ? "is-on" : ""}`}
                    >
                      {TOPICS[topic].label}
                    </button>
                  ))}
                </div>
              </div>
              {form.error ? <p className="pn-error">{form.error}</p> : null}
              <button type="submit" className="pn-btn pn-btn-primary">
                открыть день
              </button>
            </form>
          ) : (
            <>
              <section className="pn-card">
                <div className="pn-card-head">
                  <p className="pn-label">профиль</p>
                  <button
                    type="button"
                    className="pn-link"
                    onClick={() => {
                      form.open();
                      setEditing((value) => !value);
                    }}
                  >
                    {editing ? "свернуть" : "изменить"}
                  </button>
                </div>
                {editing ? (
                  <form
                    className="pn-form"
                    onSubmit={(event) => {
                      event.preventDefault();
                      if (form.submit()) setEditing(false);
                    }}
                  >
                    <label className="pn-field">
                      <span>имя</span>
                      <input value={form.name} onChange={(event) => form.setName(event.target.value)} />
                    </label>
                    <label className="pn-field">
                      <span>дата рождения</span>
                      <input type="date" max={todayISO()} value={form.birthDate} onChange={(event) => form.setBirthDate(event.target.value)} />
                    </label>
                    <div className="pn-field">
                      <span>интересы</span>
                      <div className="pn-chips">
                        {TOPIC_IDS.map((topic) => (
                          <button
                            key={topic}
                            type="button"
                            aria-pressed={form.interests.includes(topic)}
                            onClick={() => form.toggle(topic)}
                            className={`pn-chip ${form.interests.includes(topic) ? "is-on" : ""}`}
                          >
                            {TOPICS[topic].label}
                          </button>
                        ))}
                      </div>
                    </div>
                    {form.error ? <p className="pn-error">{form.error}</p> : null}
                    <button type="submit" className="pn-btn pn-btn-primary">
                      сохранить
                    </button>
                  </form>
                ) : (
                  <>
                    <p className="pn-name">{profile.name || "без имени"}</p>
                    <p className="pn-facts">
                      <span>{age}</span> {plural(age, ["год", "года", "лет"])} · <span>{board.sign?.name}</span>
                    </p>
                    <p className="pn-interests">{profile.interests.map((topic) => TOPICS[topic].label).join(" · ")}</p>
                    <div className="pn-stat-row">
                      <div>
                        <b>
                          {doneToday}/{state.habits.length}
                        </b>
                        <span>привычек</span>
                      </div>
                      <div>
                        <b>{board.voteCount}</b>
                        <span>отметок</span>
                      </div>
                      <div>
                        <b>{board.ranked.length}</b>
                        <span>в ленте</span>
                      </div>
                    </div>
                  </>
                )}
              </section>

              <section className="pn-card">
                <div className="pn-card-head">
                  <p className="pn-label">календарь · {formatShortDate(day)}</p>
                  <div className="pn-month-nav">
                    <button type="button" aria-label="Предыдущий месяц" onClick={() => shiftMonth(-1)}>
                      <ChevronLeftIcon size={12} />
                    </button>
                    <button type="button" aria-label="Следующий месяц" onClick={() => shiftMonth(1)}>
                      <ChevronRightIcon size={12} />
                    </button>
                  </div>
                </div>
                <p className="pn-month">{capitalise(formatMonthYear(view.year, view.month))}</p>
                <div className="pn-weekdays">
                  {WEEKDAYS.map((weekday) => (
                    <span key={weekday}>{weekday}</span>
                  ))}
                </div>
                <div className="pn-grid">
                  {cells.map((iso, index) => {
                    if (!iso) return <span key={`gap-${index}`} />;
                    const marked = counts.get(iso) ?? 0;
                    return (
                      <button
                        key={iso}
                        type="button"
                        aria-pressed={iso === day}
                        onClick={() => board.selectDate(iso)}
                        className={`pn-day ${iso === day ? "is-on" : ""} ${iso === today ? "is-today" : ""} ${
                          iso > today ? "is-future" : ""
                        }`}
                      >
                        {Number(iso.slice(8))}
                        {marked > 0 ? <i /> : null}
                      </button>
                    );
                  })}
                </div>
                {day !== today ? (
                  <button type="button" className="pn-link" onClick={board.backToToday}>
                    вернуться к сегодня
                  </button>
                ) : null}
              </section>

              <section className="pn-card">
                <div className="pn-card-head">
                  <p className="pn-label">привычки · {formatShortDate(day)}</p>
                  <span className="pn-mono pn-dim">
                    {doneToday}/{state.habits.length}
                  </span>
                </div>
                {state.habits.length === 0 ? (
                  <p className="pn-empty">Пока пусто. Добавьте первую привычку.</p>
                ) : (
                  <ul className="pn-habits">
                    {state.habits.map((habit) => {
                      const dates = state.done[habit.id] ?? [];
                      const isDone = dates.includes(day);
                      let streak = 0;
                      let cursor = isDone ? day : addDays(day, -1);
                      while (dates.includes(cursor)) {
                        streak += 1;
                        cursor = addDays(cursor, -1);
                      }
                      return (
                        <li key={habit.id} className={isDone ? "is-done" : ""}>
                          <button
                            type="button"
                            className="pn-check"
                            aria-pressed={isDone}
                            aria-label={isDone ? `Снять отметку: ${habit.title}` : `Отметить: ${habit.title}`}
                            disabled={isFuture(day)}
                            onClick={() => board.toggleHabit(habit.id, day)}
                          >
                            {isDone ? <CheckIcon size={11} strokeWidth={2.6} /> : null}
                          </button>
                          <div className="pn-habit-body">
                            <p className="pn-habit-title">{habit.title}</p>
                            <div className="pn-spark">
                              {Array.from({ length: 7 }, (_, index) => addDays(day, index - 6)).map((date) => (
                                <i key={date} className={dates.includes(date) ? "is-on" : ""} />
                              ))}
                              <span className="pn-mono">{streak}</span>
                            </div>
                          </div>
                          <button
                            type="button"
                            className="pn-x"
                            aria-label={`Удалить привычку: ${habit.title}`}
                            onClick={() => board.removeHabit(habit.id)}
                          >
                            <CloseIcon size={11} />
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                )}
                <form className="pn-add" onSubmit={submitHabit}>
                  <div className="pn-emojis">
                    {EMOJI.map((item) => (
                      <button
                        key={item}
                        type="button"
                        aria-pressed={emoji === item}
                        aria-label={`Иконка ${item}`}
                        onClick={() => setEmoji(item)}
                        className={emoji === item ? "is-on" : ""}
                      >
                        {item}
                      </button>
                    ))}
                  </div>
                  <div className="pn-add-row">
                    <input
                      value={title}
                      maxLength={60}
                      onChange={(event) => setTitle(event.target.value)}
                      placeholder="новая привычка"
                      aria-label="Новая привычка"
                    />
                    <button type="submit" aria-label="Добавить привычку">
                      <PlusIcon size={13} />
                    </button>
                  </div>
                </form>
              </section>
            </>
          )}
        </aside>

        <main className="pn-pane pn-feed-pane">
          <div className="pn-pane-head">
            <p className="pn-label">лента · {board.ranked.length} материалов</p>
            <p className="pn-mono pn-dim">сортировка: вес</p>
          </div>

          {board.change.changed ? (
            <p className="pn-moved">
              пересчёт <b>{board.change.up}↑</b> <b>{board.change.down}↓</b>
              {board.change.examples[0] ? (
                <span className="pn-dim"> · «{board.change.examples[0].title}» {board.change.examples[0].from}→{board.change.examples[0].to}</span>
              ) : null}
            </p>
          ) : null}

          {board.payload?.stale ? <p className="pn-alert">Источники не отвечают. Показана последняя подборка.</p> : null}
          {failed.length > 0 ? (
            <p className="pn-alert pn-alert-quiet">
              не отвечают: {failed.map((source) => source.name).join(", ")}
            </p>
          ) : null}
          {board.error && !board.payload ? (
            <div className="pn-empty-block">
              <p>Не удалось загрузить новости</p>
              <p className="pn-dim">{board.error}</p>
              <button type="button" className="pn-btn" onClick={board.reload}>
                повторить
              </button>
            </div>
          ) : null}

          <ol className="pn-rows">
            {board.ranked.slice(0, visible).map((article: RankedArticle, index) => {
              const vote = state.votes[article.id]?.vote;
              return (
                <li key={article.id} className="pn-row">
                  <span className="pn-rank pn-mono">{String(index + 1).padStart(2, "0")}</span>
                  <div className="pn-row-main">
                    <h3 className="pn-row-title">
                      <a href={article.link} target="_blank" rel="noopener noreferrer">
                        {article.title}
                      </a>
                    </h3>
                    <p className="pn-row-meta">
                      <span>{article.source}</span>
                      <span>{hoursAgoLabel(article.publishedAt, board.now)}</span>
                      <span>{article.topics.map((topic) => TOPICS[topic].label).join(" · ")}</span>
                    </p>
                    <div className="pn-reasons">
                      {article.reasons.map((reason, reasonIndex) => (
                        <span key={reasonIndex} className={`pn-reason pn-reason-${reason.kind}`} title={reason.text}>
                          <em>{KIND_LABEL[reason.kind]}</em>
                          <b>{reason.kind === "none" ? "—" : formatWeight(reason.weight)}</b>
                        </span>
                      ))}
                      <span className="pn-total">
                        итог <b>{article.score.toFixed(2).replace(".", ",")}</b>
                      </span>
                    </div>
                  </div>
                  <div className="pn-row-side">
                    <span className="pn-score pn-mono">{article.score.toFixed(2).replace(".", ",")}</span>
                    <span className="pn-meter" aria-hidden>
                      <i style={{ width: `${Math.max(3, (article.score / maxScore) * 100)}%` }} />
                    </span>
                    <div className="pn-votes">
                      <button
                        type="button"
                        data-vote="1"
                        title="Интересно"
                        aria-label={`Интересно: ${article.title}`}
                        aria-pressed={vote === 1}
                        className={vote === 1 ? "is-on" : ""}
                        onClick={() => board.vote(article, 1)}
                      >
                        <CheckIcon size={12} />
                        <span>да</span>
                      </button>
                      <button
                        type="button"
                        data-vote="-1"
                        title="Не интересно"
                        aria-label={`Не интересно: ${article.title}`}
                        aria-pressed={vote === -1}
                        className={vote === -1 ? "is-on is-down" : ""}
                        onClick={() => board.vote(article, -1)}
                      >
                        <CloseIcon size={12} />
                        <span>нет</span>
                      </button>
                    </div>
                  </div>
                </li>
              );
            })}
          </ol>

          {board.ranked.length > visible ? (
            <button type="button" className="pn-more" onClick={() => setVisible((value) => value + 12)}>
              показать ещё {Math.min(12, board.ranked.length - visible)}
            </button>
          ) : null}
          {!board.ranked.length && board.loading ? <p className="pn-empty">Загружаю ленту…</p> : null}
        </main>

        <aside className="pn-pane pn-right">
          <div className="pn-pane-head">
            <p className="pn-label">веса</p>
            <p className="pn-mono pn-dim">4 сигнала</p>
          </div>

          <section className="pn-card pn-card-flat">
            {(
              [
                ["interestWeight", "интерес", 2],
                ["topicFeedbackWeight", "отметки по теме", 1.5],
                ["sourceFeedbackWeight", "источник", 1],
                ["recencyWeight", "свежесть", 2],
              ] as const
            ).map(([key, label, max]) => (
              <label key={key} className="pn-signal">
                <span>
                  {label}
                  <b className="pn-mono">{state.adaptation[key].toFixed(1).replace(".", ",")}</b>
                </span>
                <input
                  type="range"
                  min={0}
                  max={max}
                  step={0.1}
                  value={state.adaptation[key]}
                  aria-label={label}
                  onChange={(event) => board.setAdaptation({ [key]: Number(event.target.value) })}
                  style={{
                    backgroundImage: `linear-gradient(to right, var(--pn-amber) ${(state.adaptation[key] / max) * 100}%, var(--pn-line) ${(state.adaptation[key] / max) * 100}%)`,
                  }}
                />
              </label>
            ))}
          </section>

          <section className="pn-card pn-card-flat">
            <p className="pn-label">отметки по темам</p>
            {board.topics.length === 0 ? (
              <p className="pn-empty">нет данных</p>
            ) : (
              <table className="pn-table">
                <tbody>
                  {board.topics.map((stat) => (
                    <tr key={stat.key}>
                      <td>{stat.label}</td>
                      <td className="pn-mono pn-dim">
                        {stat.likes}/{stat.dislikes}
                      </td>
                      <td className={`pn-mono ${stat.weight >= 0 ? "is-pos" : "is-neg"}`}>{formatWeight(stat.weight)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
            <p className="pn-label pn-label-gap">по изданиям</p>
            {board.sources.length === 0 ? (
              <p className="pn-empty">нет данных</p>
            ) : (
              <table className="pn-table">
                <tbody>
                  {board.sources.map((stat) => (
                    <tr key={stat.key}>
                      <td>{stat.label}</td>
                      <td className="pn-mono pn-dim">
                        {stat.likes}/{stat.dislikes}
                      </td>
                      <td className={`pn-mono ${stat.weight >= 0 ? "is-pos" : "is-neg"}`}>{formatWeight(stat.weight)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
            <div className="pn-actions">
              <button type="button" className="pn-btn" onClick={board.resetAdaptation}>
                <RotateCcwIcon size={12} />
                веса
              </button>
              <button type="button" className="pn-btn" onClick={board.clearVotes} disabled={board.voteCount === 0}>
                отметки ({board.voteCount})
              </button>
              <button type="button" className="pn-btn pn-btn-danger" onClick={board.resetAll}>
                всё
              </button>
            </div>
          </section>

          <section className="pn-card pn-card-flat">
            <p className="pn-label">развлечения</p>
            <div className="pn-fun">
              <div>
                <p className="pn-mono pn-dim">карта</p>
                {card && draw ? (
                  <p className="pn-tarot">
                    <b>{card.name}</b>
                    <span className="pn-dim">{draw.reversed ? "перевёрнутая" : "прямая"}</span>
                  </p>
                ) : (
                  <button type="button" className="pn-link" disabled={isFuture(day)} onClick={() => board.drawTarot(day)}>
                    вытянуть
                  </button>
                )}
              </div>
              <div>
                <p className="pn-mono pn-dim">кубик</p>
                <p className="pn-dice">
                  <b className="pn-mono">{state.dice[0]?.value ?? "—"}</b>
                  <button type="button" className="pn-link" onClick={() => board.rollDice()}>
                    бросить
                  </button>
                </p>
              </div>
            </div>
            {card && draw ? <p className="pn-tarot-text">{draw.reversed ? card.reversed : card.upright}</p> : null}
            <p className="pn-history pn-mono">
              {state.dice.length ? state.dice.map((item) => item.value).join(" · ") : "история пуста"}
            </p>
          </section>

          {horoscope && board.sign ? (
            <section className="pn-card pn-card-flat">
              <p className="pn-label">
                гороскоп · {board.sign.name}
                <span className="pn-sign">{board.sign.symbol}</span>
              </p>
              <p className="pn-affirm">{horoscope.affirmation}</p>
              <dl className="pn-horo">
                {horoscope.areas.map((area) => (
                  <div key={area.key}>
                    <dt>{area.label}</dt>
                    <dd>{area.text}</dd>
                  </div>
                ))}
              </dl>
              <p className="pn-dim pn-small">развлечение, не прогноз · число {horoscope.luckyNumber}</p>
            </section>
          ) : null}
        </aside>
      </div>
    </div>
  );
}
