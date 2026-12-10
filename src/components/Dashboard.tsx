"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Onboarding } from "./Onboarding";
import { ProfileTile } from "./ProfileTile";
import { CalendarTile } from "./CalendarTile";
import { HabitsTile } from "./HabitsTile";
import { HoroscopeTile } from "./HoroscopeTile";
import { TarotTile } from "./TarotTile";
import { DiceTile } from "./DiceTile";
import { NewsTile } from "./NewsTile";
import { AdaptationTile } from "./AdaptationTile";
import { useDayboard } from "@/lib/store";
import { formatLongDate, formatShortDate, formatWeekday, todayISO } from "@/lib/date";
import { zodiacFor } from "@/lib/zodiac";
import {
  orderChange,
  rankArticles,
  sourceStats,
  topicStats,
  type OrderChange,
  type RankedArticle,
} from "@/lib/ranking";
import type { NewsPayload } from "@/lib/types";
import type { Topic } from "@/lib/topics";

const EMPTY_CHANGE: OrderChange = { changed: false, up: 0, down: 0, examples: [] };

/** Movement is reported for the first screen of news, where it is readable. */
const TOP_WINDOW = 10;

const SKELETON_BLOCKS = [
  "lg:col-span-4 h-64",
  "lg:col-span-5 h-64",
  "lg:col-span-3 h-64",
  "lg:col-span-8 h-80",
  "lg:col-span-4 h-64",
  "lg:col-span-12 h-40",
];

function greeting(hour: number): string {
  if (hour < 5) return "Доброй ночи";
  if (hour < 12) return "Доброе утро";
  if (hour < 18) return "Добрый день";
  return "Добрый вечер";
}

function LoadingLayout() {
  return (
    <div className="grid gap-4 lg:grid-cols-12" aria-hidden>
      {SKELETON_BLOCKS.map((classes) => (
        <div
          key={classes}
          className={`animate-pulse rounded-tile border border-line bg-card shadow-tile ${classes}`}
        />
      ))}
    </div>
  );
}

export function Dashboard() {
  const { state, hydrated, actions } = useDayboard();
  const [selectedDate, setSelectedDate] = useState<string>("");
  const [news, setNews] = useState<NewsPayload | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [now, setNow] = useState(() => Date.now());
  const [change, setChange] = useState<OrderChange>(EMPTY_CHANGE);

  const previousOrder = useRef<string[]>([]);
  const userAction = useRef(false);

  const today = todayISO();
  const day = selectedDate || today;

  useEffect(() => {
    setSelectedDate(todayISO());
  }, []);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 60_000);
    return () => window.clearInterval(timer);
  }, []);

  const loadNews = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/news", { cache: "no-store" });
      const payload = (await response.json()) as NewsPayload;
      setNews(payload);
      if (!response.ok) {
        setError("Ни один источник не ответил. Проверьте соединение и повторите.");
      }
    } catch {
      setError("Сервер новостей не ответил. Проверьте соединение и нажмите «Повторить».");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    void loadNews();
  }, [hydrated, loadNews]);

  const interests = state.profile?.interests ?? [];

  const ranked: RankedArticle[] = useMemo(() => {
    if (!news || interests.length === 0) return [];
    return rankArticles(news.articles, {
      interests,
      votes: state.votes,
      adaptation: state.adaptation,
      now,
    });
  }, [news, interests, state.votes, state.adaptation, now]);

  const rankedKey = ranked.map((article) => article.id).join("|");

  useEffect(() => {
    if (!rankedKey) return;
    const previous = previousOrder.current;
    if (userAction.current && previous.length > 0) {
      setChange(orderChange(previous, ranked.slice(0, TOP_WINDOW)));
    }
    userAction.current = false;
    previousOrder.current = ranked.slice(0, TOP_WINDOW).map((article) => article.id);
    // rankedKey already covers the ordering; the array itself is new each render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rankedKey]);

  const topics = useMemo(() => topicStats(state.votes, state.adaptation), [state.votes, state.adaptation]);
  const sources = useMemo(() => sourceStats(state.votes, state.adaptation), [state.votes, state.adaptation]);

  function handleVote(article: RankedArticle, value: 1 | -1) {
    userAction.current = true;
    actions.vote(article.id, value, article.topics, article.source);
  }

  function handleProfileSave(input: { name: string; birthDate: string; interests: Topic[] }) {
    userAction.current = true;
    actions.saveProfile(input);
  }

  function handleResetParams() {
    userAction.current = true;
    actions.resetAdaptation();
  }

  function handleClearVotes() {
    if (!window.confirm("Удалить все отметки «интересно» и «не интересно»? Веса тем обнулятся.")) return;
    userAction.current = true;
    actions.clearVotes();
  }

  function handleResetAll() {
    if (!window.confirm("Сбросить всё: профиль, привычки, отметки и карты? Действие нельзя отменить.")) return;
    actions.resetAll();
    setChange(EMPTY_CHANGE);
    previousOrder.current = [];
    setSelectedDate(todayISO());
  }

  if (!hydrated) {
    return (
      <main className="mx-auto max-w-[1180px] px-4 py-8 lg:px-8">
        <LoadingLayout />
      </main>
    );
  }

  const sign = state.profile ? zodiacFor(state.profile.birthDate) : null;
  const hour = new Date().getHours();

  return (
    <main className="mx-auto max-w-[1180px] px-4 py-8 lg:px-8 lg:py-10">
      <header className="mb-6 flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-accent">Dayboard</p>
          <h1 className="mt-1 text-2xl font-semibold leading-tight lg:text-[28px]">
            {greeting(hour)}
            {state.profile?.name ? `, ${state.profile.name}` : ""}
          </h1>
          <p className="mt-1 text-sm capitalize text-muted">
            {formatWeekday(today)}, {formatLongDate(today)}
          </p>
        </div>

        {state.profile && day !== today ? (
          <div className="flex items-center gap-2 rounded-xl border border-line bg-card px-3 py-2 text-xs shadow-tile">
            <span className="text-muted">Вы смотрите {formatShortDate(day)}</span>
            <button
              type="button"
              onClick={() => setSelectedDate(today)}
              className="rounded-lg bg-accentSoft px-2 py-1 font-medium text-accent transition hover:opacity-80"
            >
              Вернуться к сегодня
            </button>
          </div>
        ) : null}
      </header>

      {!state.profile ? (
        <Onboarding onSave={handleProfileSave} />
      ) : (
        <div className="grid gap-4 lg:grid-cols-12">
          <ProfileTile profile={state.profile} onSave={handleProfileSave} />

          <CalendarTile
            selectedDate={day}
            onSelect={setSelectedDate}
            habits={state.habits}
            done={state.done}
          />

          <HabitsTile
            habits={state.habits}
            done={state.done}
            selectedDate={day}
            onToggle={actions.toggleHabit}
            onAdd={actions.addHabit}
            onRemove={actions.removeHabit}
          />

          <NewsTile
            ranked={ranked}
            payload={news}
            loading={loading}
            error={error}
            votes={state.votes}
            now={now}
            onVote={handleVote}
            onRetry={() => void loadNews()}
          />

          <div className="grid content-start gap-4 lg:col-span-4">
            {sign ? <HoroscopeTile sign={sign} date={day} /> : null}
            <TarotTile draw={state.tarot[day]} date={day} onDraw={actions.drawTarot} />
            <DiceTile rolls={state.dice} onRoll={actions.rollDice} />
          </div>

          <AdaptationTile
            adaptation={state.adaptation}
            votes={state.votes}
            topicStats={topics}
            sourceStats={sources}
            change={change}
            onSet={(patch) => {
              userAction.current = true;
              actions.setAdaptation(patch);
            }}
            onResetParams={handleResetParams}
            onClearVotes={handleClearVotes}
            onResetAll={handleResetAll}
          />
        </div>
      )}

      <footer className="mt-8 flex flex-col gap-1 text-[11px] leading-relaxed text-muted">
        <p>
          Новости приходят из открытых RSS-лент: Лента.ру, ТАСС, РБК, Коммерсантъ, Habr, iXBT, N+1,
          Чемпионат. Гороскоп, карта дня и кубик — развлечение, не прогноз.
        </p>
        <p>Профиль и история хранятся в localStorage вашего браузера.</p>
      </footer>
    </main>
  );
}
