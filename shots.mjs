import puppeteer from "puppeteer-core";
import fs from "node:fs";

const BASE = process.env.BASE ?? "http://localhost:3100";
const OUT = process.env.OUT ?? "/downloads/shots";
fs.mkdirSync(OUT, { recursive: true });

const args = process.argv.slice(2);
const dirs = args.length ? args : ["a"];

const SEED = () => {
  const iso = (d) => {
    const p = (n) => (n < 10 ? "0" + n : "" + n);
    return d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate());
  };
  const shift = (n) => {
    const d = new Date();
    d.setDate(d.getDate() + n);
    return iso(d);
  };
  const now = new Date();
  const state = {
    version: 1,
    profile: {
      name: "Марван",
      birthDate: "1993-12-29",
      interests: ["tech", "ai", "science", "business", "space"],
      createdAt: new Date(2026, 10, 2).toISOString(),
    },
    habits: [
      { id: "h1", title: "Растяжка 10 минут", emoji: "🧘", createdAt: new Date(2026, 10, 3).toISOString() },
      { id: "h2", title: "Читать 20 страниц", emoji: "📚", createdAt: new Date(2026, 10, 3).toISOString() },
      { id: "h3", title: "Без телефона до завтрака", emoji: "🌱", createdAt: new Date(2026, 10, 5).toISOString() },
      { id: "h4", title: "Прогулка 30 минут", emoji: "💪", createdAt: new Date(2026, 10, 6).toISOString() },
    ],
    done: {
      h1: [shift(-6), shift(-5), shift(-4), shift(-3), shift(-2), shift(-1), shift(0)],
      h2: [shift(-4), shift(-3), shift(-1), shift(0)],
      h3: [shift(-2), shift(-1)],
      h4: [shift(-3), shift(-1), shift(0)],
    },
    votes: {},
    adaptation: { interestWeight: 1, topicFeedbackWeight: 0.5, sourceFeedbackWeight: 0.3, recencyWeight: 1.2 },
    tarot: {
      [shift(0)]: { date: shift(0), cardId: 17, reversed: false, drawnAt: now.toISOString() },
    },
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

const errors = [];

async function shoot(dir, label, viewport, files, fullPage = false) {
  const page = await browser.newPage();
  page.on("pageerror", (e) => errors.push(`${dir}/${label}: ${e.message}`));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(`${dir}/${label} console: ${m.text()}`);
  });
  await page.setViewport(viewport);
  await page.evaluateOnNewDocument(SEED);
  await page.goto(`${BASE}/directions/${dir}`, { waitUntil: "networkidle2", timeout: 60000 });
  try {
    await page.waitForSelector('[data-vote]', { timeout: 45000 });
  } catch {
    errors.push(`${dir}/${label}: no feed appeared`);
  }
  await new Promise((r) => setTimeout(r, 900));

  // Two "interesting" and one "not interesting", so the ranking panel has real
  // numbers and the order-change line appears, exactly as a person would leave it.
  const up = await page.$$('[data-vote="1"]');
  if (up[0]) await up[0].click();
  await new Promise((r) => setTimeout(r, 350));
  const up2 = await page.$$('[data-vote="1"]');
  if (up2[1]) await up2[1].click();
  await new Promise((r) => setTimeout(r, 350));
  const down = await page.$$('[data-vote="-1"]');
  if (down[2]) await down[2].click();
  await new Promise((r) => setTimeout(r, 900));

  for (const [file, full] of files) {
    await page.evaluate(() => window.scrollTo(0, 0));
    await new Promise((r) => setTimeout(r, 400));
    const path = `${OUT}/${file}`;
    await page.screenshot({ path, fullPage: full });
    console.log("shot", path);
  }
  await page.close();
}

for (const dir of dirs) {
  await shoot(
    dir,
    "desktop",
    { width: 1440, height: 940, deviceScaleFactor: 1 },
    [[`${dir}-desktop.png`, false], [`${dir}-full.png`, true]],
  );
  await shoot(
    dir,
    "mobile",
    { width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true },
    [[`${dir}-mobile.png`, false]],
  );
}

await browser.close();
if (errors.length) {
  console.log("---- problems ----");
  for (const e of errors) console.log(e);
  process.exitCode = 1;
} else {
  console.log("no page errors");
}
