import { XMLParser } from "fast-xml-parser";
import { tagArticle, type Topic } from "./topics";
import type { Article, NewsPayload, SourceStatus } from "./types";

/**
 * Server side only. Pulls a few public RSS feeds, normalises the items and
 * tags them. No API keys: the app has to run for a reviewer without anyone
 * signing up for anything.
 */
type Feed = {
  name: string;
  url: string;
  fallback: Topic[];
};

export const FEEDS: Feed[] = [
  { name: "Лента.ру", url: "https://lenta.ru/rss/news", fallback: [] },
  { name: "ТАСС", url: "https://tass.ru/rss/v2.xml", fallback: ["politics"] },
  { name: "РБК", url: "https://rssexport.rbc.ru/rbcnews/news/30/full.rss", fallback: ["business"] },
  { name: "Коммерсантъ", url: "https://www.kommersant.ru/RSS/news.xml", fallback: ["business"] },
  { name: "Habr", url: "https://habr.com/ru/rss/news/?fl=ru", fallback: ["tech"] },
  { name: "iXBT", url: "https://www.ixbt.com/export/news.rss", fallback: ["tech", "gadgets"] },
  { name: "N+1", url: "https://nplus1.ru/rss", fallback: ["science"] },
  { name: "Чемпионат", url: "https://www.championat.com/rss/news/", fallback: ["sport"] },
];

const PER_FEED_LIMIT = 15;
const MAX_AGE_DAYS = 7;

const parser = new XMLParser({
  ignoreAttributes: false,
  trimValues: true,
  parseTagValue: false,
  processEntities: true,
});

type Node = string | number | { "#text"?: string | number; "@_href"?: string } | undefined;

function asText(node: Node): string {
  if (node === undefined || node === null) return "";
  if (typeof node === "string") return node;
  if (typeof node === "number") return String(node);
  if (typeof node === "object") {
    if (node["#text"] !== undefined) return String(node["#text"]);
    if (node["@_href"]) return node["@_href"];
  }
  return "";
}

const ENTITIES: Record<string, string> = {
  "&amp;": "&",
  "&lt;": "<",
  "&gt;": ">",
  "&quot;": '"',
  "&apos;": "'",
  "&nbsp;": " ",
  "&laquo;": "«",
  "&raquo;": "»",
  "&mdash;": "—",
  "&ndash;": "–",
  "&hellip;": "…",
};

function cleanText(raw: string): string {
  return raw
    .replace(/<[^>]*>/g, " ")
    .replace(/&#(\d+);/g, (_, code: string) => String.fromCharCode(Number(code)))
    .replace(/&#x([0-9a-f]+);/gi, (_, code: string) => String.fromCharCode(parseInt(code, 16)))
    .replace(/&[a-z]+;/gi, (entity) => ENTITIES[entity.toLowerCase()] ?? " ")
    .replace(/\s+/g, " ")
    .trim();
}

function shorten(text: string, limit: number): string {
  if (text.length <= limit) return text;
  const cut = text.slice(0, limit);
  const lastSpace = cut.lastIndexOf(" ");
  return `${cut.slice(0, lastSpace > 40 ? lastSpace : limit).trim()}…`;
}

function hashId(text: string): string {
  let hash = 5381;
  for (let index = 0; index < text.length; index += 1) {
    hash = ((hash << 5) + hash + text.charCodeAt(index)) >>> 0;
  }
  return hash.toString(36);
}

function normaliseTitle(title: string): string {
  return title.toLowerCase().replace(/[^a-zа-яё0-9]+/gi, " ").trim();
}

async function loadFeed(feed: Feed): Promise<{ articles: Article[]; status: SourceStatus }> {
  try {
    const response = await fetch(feed.url, {
      headers: {
        "User-Agent": "Dayboard/1.0 (test task)",
        Accept: "application/rss+xml, application/xml, text/xml;q=0.9, */*;q=0.5",
      },
      signal: AbortSignal.timeout(7000),
      next: { revalidate: 600 },
    });

    if (!response.ok) {
      return {
        articles: [],
        status: { name: feed.name, url: feed.url, ok: false, count: 0, error: `HTTP ${response.status}` },
      };
    }

    const xml = await response.text();
    const parsed = parser.parse(xml) as Record<string, unknown>;
    const channel = (parsed.rss as Record<string, unknown> | undefined)?.channel as Record<string, unknown> | undefined;
    const rawItems = channel?.item;
    const items = Array.isArray(rawItems) ? rawItems : rawItems ? [rawItems] : [];
    const cutoff = Date.now() - MAX_AGE_DAYS * 24 * 60 * 60 * 1000;

    const articles: Article[] = [];
    for (const raw of items.slice(0, PER_FEED_LIMIT * 2)) {
      const item = raw as Record<string, Node>;
      const title = cleanText(asText(item.title));
      const link = asText(item.link) || asText(item.guid);
      if (!title || !link) continue;

      const publishedRaw = asText(item.pubDate) || asText(item.published) || asText(item.updated);
      const published = new Date(publishedRaw);
      const publishedAt = Number.isNaN(published.getTime()) ? new Date().toISOString() : published.toISOString();
      if (published.getTime() < cutoff) continue;

      const summary = shorten(cleanText(asText(item.description) || asText(item["content:encoded"])), 220);

      // The headline decides the tag. The summary only helps when the headline
      // says nothing useful, which keeps boilerplate out of the topics.
      const headlineTopics = tagArticle(title);
      const topics = headlineTopics.length > 0 ? headlineTopics : tagArticle(`${title} ${summary}`, feed.fallback);

      articles.push({
        id: hashId(link),
        title,
        link,
        source: feed.name,
        publishedAt,
        summary,
        topics,
      });

      if (articles.length >= PER_FEED_LIMIT) break;
    }

    return {
      articles,
      status: { name: feed.name, url: feed.url, ok: true, count: articles.length },
    };
  } catch (error) {
    const message =
      error instanceof Error
        ? error.name === "TimeoutError" || error.name === "AbortError"
          ? "источник не ответил вовремя"
          : error.message
        : "неизвестная ошибка";
    return {
      articles: [],
      status: { name: feed.name, url: feed.url, ok: false, count: 0, error: message },
    };
  }
}

export async function collectNews(): Promise<NewsPayload> {
  const results = await Promise.all(FEEDS.map(loadFeed));
  const seenLinks = new Set<string>();
  const seenTitles = new Set<string>();
  const articles: Article[] = [];

  for (const result of results) {
    for (const article of result.articles) {
      const titleKey = normaliseTitle(article.title);
      if (seenLinks.has(article.link) || seenTitles.has(titleKey)) continue;
      seenLinks.add(article.link);
      seenTitles.add(titleKey);
      articles.push(article);
    }
  }

  articles.sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime());

  return {
    articles,
    sources: results.map((result) => result.status),
    fetchedAt: new Date().toISOString(),
    stale: false,
  };
}
