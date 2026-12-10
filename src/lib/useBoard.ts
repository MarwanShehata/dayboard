"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useDayboard, type AppState } from "@/lib/store";
import {
  orderChange,
  rankArticles,
  sourceStats,
  topicStats,
  type Adaptation,
  type OrderChange,
  type RankedArticle,
  type Stat,
} from "@/lib/ranking";
import { todayISO } from "@/lib/date";
import { zodiacFor, type ZodiacSign } from "@/lib/zodiac";
import { validateBirthDate } from "@/lib/profile";
import type { NewsPayload } from "@/lib/types";
import type { Topic } from "@/lib/topics";

/**
 * One copy of the behaviour, shared by the three directions. Everything the
 * page knows about the day comes from here, so a direction only decides how it
 * looks, never what it does.
 */

const EMPTY_CHANGE: OrderChange = { changed: false, up: 0, down: 0, examples: [] };

/** Movement is reported for the first screen of news, where it can be read. */
const TOP_WINDOW = 10;

export function greeting(hour: number): string {
  if (hour < 5) return "Доброй ночи";
  if (hour < 12) return "Доброе утро";
  if (hour < 18) return "Добрый день";
  return "Добрый вечер";
}

export function formatWeight(weight: number): string {
  const sign = weight > 0 ? "+" : "";
  return `${sign}${weight.toFixed(2)}`.replace(".", ",");
}

export function useBoard() {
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

  const reload = useCallback(async () => {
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
    void reload();
  }, [hydrated, reload]);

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
    // rankedKey already covers the ordering; the array is new on every render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rankedKey]);

  const topics = useMemo(() => topicStats(state.votes, state.adaptation), [state.votes, state.adaptation]);
  const sources = useMemo(() => sourceStats(state.votes, state.adaptation), [state.votes, state.adaptation]);

  const vote = useCallback(
    (article: RankedArticle, value: 1 | -1) => {
      userAction.current = true;
      actions.vote(article.id, value, article.topics, article.source);
    },
    [actions],
  );

  const resetAll = useCallback(() => {
    if (!window.confirm("Сбросить всё: профиль, привычки, отметки и карты? Действие нельзя отменить.")) return;
    actions.resetAll();
    setChange(EMPTY_CHANGE);
    previousOrder.current = [];
    setSelectedDate(todayISO());
  }, [actions]);

  const clearVotes = useCallback(() => {
    if (!window.confirm("Удалить все отметки «интересно» и «не интересно»? Веса тем обнулятся.")) return;
    userAction.current = true;
    actions.clearVotes();
  }, [actions]);

  const sign: ZodiacSign | null = state.profile ? zodiacFor(state.profile.birthDate) : null;

  return {
    state: state as AppState,
    hydrated,
    today,
    day,
    sign,
    now,
    ranked,
    payload: news,
    loading,
    error,
    change,
    topics,
    sources,
    voteCount: Object.keys(state.votes).length,
    selectDate: setSelectedDate,
    backToToday: () => setSelectedDate(today),
    reload: () => void reload(),
    vote,
    saveProfile: (input: { name: string; birthDate: string; interests: Topic[] }) => {
      userAction.current = true;
      actions.saveProfile(input);
    },
    toggleHabit: actions.toggleHabit,
    addHabit: actions.addHabit,
    removeHabit: actions.removeHabit,
    drawTarot: actions.drawTarot,
    rollDice: actions.rollDice,
    setAdaptation: (patch: Partial<Adaptation>) => {
      userAction.current = true;
      actions.setAdaptation(patch);
    },
    resetAdaptation: () => {
      userAction.current = true;
      actions.resetAdaptation();
    },
    clearVotes,
    resetAll,
  };
}

export type Board = ReturnType<typeof useBoard>;

/** The profile form behaves the same in every direction; only the markup differs. */
export function useProfileForm(board: Board) {
  const profile = board.state.profile;
  const [name, setName] = useState(profile?.name ?? "");
  const [birthDate, setBirthDate] = useState(profile?.birthDate ?? "");
  const [interests, setInterests] = useState<Topic[]>(profile?.interests ?? []);
  const [error, setError] = useState<string | null>(null);

  const open = useCallback(() => {
    setName(profile?.name ?? "");
    setBirthDate(profile?.birthDate ?? "");
    setInterests(profile?.interests ?? []);
    setError(null);
  }, [profile]);

  const toggle = useCallback((topic: Topic, max = 8) => {
    setError(null);
    setInterests((current) => {
      if (current.includes(topic)) return current.filter((item) => item !== topic);
      if (current.length >= max) return current;
      return [...current, topic];
    });
  }, []);

  const submit = useCallback(() => {
    const problem = validateBirthDate(birthDate);
    if (problem) {
      setError(problem);
      return false;
    }
    if (interests.length === 0) {
      setError("Выберите хотя бы один интерес, иначе подборка будет случайной.");
      return false;
    }
    board.saveProfile({ name, birthDate, interests });
    setError(null);
    return true;
  }, [birthDate, interests, name, board]);

  return { name, setName, birthDate, setBirthDate, interests, setInterests, toggle, error, submit, open, setError };
}

export type ProfileForm = ReturnType<typeof useProfileForm>;
