import { describe, expect, it } from "vitest";
import { ageOn, addDays, isValidISODate, monthGrid } from "../date";
import { zodiacFor } from "../zodiac";
import { tagArticle } from "../topics";
import { DEFAULT_ADAPTATION, orderChange, rankArticles, type VoteMap } from "../ranking";
import type { Article } from "../types";

describe("zodiac", () => {
  it("handles the December to January wrap", () => {
    expect(zodiacFor("1993-12-29").name).toBe("Козерог");
    expect(zodiacFor("1994-01-19").name).toBe("Козерог");
    expect(zodiacFor("1994-01-20").name).toBe("Водолей");
  });

  it("puts the sign boundary on the cusp day itself", () => {
    expect(zodiacFor("1994-03-20").name).toBe("Рыбы");
    expect(zodiacFor("1994-03-21").name).toBe("Овен");
    expect(zodiacFor("1994-12-22").name).toBe("Козерог");
  });
});

describe("dates", () => {
  it("counts age before and after the birthday", () => {
    expect(ageOn("1993-12-29", "2026-12-10")).toBe(32);
    expect(ageOn("1993-12-29", "2026-12-29")).toBe(33);
  });

  it("rejects impossible dates", () => {
    expect(isValidISODate("2026-02-30")).toBe(false);
    expect(isValidISODate("2026-02-28")).toBe(true);
    expect(isValidISODate("10.12.2026")).toBe(false);
  });

  it("builds a month grid that starts on Monday", () => {
    const cells = monthGrid(2026, 11); // December 2026 starts on Tuesday
    expect(cells.length % 7).toBe(0);
    expect(cells[0]).toBeNull();
    expect(cells[1]).toBe("2026-12-01");
    expect(cells[31]).toBe("2026-12-31");
  });

  it("adds days across a month border", () => {
    expect(addDays("2026-12-31", 1)).toBe("2027-01-01");
    expect(addDays("2026-03-01", -1)).toBe("2026-02-28");
  });
});

describe("tagging", () => {
  it("finds a topic from the headline", () => {
    expect(tagArticle("Новая нейросеть написала симфонию")).toContain("ai");
    expect(tagArticle("Сборная России выиграла матч")).toContain("sport");
  });

  it("falls back to the feed topic when nothing matches", () => {
    expect(tagArticle("Короткая заметка без ключевых слов", ["business"])).toEqual(["business"]);
  });
});

const NOW = Date.parse("2026-12-10T09:00:00Z");

function article(overrides: Partial<Article>): Article {
  return {
    id: "a1",
    title: "Заголовок",
    link: "https://example.com/a1",
    source: "Лента.ру",
    publishedAt: "2026-12-10T08:00:00Z",
    summary: "",
    topics: ["tech"],
    ...overrides,
  };
}

describe("ranking", () => {
  it("puts a story that matches an interest above one that does not", () => {
    const ranked = rankArticles(
      [
        article({ id: "match", topics: ["ai"] }),
        article({ id: "other", topics: ["sport"] }),
      ],
      { interests: ["ai"], votes: {}, adaptation: DEFAULT_ADAPTATION, now: NOW },
    );
    expect(ranked[0].id).toBe("match");
    expect(ranked[0].reasons.some((reason) => reason.kind === "interest")).toBe(true);
    expect(ranked[1].reasons.some((reason) => reason.kind === "interest")).toBe(false);
    expect(ranked[1].reasons.some((reason) => reason.kind === "none")).toBe(false);
  });

  it("lifts a topic after positive feedback and drops it after negative feedback", () => {
    const votes: VoteMap = {
      v1: { vote: 1, topics: ["sport"], source: "ТАСС", at: "2026-12-10T08:30:00Z" },
    };
    const liked = rankArticles(
      [article({ id: "sport", topics: ["sport"] }), article({ id: "tech", topics: ["tech"] })],
      { interests: ["tech"], votes, adaptation: DEFAULT_ADAPTATION, now: NOW },
    );
    expect(liked.find((item) => item.id === "sport")?.score).toBeGreaterThan(0);

    const disliked = rankArticles(
      [article({ id: "sport", topics: ["sport"] })],
      {
        interests: [],
        votes: { v1: { vote: -1, topics: ["sport"], source: "ТАСС", at: "2026-12-10T08:30:00Z" } },
        adaptation: { ...DEFAULT_ADAPTATION, recencyWeight: 0 },
        now: NOW,
      },
    );
    expect(disliked[0].score).toBeLessThan(0);
    expect(disliked[0].reasons.some((reason) => reason.kind === "topic")).toBe(true);
  });

  it("keeps the topic feedback inside the clamp", () => {
    const votes: VoteMap = {};
    for (let index = 0; index < 10; index += 1) {
      votes[`v${index}`] = { vote: 1, topics: ["tech"], source: "Habr", at: "2026-12-10T08:30:00Z" };
    }
    const [ranked] = rankArticles([article({})], {
      interests: [],
      votes,
      adaptation: { ...DEFAULT_ADAPTATION, sourceFeedbackWeight: 0, recencyWeight: 0 },
      now: NOW,
    });
    expect(ranked.score).toBeCloseTo(3 * DEFAULT_ADAPTATION.topicFeedbackWeight, 2);
  });

  it("reports what moved between two orderings", () => {
    const next = [
      { ...article({ id: "b" }), score: 2, reasons: [], matchedTopics: [] },
      { ...article({ id: "a" }), score: 1, reasons: [], matchedTopics: [] },
    ];
    const change = orderChange(["a", "b"], next);
    expect(change.changed).toBe(true);
    expect(change.up).toBe(1);
    expect(change.down).toBe(1);
    expect(change.examples[0]).toEqual({ title: "Заголовок", from: 2, to: 1 });
  });
});
