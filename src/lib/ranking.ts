import type { Article } from "./types";
import { topicLabel, type Topic } from "./topics";

/**
 * Ranking is a small, readable scoring function. Every point a story gets is
 * traceable to one of four signals, and each signal comes back as a reason so
 * the UI can explain the order instead of hiding it.
 */
export type Adaptation = {
  interestWeight: number;
  topicFeedbackWeight: number;
  sourceFeedbackWeight: number;
  recencyWeight: number;
};

export const DEFAULT_ADAPTATION: Adaptation = {
  interestWeight: 1,
  topicFeedbackWeight: 0.5,
  sourceFeedbackWeight: 0.3,
  recencyWeight: 1.2,
};

export type Vote = {
  vote: 1 | -1;
  topics: Topic[];
  source: string;
  at: string;
};

export type VoteMap = Record<string, Vote>;

export type ReasonKind = "interest" | "topic" | "source" | "recency" | "none";

export type RankReason = {
  kind: ReasonKind;
  text: string;
  weight: number;
};

export type RankedArticle = Article & {
  score: number;
  reasons: RankReason[];
  matchedTopics: Topic[];
};

export type Stat = { key: string; label: string; likes: number; dislikes: number; net: number; weight: number };

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function round(value: number): number {
  return Math.round(value * 100) / 100;
}

export function topicStats(votes: VoteMap, adaptation: Adaptation): Stat[] {
  const buckets = new Map<Topic, { likes: number; dislikes: number }>();
  for (const vote of Object.values(votes)) {
    for (const topic of vote.topics) {
      const bucket = buckets.get(topic) ?? { likes: 0, dislikes: 0 };
      if (vote.vote === 1) bucket.likes += 1;
      else bucket.dislikes += 1;
      buckets.set(topic, bucket);
    }
  }
  return [...buckets.entries()]
    .map(([topic, { likes, dislikes }]) => {
      const net = clamp(likes - dislikes, -3, 3);
      return {
        key: topic,
        label: topicLabel(topic),
        likes,
        dislikes,
        net,
        weight: round(net * adaptation.topicFeedbackWeight),
      };
    })
    .sort((a, b) => Math.abs(b.net) - Math.abs(a.net) || a.label.localeCompare(b.label, "ru"));
}

export function sourceStats(votes: VoteMap, adaptation: Adaptation): Stat[] {
  const buckets = new Map<string, { likes: number; dislikes: number }>();
  for (const vote of Object.values(votes)) {
    const bucket = buckets.get(vote.source) ?? { likes: 0, dislikes: 0 };
    if (vote.vote === 1) bucket.likes += 1;
    else bucket.dislikes += 1;
    buckets.set(vote.source, bucket);
  }
  return [...buckets.entries()]
    .map(([source, { likes, dislikes }]) => {
      const net = clamp(likes - dislikes, -3, 3);
      return {
        key: source,
        label: source,
        likes,
        dislikes,
        net,
        weight: round(net * adaptation.sourceFeedbackWeight),
      };
    })
    .sort((a, b) => Math.abs(b.net) - Math.abs(a.net) || a.label.localeCompare(b.label, "ru"));
}

type RankOptions = {
  interests: Topic[];
  votes: VoteMap;
  adaptation: Adaptation;
  now: number;
};

export function rankArticles(articles: Article[], options: RankOptions): RankedArticle[] {
  const { interests, votes, adaptation, now } = options;
  const byTopic = new Map(topicStats(votes, adaptation).map((stat) => [stat.key, stat]));
  const bySource = new Map(sourceStats(votes, adaptation).map((stat) => [stat.key, stat]));

  const ranked = articles.map<RankedArticle>((article) => {
    const reasons: RankReason[] = [];
    const matchedTopics = article.topics.filter((topic) => interests.includes(topic));
    let score = 0;

    if (matchedTopics.length > 0) {
      const weight = matchedTopics.length * adaptation.interestWeight;
      score += weight;
      reasons.push({
        kind: "interest",
        weight: round(weight),
        text: `Ваши интересы: ${matchedTopics.map(topicLabel).join(", ")}`,
      });
    }

    for (const topic of article.topics) {
      const stat = byTopic.get(topic);
      if (!stat || stat.net === 0) continue;
      score += stat.weight;
      reasons.push({
        kind: "topic",
        weight: stat.weight,
        text: `Отметки по теме «${stat.label}»: ${stat.likes} интересно, ${stat.dislikes} не интересно`,
      });
    }

    const sourceStat = bySource.get(article.source);
    if (sourceStat && sourceStat.net !== 0) {
      score += sourceStat.weight;
      reasons.push({
        kind: "source",
        weight: sourceStat.weight,
        text: `Ваши отметки на «${article.source}»: ${sourceStat.likes} интересно, ${sourceStat.dislikes} не интересно`,
      });
    }

    const published = new Date(article.publishedAt).getTime();
    const ageHours = Number.isNaN(published) ? 24 : Math.max(0, (now - published) / 3_600_000);
    const freshness = adaptation.recencyWeight * Math.max(0, 1 - ageHours / 48);
    if (freshness > 0.05) {
      score += freshness;
      reasons.push({
        kind: "recency",
        weight: round(freshness),
        text: ageHours < 1 ? "Опубликовано только что" : `Свежесть: ${Math.round(ageHours)} ч с публикации`,
      });
    }

    if (reasons.length === 0) {
      reasons.push({
        kind: "none",
        weight: 0,
        text: "Нет совпадений с интересами, обычный поток",
      });
    }

    return { ...article, score: round(score), reasons, matchedTopics };
  });

  ranked.sort((a, b) => b.score - a.score || new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime());
  return ranked;
}

export type OrderChange = {
  changed: boolean;
  up: number;
  down: number;
  examples: { title: string; from: number; to: number }[];
};

/** Compares two orderings of the same feed so the UI can say what moved. */
export function orderChange(previous: string[], next: RankedArticle[]): OrderChange {
  if (previous.length === 0) return { changed: false, up: 0, down: 0, examples: [] };
  const before = new Map(previous.map((id, index) => [id, index]));
  let up = 0;
  let down = 0;
  const examples: OrderChange["examples"] = [];

  next.forEach((article, index) => {
    const previousIndex = before.get(article.id);
    if (previousIndex === undefined) return;
    if (index < previousIndex) {
      up += 1;
      if (examples.length < 3) examples.push({ title: article.title, from: previousIndex + 1, to: index + 1 });
    } else if (index > previousIndex) {
      down += 1;
    }
  });

  return { changed: up + down > 0, up, down, examples };
}
