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
import { cardById } from "@/lib/tarot";
import { horoscopeFor } from "@/lib/horoscope";
import type { RankedArticle } from "@/lib/ranking";
import type { Habit } from "@/lib/types";

const WEEKDAYS = ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"];
const EMOJI = ["🌱", "💪", "📚", "🧘", "💧", "🛠", "🎧", "🌙"];

/** A day number out of 365, the way a paper prints its issue number. */
function issueNumber(iso: string): number {
  const date = parseISODate(iso);
  const start = new Date(date.getFullYear(), 0, 1);
  return Math.round((date.getTime() - start.getTime()) / 86_400_000) + 1;
}

function Rule({ weight = "thin" }: { weight?: "thin" | "double" }) {
  return <div className={weight === "double" ? "ga-rule-double" : "ga-rule"} aria-hidden />;
}

function Block({
  title,
  note,
  action,
  children,
  className = "",
}: {
  title: string;
  note?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section className={`ga-block ${className}`}>
      <div className="ga-block-head">
        <h2 className="ga-kicker">{title}</h2>
        {action}
      </div>
      {note ? <p className="ga-note">{note}</p> : null}
      {children}
    </section>
  );
}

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

export function GazetaBoard() {
  const board = useBoard();
  const form = useProfileForm(board);
  const [editing, setEditing] = useState(false);
  const [visible, setVisible] = useState(8);
  const [title, setTitle] = useState("");
  const [emoji, setEmoji] = useState(EMOJI[0]);
  const initial = parseISODate(board.day);
  const [view, setView] = useState({ year: initial.getFullYear(), month: initial.getMonth() });

  const { state, day, today } = board;
  const profile = state.profile;
  const hour = new Date().getHours();
  const age = profile ? ageOn(profile.birthDate, today) : 0;

  const counts = useMemo(() => {
    const map = new Map<string, number>();
    for (const habit of state.habits) {
      for (const date of state.done[habit.id] ?? []) map.set(date, (map.get(date) ?? 0) + 1);
    }
    return map;
  }, [state.habits, state.done]);

  const cells = monthGrid(view.year, view.month);
  const lead = board.ranked[0];
  const rest = board.ranked.slice(1, visible);
  const failed = board.payload?.sources.filter((source) => !source.ok) ?? [];
  const reachable = (board.payload?.sources.length ?? 0) - failed.length;
  const doneToday = state.habits.filter((habit) => (state.done[habit.id] ?? []).includes(day)).length;
  const draw = state.tarot[day];
  const card = draw ? cardById(draw.cardId) : null;
  const roll = state.dice[0];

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
    <div className="ga">
      <div className="ga-sheet">
        <header className="ga-masthead">
          <div className="ga-mast-top">
            <p className="ga-brand">Dayboard</p>
            <p className="ga-issue">
              № {issueNumber(today)} · {parseISODate(today).getFullYear()}
            </p>
          </div>
          <Rule weight="double" />
          <div className="ga-mast-bottom">
            <p className="ga-dateline">
              <span className="ga-weekday">
                {capitalise(new Intl.DateTimeFormat("ru-RU", { weekday: "long" }).format(parseISODate(today)))}
              </span>
              {formatLongDate(today)}
            </p>
            <p className="ga-salute">
              {greeting(hour)}
              {profile?.name ? `, ${profile.name}` : ""}
            </p>
            <p className="ga-summary">
              {profile ? (
                <>
                  <span className="ga-num">{age}</span> {plural(age, ["год", "года", "лет"])} · {board.sign?.name} ·{" "}
                  <span className="ga-num">{doneToday}</span> из <span className="ga-num">{state.habits.length}</span>{" "}
                  отмечено
                </>
              ) : (
                "Профиль ещё не заполнен"
              )}
            </p>
          </div>
          <Rule />
        </header>

        {!profile ? (
          <section className="ga-onboard">
            <h1 className="ga-onboard-title">Соберите свой день на одной странице</h1>
            <p className="ga-onboard-lead">
              Дата рождения нужна для возраста, знака зодиака и гороскопа. Интересы задают, какие новости
              поднимаются наверх. Всё остальное появится после первого шага.
            </p>
            <form
              className="ga-onboard-form"
              onSubmit={(event) => {
                event.preventDefault();
                if (form.submit()) setEditing(false);
              }}
            >
              <label className="ga-field">
                <span>Как к вам обращаться</span>
                <input value={form.name} onChange={(event) => form.setName(event.target.value)} placeholder="Имя (можно пропустить)" />
              </label>
              <label className="ga-field">
                <span>Дата рождения</span>
                <input
                  type="date"
                  required
                  max={todayISO()}
                  value={form.birthDate}
                  onChange={(event) => form.setBirthDate(event.target.value)}
                />
              </label>
              <div className="ga-field">
                <span>Что вам интересно</span>
                <div className="ga-chips">
                  {TOPIC_IDS.map((topic) => (
                    <button
                      key={topic}
                      type="button"
                      aria-pressed={form.interests.includes(topic)}
                      onClick={() => form.toggle(topic)}
                      className={`ga-chip ${form.interests.includes(topic) ? "is-on" : ""}`}
                    >
                      {TOPICS[topic].label}
                    </button>
                  ))}
                </div>
              </div>
              {form.error ? <p className="ga-error">{form.error}</p> : null}
              <button type="submit" className="ga-button">
                Открыть мой день
              </button>
              <p className="ga-note">Данные хранятся только в этом браузере, на сервер ничего не уходит.</p>
            </form>
          </section>
        ) : (
          <div className="ga-body">
            <aside className="ga-rail ga-rail-left">
              <Block
                title="Кто читает"
                className="ga-who"
                action={
                  <button
                    type="button"
                    className="ga-link"
                    onClick={() => {
                      form.open();
                      setEditing((value) => !value);
                    }}
                  >
                    {editing ? "Свернуть" : "Изменить"}
                  </button>
                }
              >
                {editing ? (
                  <form
                    className="ga-form"
                    onSubmit={(event) => {
                      event.preventDefault();
                      if (form.submit()) setEditing(false);
                    }}
                  >
                    <label className="ga-field">
                      <span>Как обращаться</span>
                      <input value={form.name} onChange={(event) => form.setName(event.target.value)} />
                    </label>
                    <label className="ga-field">
                      <span>Дата рождения</span>
                      <input
                        type="date"
                        max={todayISO()}
                        value={form.birthDate}
                        onChange={(event) => form.setBirthDate(event.target.value)}
                      />
                    </label>
                    <div className="ga-field">
                      <span>Интересы</span>
                      <div className="ga-chips">
                        {TOPIC_IDS.map((topic) => (
                          <button
                            key={topic}
                            type="button"
                            aria-pressed={form.interests.includes(topic)}
                            onClick={() => form.toggle(topic)}
                            className={`ga-chip ${form.interests.includes(topic) ? "is-on" : ""}`}
                          >
                            {TOPICS[topic].label}
                          </button>
                        ))}
                      </div>
                    </div>
                    {form.error ? <p className="ga-error">{form.error}</p> : null}
                    <button type="submit" className="ga-button">
                      Сохранить
                    </button>
                  </form>
                ) : (
                  <>
                    <p className="ga-name">{profile.name || "Без имени"}</p>
                    <p className="ga-note">
                      <span className="ga-num">{age}</span> {plural(age, ["год", "года", "лет"])} ·{" "}
                      {formatLongDate(profile.birthDate)}
                    </p>
                    <p className="ga-sign">
                      <span className="ga-sign-mark">{board.sign?.symbol}</span> {board.sign?.name}, стихия{" "}
                      {board.sign?.element.toLowerCase()}
                    </p>
                    <p className="ga-kicker ga-kicker-quiet">Интересы</p>
                    <p className="ga-interests">{profile.interests.map((topic) => TOPICS[topic].label).join(" · ")}</p>
                  </>
                )}
              </Block>

              <Block title="Календарь" note={`Выбран ${formatShortDate(day)}`}>
                <div className="ga-month">
                  <button type="button" className="ga-arrow" aria-label="Предыдущий месяц" onClick={() => shiftMonth(-1)}>
                    <ChevronLeftIcon size={14} />
                  </button>
                  <p className="ga-month-name">{capitalise(formatMonthYear(view.year, view.month))}</p>
                  <button type="button" className="ga-arrow" aria-label="Следующий месяц" onClick={() => shiftMonth(1)}>
                    <ChevronRightIcon size={14} />
                  </button>
                </div>
                <div className="ga-weekdays">
                  {WEEKDAYS.map((weekday) => (
                    <span key={weekday}>{weekday}</span>
                  ))}
                </div>
                <div className="ga-grid">
                  {cells.map((iso, index) => {
                    if (!iso) return <span key={`gap-${index}`} />;
                    const marked = counts.get(iso) ?? 0;
                    const isSelected = iso === day;
                    const isToday = iso === today;
                    return (
                      <button
                        key={iso}
                        type="button"
                        onClick={() => board.selectDate(iso)}
                        aria-pressed={isSelected}
                        className={`ga-cell ${isSelected ? "is-on" : ""} ${isToday ? "is-today" : ""} ${
                          iso > today ? "is-future" : ""
                        }`}
                      >
                        {Number(iso.slice(8))}
                        {marked > 0 ? <i className="ga-dot" aria-hidden /> : null}
                      </button>
                    );
                  })}
                </div>
                {day !== today ? (
                  <button type="button" className="ga-link" onClick={board.backToToday}>
                    Вернуться к сегодня
                  </button>
                ) : null}
              </Block>

              <Block title="Привычки" note={`Отметки на ${formatShortDate(day)}`}>
                {state.habits.length === 0 ? (
                  <p className="ga-note">Пока пусто. Добавьте первую привычку, например «10 минут растяжки».</p>
                ) : (
                  <ul className="ga-habits">
                    {state.habits.map((habit: Habit) => {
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
                            className="ga-check"
                            aria-pressed={isDone}
                            aria-label={isDone ? `Снять отметку: ${habit.title}` : `Отметить: ${habit.title}`}
                            disabled={isFuture(day)}
                            onClick={() => board.toggleHabit(habit.id, day)}
                          >
                            {isDone ? <CheckIcon size={11} strokeWidth={2.4} /> : null}
                          </button>
                          <div className="ga-habit-body">
                            <p className="ga-habit-title">
                              {habit.emoji} {habit.title}
                            </p>
                            <div className="ga-week">
                              {Array.from({ length: 7 }, (_, index) => addDays(day, index - 6)).map((date) => (
                                <i
                                  key={date}
                                  className={dates.includes(date) ? "is-on" : ""}
                                  title={`${formatShortDate(date)}${dates.includes(date) ? " — отмечено" : ""}`}
                                />
                              ))}
                              <span className="ga-streak">
                                {streak > 0 ? `${streak} ${plural(streak, ["день", "дня", "дней"])}` : "нет серии"}
                              </span>
                            </div>
                          </div>
                          <button
                            type="button"
                            className="ga-remove"
                            aria-label={`Удалить привычку: ${habit.title}`}
                            onClick={() => board.removeHabit(habit.id)}
                          >
                            <CloseIcon size={12} />
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                )}
                {isFuture(day) ? <p className="ga-note">День ещё не наступил. Отметки доступны для сегодняшнего и прошлых дней.</p> : null}
                <form className="ga-add" onSubmit={submitHabit}>
                  <div className="ga-emojis">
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
                  <div className="ga-add-row">
                    <input
                      value={title}
                      maxLength={60}
                      onChange={(event) => setTitle(event.target.value)}
                      placeholder="Новая привычка"
                      aria-label="Новая привычка"
                    />
                    <button type="submit" aria-label="Добавить привычку">
                      <PlusIcon size={14} />
                    </button>
                  </div>
                </form>
              </Block>

            </aside>

            <main className="ga-main">
              <div className="ga-feed-head">
                <h1 className="ga-section-title">Подборка дня</h1>
                <p className="ga-feed-note">
                  {board.payload ? (
                    <>
                      <span className="ga-num">{reachable}</span> из{" "}
                      <span className="ga-num">{board.payload.sources.length}</span> источников · обновлено{" "}
                      {new Date(board.payload.fetchedAt).toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit" })}
                    </>
                  ) : (
                    "Открытые RSS-ленты, без заглушек"
                  )}
                </p>
                <button type="button" className="ga-link ga-refresh" onClick={board.reload} disabled={board.loading}>
                  <RefreshIcon size={12} className={board.loading ? "is-spinning" : ""} />
                  {board.loading ? "Обновляю" : "Обновить"}
                </button>
              </div>

              {board.payload?.stale ? (
                <p className="ga-warn">Источники сейчас не отвечают. Показываем последнюю загруженную подборку.</p>
              ) : null}
              {failed.length > 0 ? (
                <p className="ga-warn ga-warn-quiet">
                  Не отвечают: {failed.map((source) => `${source.name} (${source.error ?? "ошибка"})`).join(", ")}.
                </p>
              ) : null}
              {board.error && !board.payload ? (
                <div className="ga-empty">
                  <p className="ga-empty-title">Не удалось загрузить новости</p>
                  <p className="ga-note">{board.error}</p>
                  <button type="button" className="ga-button" onClick={board.reload}>
                    Повторить
                  </button>
                </div>
              ) : null}

              {board.change.changed ? (
                <p className="ga-moved">
                  Первая десятка пересчитана: {board.change.up} вверх, {board.change.down} вниз
                  {board.change.examples[0] ? ` · «${board.change.examples[0].title}» ${board.change.examples[0].from} → ${board.change.examples[0].to}` : ""}
                </p>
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
                  <p className="ga-byline">
                    {lead.source} · {hoursAgoLabel(lead.publishedAt, board.now)} ·{" "}
                    {lead.topics.map((topic) => TOPICS[topic].label).join(", ")}
                  </p>
                  <Ledger article={lead} />
                  <div className="ga-votes">
                    <button
                      type="button"
                      data-vote="1"
                      aria-pressed={state.votes[lead.id]?.vote === 1}
                      className={state.votes[lead.id]?.vote === 1 ? "is-on" : ""}
                      onClick={() => board.vote(lead, 1)}
                    >
                      Интересно
                    </button>
                    <button
                      type="button"
                      data-vote="-1"
                      aria-pressed={state.votes[lead.id]?.vote === -1}
                      className={state.votes[lead.id]?.vote === -1 ? "is-on is-down" : ""}
                      onClick={() => board.vote(lead, -1)}
                    >
                      Не интересно
                    </button>
                  </div>
                </article>
              ) : null}

              {!lead && board.loading ? <p className="ga-note">Загружаю ленту…</p> : null}
              {!lead && !board.loading && board.payload ? (
                <p className="ga-note">Источники ответили, но подходящих материалов нет. Попробуйте обновить позже.</p>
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
                      <p className="ga-byline">
                        {article.source} · {hoursAgoLabel(article.publishedAt, board.now)} ·{" "}
                        {article.topics.map((topic) => TOPICS[topic].label).join(", ")}
                      </p>
                      <Ledger article={article} />
                      <div className="ga-votes">
                        <button
                          type="button"
                          data-vote="1"
                          aria-pressed={state.votes[article.id]?.vote === 1}
                          className={state.votes[article.id]?.vote === 1 ? "is-on" : ""}
                          onClick={() => board.vote(article, 1)}
                        >
                          Интересно
                        </button>
                        <button
                          type="button"
                          data-vote="-1"
                          aria-pressed={state.votes[article.id]?.vote === -1}
                          className={state.votes[article.id]?.vote === -1 ? "is-on is-down" : ""}
                          onClick={() => board.vote(article, -1)}
                        >
                          Не интересно
                        </button>
                      </div>
                    </div>
                  </li>
                ))}
              </ol>

              {board.ranked.length > visible ? (
                <button type="button" className="ga-more" onClick={() => setVisible((value) => value + 8)}>
                  Дальше по полосе · ещё {Math.min(8, board.ranked.length - visible)}
                </button>
              ) : null}
            </main>

            <aside className="ga-rail ga-rail-right">
              <Block title="Как устроена подборка" note="Четыре сигнала и их вес">
                {board.change.changed ? (
                  <p className="ga-moved ga-moved-quiet">
                    {board.change.up} вверх, {board.change.down} вниз после вашего действия
                  </p>
                ) : null}
                <div className="ga-signals">
                  {(
                    [
                      ["interestWeight", "Интерес", 2],
                      ["topicFeedbackWeight", "Отметки по теме", 1.5],
                      ["sourceFeedbackWeight", "Источник", 1],
                      ["recencyWeight", "Свежесть", 2],
                    ] as const
                  ).map(([key, label, max]) => (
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
                        onChange={(event) => board.setAdaptation({ [key]: Number(event.target.value) })}
                        style={{
                          backgroundImage: `linear-gradient(to right, var(--ga-ink) ${(state.adaptation[key] / max) * 100}%, var(--ga-rule-soft) ${(state.adaptation[key] / max) * 100}%)`,
                        }}
                      />
                    </label>
                  ))}
                </div>

                <p className="ga-kicker ga-kicker-quiet">Ваши отметки по темам</p>
                {board.topics.length === 0 ? (
                  <p className="ga-note">Пока нет отметок. Нажмите «Интересно» на паре новостей.</p>
                ) : (
                  <dl className="ga-ledger">
                    {board.topics.map((stat) => (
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
                {board.sources.length === 0 ? (
                  <p className="ga-note">Отметки по изданиям появятся вместе с первыми оценками.</p>
                ) : (
                  <dl className="ga-ledger">
                    {board.sources.map((stat) => (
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
                  Отметки по теме считаются как «интересно минус не интересно», но не больше трёх в каждую
                  сторону. Свежесть падает линейно: полный вес в момент публикации, ноль через двое суток.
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

              {board.sign ? (
                <Block title="Гороскоп" note={`${board.sign.name}, ${formatShortDate(day)}`} action={<span className="ga-sign-mark">{board.sign.symbol}</span>}>
                  <Horoscope sign={board.sign.id} date={day} />
                </Block>
              ) : null}
              <Block title="Развлечения" note="Не прогноз, а повод отвлечься">
                <div className="ga-tarot">
                  <p className="ga-kicker ga-kicker-quiet">Карта дня</p>
                  {card && draw ? (
                    <p className="ga-tarot-card">
                      <span className="ga-tarot-name">{card.name}</span>
                      <span className="ga-tarot-state">{draw.reversed ? "перевёрнутая" : "прямая"}</span>
                      <span className="ga-tarot-text">{draw.reversed ? card.reversed : card.upright}</span>
                    </p>
                  ) : (
                    <>
                      <p className="ga-note">{isFuture(day) ? "На будущий день карту не вытянуть." : "Карта появится после вашего действия."}</p>
                      <button type="button" className="ga-link" disabled={isFuture(day)} onClick={() => board.drawTarot(day)}>
                        Вытянуть карту
                      </button>
                    </>
                  )}
                </div>
                <Rule />
                <div className="ga-dice">
                  <div>
                    <p className="ga-kicker ga-kicker-quiet">Кубик</p>
                    <p className="ga-dice-value">{roll ? roll.value : "—"}</p>
                  </div>
                  <div className="ga-dice-side">
                    <button type="button" className="ga-link" onClick={() => board.rollDice()}>
                      Бросить
                    </button>
                    <p className="ga-dice-history">
                      {state.dice.length === 0
                        ? "История пуста"
                        : state.dice.map((item, index) => (
                            <span key={`${item.rolledAt}-${index}`} className="ga-num">
                              {item.value}
                            </span>
                          ))}
                    </p>
                  </div>
                </div>
              </Block>
            </aside>
          </div>
        )}

        <footer className="ga-footer">
          <Rule />
          <p>
            Новости приходят из открытых RSS-лент: Лента.ру, ТАСС, РБК, Коммерсантъ, Habr, iXBT, N+1,
            Чемпионат. Гороскоп, карта дня и кубик — развлечение, не прогноз.
          </p>
          <p>Профиль и история хранятся в localStorage вашего браузера.</p>
        </footer>
      </div>
    </div>
  );
}

function Horoscope({ sign, date }: { sign: string; date: string }) {
  const horoscope = horoscopeFor(sign, date);
  return (
    <>
      <p className="ga-affirmation">{horoscope.affirmation}</p>
      <dl className="ga-ledger">
        {horoscope.areas.map((area) => (
          <div key={area.key} className="ga-ledger-row ga-ledger-row-text">
            <dt>
              <b>{area.label}</b>
              {area.text}
            </dt>
          </div>
        ))}
      </dl>
      <p className="ga-note">
        Развлекательный текст, не прогноз. Счастливое число: <span className="ga-num">{horoscope.luckyNumber}</span>.
      </p>
    </>
  );
}
