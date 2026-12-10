"use client";

import { useMemo, useState } from "react";
import { formatWeight, greeting, useBoard, useProfileForm } from "../useBoard";
import { CheckIcon, ChevronLeftIcon, ChevronRightIcon, CloseIcon, PlusIcon, RefreshIcon } from "../icons";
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

const WEEKDAYS = ["пн", "вт", "ср", "чт", "пт", "сб", "вс"];
const EMOJI = ["🌱", "💪", "📚", "🧘", "💧", "🛠", "🎧", "🌙"];

/** Short names for the four signals; the full sentence is in the tooltip. */
const KIND: Record<string, string> = {
  interest: "интересы",
  topic: "тема",
  source: "издание",
  recency: "свежесть",
};

export function DnevnikBoard() {
  const board = useBoard();
  const form = useProfileForm(board);
  const [editing, setEditing] = useState(false);
  const [visible, setVisible] = useState(6);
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
  const draw = state.tarot[day];
  const card = draw ? cardById(draw.cardId) : null;
  const horoscope = board.sign ? horoscopeFor(board.sign.id, day) : null;
  const parsed = parseISODate(day);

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
    <div className="dn">
      <div className="dn-page">
        <header className="dn-head">
          <div className="dn-date">
            <span className="dn-day">{parsed.getDate()}</span>
            <span className="dn-month">
              {capitalise(new Intl.DateTimeFormat("ru-RU", { month: "long" }).format(parsed))}
              <em>{capitalise(new Intl.DateTimeFormat("ru-RU", { weekday: "long" }).format(parsed))}</em>
            </span>
            <button type="button" className="dn-edit" onClick={() => {
              form.open();
              setEditing((value) => !value);
            }}>
              {editing ? "свернуть" : "профиль"}
            </button>
          </div>

          <p className="dn-greet">
            {greeting(hour)}
            {profile?.name ? `, ${profile.name}` : ""}.
          </p>
          <p className="dn-sub">
            {profile ? (
              <>
                {age} {plural(age, ["год", "года", "лет"])}, {board.sign?.name.toLowerCase()}. Отмечено {doneToday} из{" "}
                {state.habits.length}.
              </>
            ) : (
              "Заполните профиль, чтобы собрать день."
            )}
          </p>

          {editing && profile ? (
            <form
              className="dn-form"
              onSubmit={(event) => {
                event.preventDefault();
                if (form.submit()) setEditing(false);
              }}
            >
              <label>
                <span>Как обращаться</span>
                <input value={form.name} onChange={(event) => form.setName(event.target.value)} />
              </label>
              <label>
                <span>Дата рождения</span>
                <input type="date" max={todayISO()} value={form.birthDate} onChange={(event) => form.setBirthDate(event.target.value)} />
              </label>
              <div className="dn-interests">
                <span>Интересы</span>
                <div>
                  {TOPIC_IDS.map((topic) => (
                    <button
                      key={topic}
                      type="button"
                      aria-pressed={form.interests.includes(topic)}
                      onClick={() => form.toggle(topic)}
                      className={form.interests.includes(topic) ? "is-on" : ""}
                    >
                      {TOPICS[topic].label}
                    </button>
                  ))}
                </div>
              </div>
              {form.error ? <p className="dn-error">{form.error}</p> : null}
              <button type="submit" className="dn-save">
                Сохранить
              </button>
            </form>
          ) : null}
        </header>

        {!profile ? (
          <form
            className="dn-form dn-form-first"
            onSubmit={(event) => {
              event.preventDefault();
              form.submit();
            }}
          >
            <p className="dn-first-lead">
              Дата рождения нужна для возраста и гороскопа, интересы решают, какие новости поднимаются наверх.
              Всё хранится в этом браузере.
            </p>
            <label>
              <span>Как к вам обращаться</span>
              <input value={form.name} onChange={(event) => form.setName(event.target.value)} placeholder="можно пропустить" />
            </label>
            <label>
              <span>Дата рождения</span>
              <input type="date" required max={todayISO()} value={form.birthDate} onChange={(event) => form.setBirthDate(event.target.value)} />
            </label>
            <div className="dn-interests">
              <span>Что вам интересно</span>
              <div>
                {TOPIC_IDS.map((topic) => (
                  <button
                    key={topic}
                    type="button"
                    aria-pressed={form.interests.includes(topic)}
                    onClick={() => form.toggle(topic)}
                    className={form.interests.includes(topic) ? "is-on" : ""}
                  >
                    {TOPICS[topic].label}
                  </button>
                ))}
              </div>
            </div>
            {form.error ? <p className="dn-error">{form.error}</p> : null}
            <button type="submit" className="dn-save">
              Открыть мой день
            </button>
          </form>
        ) : (
          <>
            <section className="dn-sec">
              <h2 className="dn-h">
                Привычки
                <em>
                  {doneToday} из {state.habits.length}
                </em>
              </h2>

              {state.habits.length === 0 ? (
                <p className="dn-empty">Пока пусто. Добавьте первую привычку, например «10 минут растяжки».</p>
              ) : (
                <ul className="dn-habits">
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
                          className="dn-check"
                          aria-pressed={isDone}
                          aria-label={isDone ? `Снять отметку: ${habit.title}` : `Отметить: ${habit.title}`}
                          disabled={isFuture(day)}
                          onClick={() => board.toggleHabit(habit.id, day)}
                        >
                          {isDone ? <CheckIcon size={13} strokeWidth={2.2} /> : null}
                        </button>
                        <div className="dn-habit-body">
                          <p className="dn-habit-title">{habit.title}</p>
                          <p className="dn-habit-meta">
                            {streak > 0 ? `${streak} ${plural(streak, ["день", "дня", "дней"])} подряд` : "серия не начата"}
                            <span className="dn-week">
                              {Array.from({ length: 7 }, (_, index) => addDays(day, index - 6)).map((date) => (
                                <i key={date} className={dates.includes(date) ? "is-on" : ""} />
                              ))}
                            </span>
                          </p>
                        </div>
                        <button
                          type="button"
                          className="dn-x"
                          aria-label={`Удалить привычку: ${habit.title}`}
                          onClick={() => board.removeHabit(habit.id)}
                        >
                          <CloseIcon size={13} />
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}

              <form className="dn-add" onSubmit={submitHabit}>
                <div className="dn-emojis">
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
                <div className="dn-add-row">
                  <input
                    value={title}
                    maxLength={60}
                    onChange={(event) => setTitle(event.target.value)}
                    placeholder="Новая привычка"
                    aria-label="Новая привычка"
                  />
                  <button type="submit" aria-label="Добавить привычку">
                    <PlusIcon size={15} />
                  </button>
                </div>
              </form>
              {isFuture(day) ? <p className="dn-note">День ещё не наступил: отметки доступны с сегодняшнего дня и раньше.</p> : null}
            </section>

            <section className="dn-sec">
              <h2 className="dn-h">
                Календарь
                <em>{formatShortDate(day)}</em>
              </h2>
              <div className="dn-cal-head">
                <button type="button" aria-label="Предыдущий месяц" onClick={() => shiftMonth(-1)}>
                  <ChevronLeftIcon size={15} />
                </button>
                <p>{capitalise(formatMonthYear(view.year, view.month))}</p>
                <button type="button" aria-label="Следующий месяц" onClick={() => shiftMonth(1)}>
                  <ChevronRightIcon size={15} />
                </button>
                {day !== today ? (
                  <button type="button" className="dn-today" onClick={board.backToToday}>
                    к сегодня
                  </button>
                ) : null}
              </div>
              <div className="dn-weekdays">
                {WEEKDAYS.map((weekday) => (
                  <span key={weekday}>{weekday}</span>
                ))}
              </div>
              <div className="dn-grid">
                {cells.map((iso, index) => {
                  if (!iso) return <span key={`gap-${index}`} />;
                  const marked = counts.get(iso) ?? 0;
                  return (
                    <button
                      key={iso}
                      type="button"
                      aria-pressed={iso === day}
                      onClick={() => board.selectDate(iso)}
                      className={`dn-cell ${iso === day ? "is-on" : ""} ${iso === today ? "is-today" : ""} ${
                        iso > today ? "is-future" : ""
                      }`}
                    >
                      {Number(iso.slice(8))}
                      {marked > 0 ? <i aria-hidden /> : null}
                    </button>
                  );
                })}
              </div>
            </section>

            <section className="dn-sec">
              <h2 className="dn-h">
                Читать
                <em>
                  {board.payload ? (
                    <>
                      {reachable} из {board.payload.sources.length} источников
                    </>
                  ) : (
                    "загрузка"
                  )}
                </em>
              </h2>

              {board.change.changed ? (
                <p className="dn-moved">
                  Порядок пересчитан: {board.change.up} вверх, {board.change.down} вниз.
                </p>
              ) : null}
              {board.payload?.stale ? <p className="dn-moved">Источники не отвечают, показана последняя подборка.</p> : null}
              {failed.length > 0 ? <p className="dn-note">Не отвечают: {failed.map((source) => source.name).join(", ")}.</p> : null}
              {board.error && !board.payload ? (
                <div className="dn-error-block">
                  <p>{board.error}</p>
                  <button type="button" onClick={board.reload}>
                    Повторить
                  </button>
                </div>
              ) : null}

              <ol className="dn-feed">
                {board.ranked.slice(0, visible).map((article, index) => {
                  const vote = state.votes[article.id]?.vote;
                  return (
                    <li key={article.id} className={index === 0 ? "dn-story dn-story-lead" : "dn-story"}>
                      <p className="dn-story-meta">
                        {article.source} · {hoursAgoLabel(article.publishedAt, board.now)} ·{" "}
                        {article.topics.map((topic) => TOPICS[topic].label).join(", ")}
                      </p>
                      <h3 className="dn-story-title">
                        <a href={article.link} target="_blank" rel="noopener noreferrer">
                          {article.title}
                        </a>
                      </h3>
                      {index === 0 && article.summary ? <p className="dn-story-deck">{article.summary}</p> : null}
                      <p className="dn-why">
                        Почему здесь:{" "}
                        {article.reasons.map((reason, reasonIndex) => (
                          <span key={reasonIndex} title={reason.text}>
                            {reasonIndex > 0 ? " · " : ""}
                            {reason.kind === "none" ? "нет совпадений" : KIND[reason.kind]}{" "}
                            {reason.kind === "none" ? "" : formatWeight(reason.weight)}
                          </span>
                        ))}
                        . Итог {article.score.toFixed(2).replace(".", ",")}.
                      </p>
                      <div className="dn-votes">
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
                          className={vote === -1 ? "is-on" : ""}
                          onClick={() => board.vote(article, -1)}
                        >
                          Не интересно
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ol>

              <div className="dn-feed-foot">
                {board.ranked.length > visible ? (
                  <button type="button" onClick={() => setVisible((value) => value + 6)}>
                    Ещё {Math.min(6, board.ranked.length - visible)}
                  </button>
                ) : null}
                <button type="button" onClick={board.reload} disabled={board.loading}>
                  <RefreshIcon size={13} className={board.loading ? "is-spinning" : ""} />
                  {board.loading ? "Обновляю" : "Обновить"}
                </button>
              </div>
            </section>

            <section className="dn-sec">
              <h2 className="dn-h">
                Вечер
                <em>{formatLongDate(day)}</em>
              </h2>
              <div className="dn-evening">
                {horoscope && board.sign ? (
                  <article className="dn-card">
                    <p className="dn-card-label">
                      Гороскоп · {board.sign.name} {board.sign.symbol}
                    </p>
                    <p className="dn-card-quote">{horoscope.affirmation}</p>
                    <dl>
                      {horoscope.areas.map((area) => (
                        <div key={area.key}>
                          <dt>{area.label}</dt>
                          <dd>{area.text}</dd>
                        </div>
                      ))}
                    </dl>
                    <p className="dn-note">Развлечение, не прогноз. Число дня: {horoscope.luckyNumber}.</p>
                  </article>
                ) : null}

                <article className="dn-card">
                  <p className="dn-card-label">Карта дня</p>
                  {card && draw ? (
                    <>
                      <p className="dn-card-quote">
                        {card.name}
                        <span className="dn-card-state">{draw.reversed ? "перевёрнутая" : "прямая"}</span>
                      </p>
                      <p className="dn-card-text">{draw.reversed ? card.reversed : card.upright}</p>
                    </>
                  ) : (
                    <>
                      <p className="dn-card-text">
                        {isFuture(day) ? "На будущий день карту не вытянуть." : "Карта появится после вашего действия."}
                      </p>
                      <button type="button" className="dn-card-action" disabled={isFuture(day)} onClick={() => board.drawTarot(day)}>
                        Вытянуть карту
                      </button>
                    </>
                  )}
                  <p className="dn-note">Одна карта на дату, повторно ту же дату не вытянуть.</p>
                </article>

                <article className="dn-card">
                  <p className="dn-card-label">Кубик</p>
                  <p className="dn-dice-value">{state.dice[0]?.value ?? "—"}</p>
                  <button type="button" className="dn-card-action" onClick={() => board.rollDice()}>
                    Бросить
                  </button>
                  <p className="dn-dice-history">{state.dice.length ? state.dice.map((item) => item.value).join(" · ") : "история пуста"}</p>
                  <p className="dn-note">Храним последние десять бросков.</p>
                </article>
              </div>
            </section>

            <section className="dn-sec">
              <h2 className="dn-h">
                Подборка
                <em>как считается порядок</em>
              </h2>
              <p className="dn-lead">
                Каждая новость получает вес из четырёх сигналов. Числа можно менять и смотреть, как едет порядок.
              </p>
              <div className="dn-signals">
                {(
                  [
                    ["interestWeight", "Интерес", 2, "совпадение с вашими интересами"],
                    ["topicFeedbackWeight", "Отметки по теме", 1.5, "ваши «интересно» внутри темы"],
                    ["sourceFeedbackWeight", "Источник", 1, "отношение к изданию"],
                    ["recencyWeight", "Свежесть", 2, "надбавка за свежую публикацию"],
                  ] as const
                ).map(([key, label, max, hint]) => (
                  <label key={key} className="dn-signal">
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
                        backgroundImage: `linear-gradient(to right, var(--dn-ink) ${(state.adaptation[key] / max) * 100}%, var(--dn-line) ${(state.adaptation[key] / max) * 100}%)`,
                      }}
                    />
                    <em>{hint}</em>
                  </label>
                ))}
              </div>

              <div className="dn-stats">
                <div>
                  <p className="dn-card-label">По темам</p>
                  {board.topics.length === 0 ? (
                    <p className="dn-note">Пока нет отметок.</p>
                  ) : (
                    <ul>
                      {board.topics.map((stat) => (
                        <li key={stat.key}>
                          <span>{stat.label}</span>
                          <em>
                            {stat.likes}/{stat.dislikes}
                          </em>
                          <b>{formatWeight(stat.weight)}</b>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
                <div>
                  <p className="dn-card-label">По изданиям</p>
                  {board.sources.length === 0 ? (
                    <p className="dn-note">Пока нет отметок.</p>
                  ) : (
                    <ul>
                      {board.sources.map((stat) => (
                        <li key={stat.key}>
                          <span>{stat.label}</span>
                          <em>
                            {stat.likes}/{stat.dislikes}
                          </em>
                          <b>{formatWeight(stat.weight)}</b>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>

              <div className="dn-actions">
                <button type="button" onClick={board.resetAdaptation}>
                  Сбросить веса
                </button>
                <button type="button" onClick={board.clearVotes} disabled={board.voteCount === 0}>
                  Очистить отметки ({board.voteCount})
                </button>
                <button type="button" className="dn-danger" onClick={board.resetAll}>
                  Сбросить всё
                </button>
              </div>
            </section>
          </>
        )}

        <footer className="dn-foot">
          <p>
            Новости приходят из открытых RSS-лент: Лента.ру, ТАСС, РБК, Коммерсантъ, Habr, iXBT, N+1, Чемпионат.
            Гороскоп, карта дня и кубик — развлечение, не прогноз.
          </p>
          <p>Профиль и история хранятся в localStorage вашего браузера.</p>
        </footer>
      </div>
    </div>
  );
}
