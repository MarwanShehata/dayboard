"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { DEFAULT_ADAPTATION, type Adaptation, type VoteMap } from "./ranking";
import type { DiceRoll, Habit, Profile, TarotDraw } from "./types";
import type { Topic } from "./topics";
import { drawCard } from "./tarot";

export const STORAGE_KEY = "dayboard.state.v1";
export const MAX_DICE_HISTORY = 10;

export type AppState = {
  version: 1;
  profile: Profile | null;
  habits: Habit[];
  done: Record<string, string[]>;
  votes: VoteMap;
  adaptation: Adaptation;
  tarot: Record<string, TarotDraw>;
  dice: DiceRoll[];
  updatedAt: string;
};

export function defaultState(): AppState {
  return {
    version: 1,
    profile: null,
    habits: [],
    done: {},
    votes: {},
    adaptation: { ...DEFAULT_ADAPTATION },
    tarot: {},
    dice: [],
    updatedAt: new Date(0).toISOString(),
  };
}

function makeId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) return crypto.randomUUID();
  return `id-${Math.random().toString(36).slice(2, 10)}`;
}

/** Anything read from localStorage goes through here: a broken save should not break the page. */
function sanitise(raw: unknown): AppState {
  const base = defaultState();
  if (!raw || typeof raw !== "object") return base;
  const value = raw as Partial<AppState>;

  const profile =
    value.profile && typeof value.profile.birthDate === "string"
      ? {
          name: typeof value.profile.name === "string" ? value.profile.name : "",
          birthDate: value.profile.birthDate,
          interests: Array.isArray(value.profile.interests) ? (value.profile.interests as Topic[]) : [],
          createdAt: value.profile.createdAt ?? new Date().toISOString(),
        }
      : null;

  return {
    version: 1,
    profile,
    habits: Array.isArray(value.habits)
      ? value.habits.filter((habit): habit is Habit => Boolean(habit && habit.id && habit.title))
      : [],
    done: value.done && typeof value.done === "object" ? (value.done as Record<string, string[]>) : {},
    votes: value.votes && typeof value.votes === "object" ? (value.votes as VoteMap) : {},
    adaptation: { ...DEFAULT_ADAPTATION, ...(value.adaptation ?? {}) },
    tarot: value.tarot && typeof value.tarot === "object" ? (value.tarot as Record<string, TarotDraw>) : {},
    dice: Array.isArray(value.dice) ? value.dice.slice(0, MAX_DICE_HISTORY) : [],
    updatedAt: typeof value.updatedAt === "string" ? value.updatedAt : base.updatedAt,
  };
}

export function loadState(): AppState {
  if (typeof window === "undefined") return defaultState();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultState();
    return sanitise(JSON.parse(raw));
  } catch {
    return defaultState();
  }
}

function persist(state: AppState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Storage can be full or blocked. The session keeps working in memory.
  }
}

export function useDayboard() {
  const [state, setState] = useState<AppState>(defaultState);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setState(loadState());
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    persist(state);
  }, [state, hydrated]);

  const update = useCallback((change: (previous: AppState) => AppState) => {
    setState((previous) => ({ ...change(previous), updatedAt: new Date().toISOString() }));
  }, []);

  const saveProfile = useCallback(
    (input: { name: string; birthDate: string; interests: Topic[] }) => {
      update((previous) => ({
        ...previous,
        profile: {
          name: input.name.trim(),
          birthDate: input.birthDate,
          interests: input.interests,
          createdAt: previous.profile?.createdAt ?? new Date().toISOString(),
        },
      }));
    },
    [update],
  );

  const setInterests = useCallback(
    (interests: Topic[]) => {
      update((previous) => ({
        ...previous,
        profile: previous.profile ? { ...previous.profile, interests } : previous.profile,
      }));
    },
    [update],
  );

  const addHabit = useCallback(
    (title: string, emoji: string) => {
      const trimmed = title.trim();
      if (!trimmed) return;
      update((previous) => ({
        ...previous,
        habits: [
          ...previous.habits,
          { id: makeId(), title: trimmed, emoji, createdAt: new Date().toISOString() },
        ],
      }));
    },
    [update],
  );

  const removeHabit = useCallback(
    (habitId: string) => {
      update((previous) => {
        const done = { ...previous.done };
        delete done[habitId];
        return { ...previous, habits: previous.habits.filter((habit) => habit.id !== habitId), done };
      });
    },
    [update],
  );

  const toggleHabit = useCallback(
    (habitId: string, date: string) => {
      update((previous) => {
        const dates = previous.done[habitId] ?? [];
        const next = dates.includes(date) ? dates.filter((item) => item !== date) : [...dates, date].sort();
        return { ...previous, done: { ...previous.done, [habitId]: next } };
      });
    },
    [update],
  );

  const vote = useCallback(
    (articleId: string, value: 1 | -1, topics: Topic[], source: string) => {
      update((previous) => {
        const votes = { ...previous.votes };
        const existing = votes[articleId];
        if (existing && existing.vote === value) {
          delete votes[articleId];
        } else {
          votes[articleId] = { vote: value, topics, source, at: new Date().toISOString() };
        }
        return { ...previous, votes };
      });
    },
    [update],
  );

  const clearVotes = useCallback(() => {
    update((previous) => ({ ...previous, votes: {} }));
  }, [update]);

  const setAdaptation = useCallback(
    (patch: Partial<Adaptation>) => {
      update((previous) => ({ ...previous, adaptation: { ...previous.adaptation, ...patch } }));
    },
    [update],
  );

  const resetAdaptation = useCallback(() => {
    update((previous) => ({ ...previous, adaptation: { ...DEFAULT_ADAPTATION } }));
  }, [update]);

  const drawTarot = useCallback(
    (date: string) => {
      let result: TarotDraw | null = null;
      update((previous) => {
        if (previous.tarot[date]) return previous;
        const { cardId, reversed } = drawCard();
        result = { date, cardId, reversed, drawnAt: new Date().toISOString() };
        return { ...previous, tarot: { ...previous.tarot, [date]: result } };
      });
      return result;
    },
    [update],
  );

  const rollDice = useCallback(() => {
    const value = 1 + Math.floor(Math.random() * 6);
    update((previous) => ({
      ...previous,
      dice: [{ value, rolledAt: new Date().toISOString() }, ...previous.dice].slice(0, MAX_DICE_HISTORY),
    }));
    return value;
  }, [update]);

  const resetAll = useCallback(() => {
    setState({ ...defaultState(), updatedAt: new Date().toISOString() });
  }, []);

  const doneFor = useMemo(
    () => (habitId: string, date: string) => (state.done[habitId] ?? []).includes(date),
    [state.done],
  );

  return {
    state,
    hydrated,
    actions: {
      saveProfile,
      setInterests,
      addHabit,
      removeHabit,
      toggleHabit,
      vote,
      clearVotes,
      setAdaptation,
      resetAdaptation,
      drawTarot,
      rollDice,
      resetAll,
    },
    doneFor,
  };
}
