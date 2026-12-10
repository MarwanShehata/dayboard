import puppeteer from "puppeteer-core";
import fs from "node:fs";

const BASE = process.env.BASE ?? "http://localhost:3100";
const OUT = "/downloads/app";
fs.mkdirSync(OUT, { recursive: true });

const seedInPage = (kind) => {
  const iso = (d) => {
    const p = (n) => (n < 10 ? "0" + n : "" + n);
    return d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate());
  };
  const shift = (n) => {
    const d = new Date();
    d.setDate(d.getDate() + n);
    return iso(d);
  };
  if (kind === "fresh") {
    localStorage.removeItem("dayboard.state.v1");
    return;
  }
  const now = new Date();
  const state = {
    version: 1,
    profile: {
      name: "Марван",
      birthDate: "1993-12-29",
      interests: ["tech", "ai", "science", "business", "space"],
      createdAt: new Date(2026, 10, 2).toISOString(),
    },
    habits:
      kind === "empty"
        ? []
        : [
            { id: "h1", title: "Растяжка 10 минут", emoji: "🧘", createdAt: new Date(2026, 10, 3).toISOString() },
            { id: "h2", title: "Читать 20 страниц", emoji: "📚", createdAt: new Date(2026, 10, 3).toISOString() },
            { id: "h3", title: "Без телефона до завтрака", emoji: "🌱", createdAt: new Date(2026, 10, 5).toISOString() },
            { id: "h4", title: "Прогулка 30 минут", emoji: "💪", createdAt: new Date(2026, 10, 6).toISOString() },
          ],
    done:
      kind === "empty"
        ? {}
        : {
            h1: [shift(-6), shift(-5), shift(-4), shift(-3), shift(-2), shift(-1), shift(0)],
            h2: [shift(-4), shift(-3), shift(-1), shift(0)],
            h3: [shift(-2), shift(-1)],
            h4: [shift(-3), shift(-1), shift(0)],
          },
    votes: {},
    adaptation: { interestWeight: 1, topicFeedbackWeight: 0.5, sourceFeedbackWeight: 0.3, recencyWeight: 1.2 },
    tarot: { [shift(0)]: { date: shift(0), cardId: 17, reversed: false, drawnAt: now.toISOString() } },
    dice: [
      { value: 4, rolledAt: new Date(now.getTime() - 120000).toISOString() },
      { value: 6, rolledAt: new Date(now.getTime() - 900000).toISOString() },
      { value: 2, rolledAt: new Date(now.getTime() - 3600000).toISOString() },
    ],
    updatedAt: now.toISOString(),
  };
  localStorage.setItem("dayboard.state.v1", JSON.stringify(state));
};

const browser = await puppeteer.launch({
  executablePath: "/usr/bin/google-chrome",
  headless: "new",
  args: ["--no-sandbox", "--disable-dev-shm-usage", "--hide-scrollbars", "--force-device-scale-factor=1"],
});

const problems = [];

async function shot({ name, kind, viewport, votes = false, blockNews = false, full = false, scrollTo = 0 }) {
  const page = await browser.newPage();
  page.on("pageerror", (e) => problems.push(`${name}: ${e.message}`));
  page.on("console", (m) => {
    if (m.type() === "error") problems.push(`${name} console: ${m.text()}`);
  });
  await page.setViewport(viewport);
  await page.evaluateOnNewDocument(seedInPage, kind);
  if (blockNews) {
    await page.setRequestInterception(true);
    page.on("request", (request) => {
      if (request.url().includes("/api/news")) request.abort();
      else request.continue();
    });
  }
  await page.goto(`${BASE}/`, { waitUntil: "load", timeout: 20000 });

  if (!blockNews && kind !== "fresh") {
    try {
      await page.waitForSelector("[data-vote]", { timeout: 20000 });
    } catch {
      problems.push(`${name}: feed did not appear`);
    }
  }
  if (blockNews) await new Promise((r) => setTimeout(r, 1200));
  else await new Promise((r) => setTimeout(r, 600));

  if (votes) {
    const up = await page.$$('[data-vote="1"]');
    if (up[0]) await up[0].click();
    await new Promise((r) => setTimeout(r, 350));
    const up2 = await page.$$('[data-vote="1"]');
    if (up2[1]) await up2[1].click();
    await new Promise((r) => setTimeout(r, 350));
    const down = await page.$$('[data-vote="-1"]');
    if (down[2]) await down[2].click();
    await new Promise((r) => setTimeout(r, 900));
  }

  await page.evaluate((y) => window.scrollTo(0, y), scrollTo);
  await new Promise((r) => setTimeout(r, 400));
  const path = `${OUT}/${name}.png`;
  await page.screenshot({ path, fullPage: full });
  console.log("shot", path);
  await page.close();
}

const desk = { width: 1440, height: 940, deviceScaleFactor: 1 };
const mob = { width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true };

const only = process.argv[2] ?? "1";

if (only === "1") {
  await shot({ name: "dashboard", kind: "seed", viewport: desk, votes: true });
  await shot({ name: "dashboard-full", kind: "seed", viewport: desk, votes: true, full: true });
  await shot({ name: "feed-reasons", kind: "seed", viewport: desk, votes: true, scrollTo: 620 });
}

if (only === "2") {
  await shot({ name: "dashboard-mobile", kind: "seed", viewport: mob, votes: true });
  await shot({ name: "onboarding", kind: "fresh", viewport: desk });
  await shot({ name: "onboarding-mobile", kind: "fresh", viewport: mob });
}

if (only === "3") {
  await shot({ name: "empty", kind: "empty", viewport: desk });
  await shot({ name: "error", kind: "seed", viewport: desk, blockNews: true });
}

await browser.close();
if (problems.length) {
  console.log("---- problems ----");
  for (const p of problems) console.log(p);
} else {
  console.log("no page errors");
}
