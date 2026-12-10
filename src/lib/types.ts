import type { Topic } from "./topics";

/** One news item as it arrives from the server route. */
export type Article = {
  id: string;
  title: string;
  link: string;
  source: string;
  publishedAt: string;
  summary: string;
  topics: Topic[];
};

export type SourceStatus = {
  name: string;
  url: string;
  ok: boolean;
  count: number;
  error?: string;
};

export type NewsPayload = {
  articles: Article[];
  sources: SourceStatus[];
  fetchedAt: string;
  stale: boolean;
};

export type Habit = {
  id: string;
  title: string;
  emoji: string;
  createdAt: string;
};

export type Profile = {
  name: string;
  birthDate: string;
  interests: Topic[];
  createdAt: string;
};

export type TarotDraw = {
  date: string;
  cardId: number;
  reversed: boolean;
  drawnAt: string;
};

export type DiceRoll = {
  value: number;
  rolledAt: string;
};
