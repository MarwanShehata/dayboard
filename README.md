# Dayboard

A personal page for one day: profile, calendar, habits, a horoscope, a tarot card, a dice
and a news feed that explains why each story is where it is.

Built for the CashFactories test task (option 1, "Личный календарь и новости").

**Live demo:** https://dayboard-marwanshehatas-projects.vercel.app (deployed on Vercel from this repository).

![Dashboard](docs/screenshots/02-dashboard-wide.png)

## Stack

- Next.js 15 (App Router) and React 19, TypeScript in strict mode
- Plain CSS for the page (Tailwind stays for the base layer), no UI kit
- Self-hosted fonts: Golos Text, PT Serif, JetBrains Mono; icons from better-icons
- One server route (`/api/news`) that reads public RSS feeds and normalises them
- Vitest for the scoring and date logic
- State in `localStorage`, no database, no accounts, no API keys

## Run it

```bash
npm install
npm run dev      # http://localhost:3000
```

Production build:

```bash
npm run build
npm start
```

Tests:

```bash
npm test
```

Node 20 or newer. Nothing else to install, no keys to request. The news route reaches the
internet; everything else works offline.

## How to check it (the scenario from the task)

1. **First run.** Enter a name (optional), a birth date and a few interests. The page shows
   age and zodiac sign. Try a date in the future: the form refuses it with a message.
2. **Habits.** Add a habit, tick it for today, reload the page. The tick is still there.
   Pick another day in the calendar: the tick belongs to the day it was made on, and the
   dots under the calendar show which days have anything marked.
3. **Entertainment.** Choose a day, open the horoscope, draw the tarot card, roll the dice.
   The card appears only after the click and only once per day. The dice can be rolled as
   often as you like and keeps the last ten rolls.
4. **News and feedback.** The feed loads from eight sources. Press "Интересно" on two or
   three stories and "Не интересно" on one. The order changes, and the panel at the bottom
   says how many stories moved. Every card lists the weights it received.
5. **Interests.** Open "Изменить" in the profile, remove an interest, save. The feed is
   rebuilt and the movement is reported again.
6. **Reset.** "Сбросить веса" returns the four weights to their starting values, "Очистить
   отметки" removes the feedback, "Сбросить всё" clears the profile, habits and history.
7. **Error states.** Stop the network or block `/api/news`: the news tile shows an error
   with a retry button instead of an empty list. If some sources fail but others answer, the
   tile names the sources that did not respond and shows the rest.

Screenshots of the page, the first run and the news error are in `docs/screenshots/`. They
were taken on a demo profile, not on a real person's data.

## Where the data comes from

Eight public RSS feeds, no keys:

| Source | Feed |
| --- | --- |
| Лента.ру | `https://lenta.ru/rss/news` |
| ТАСС | `https://tass.ru/rss/v2.xml` |
| РБК | `https://rssexport.rbc.ru/rbcnews/news/30/full.rss` |
| Коммерсантъ | `https://www.kommersant.ru/RSS/news.xml` |
| Habr | `https://habr.com/ru/rss/news/?fl=ru` |
| iXBT | `https://www.ixbt.com/export/news.rss` |
| N+1 | `https://nplus1.ru/rss` |
| Чемпионат | `https://www.championat.com/rss/news/` |

The route fetches all eight in parallel with a seven second timeout, keeps fifteen items per
source, drops anything older than a week, removes duplicates by link and by title, and
returns the list with a status per source. Results are cached in memory for ten minutes. If
every source is down and a cache exists, the last good snapshot is served and marked as
stale, so the page never goes blank for a network hiccup.

Tags come from a keyword list per topic (`src/lib/topics.ts`). The headline is matched first;
the summary is used only when the headline gives nothing. It is a plain keyword tagger, so it
makes mistakes, and the tag is visible on every card so a wrong one is easy to spot.

## How the news ranking works

Every story gets a score built from four signals, and each signal is shown on the card with
its own weight:

| Signal | Starting value | What it does |
| --- | --- | --- |
| Interest | 1.0 | Added once per topic that matches a profile interest |
| Topic feedback | 0.5 | Multiplied by (interesting minus not interesting) inside that topic, clamped to ±3 |
| Source feedback | 0.3 | Same idea, per publication, clamped to ±3 |
| Freshness | 1.2 | Linear from full weight at publication to zero after 48 hours |

The initial values are in `DEFAULT_ADAPTATION` in `src/lib/ranking.ts` and are also editable
in the panel, so the effect of each one can be watched live. The score of a story is the sum
of its reasons; the feed is sorted by score, then by publication time.

Rules and limits:

- Feedback is stored per story id, so pressing the same button twice removes the vote.
- Topic and source feedback are clamped, so one story cannot flip the whole list.
- Freshness only ever adds, and only inside the first two days.
- Movement is reported for the first ten stories, where it can still be read.

## State and reset

Everything lives in one `localStorage` key, `dayboard.state.v1`, written by
`src/lib/store.ts`: profile, habits, completion dates, feedback, the four weights, tarot
draws per day and the dice history. Nothing is sent to a server. Reading is defensive: a
corrupted or older save falls back to defaults instead of breaking the page.

To reset: "Сбросить веса" (weights only), "Очистить отметки" (feedback only), "Сбросить всё"
(everything). Clearing site data for the page does the same thing.

## Structure

```
src/app/            layout, page, board.css, /api/news route
src/components/     masthead, profile, calendar, habits, news column, weights, horoscope,
                    entertainment, first-run form
src/lib/            state store, board hook, ranking, topic tagging, RSS reading, date,
                    zodiac, profile validation
src/lib/__tests__/  unit tests
public/fonts/       the three self-hosted faces
docs/screenshots/   screenshots used above
docs/ai-worklog.md  condensed log of how the work was done with an AI assistant
```

The page is set like a paper: a masthead, three columns divided by rules, headlines in
PT Serif, weights printed as a ledger, one red ink for what matters. The layout is in
`src/app/board.css`; `src/lib/useBoard.ts` holds the behaviour so the components only
decide what a section looks like.

## Known limitations

- Tarot, horoscope and the daily affirmation are entertainment, drawn from a fixed text pool
  with a seeded generator. They are labelled as such in the interface.
- Habit marks cannot be made for future days.
- The tarot draw is stored per date, so the same day cannot be drawn twice. There is no
  "draw again" option by design.
- Tagging is keyword based. An unusual headline can end up untagged or in a neighbouring
  topic; the card shows the tags so it is visible.
- The news route needs a Node runtime, so a static export will not work. The live demo runs
  on Vercel, where the route is a serverless function; locally it is `npm run build && npm start`.
- Lenta.ru and RBC are slow from Vercel's US region and sometimes time out there. The page
  names the sources that did not answer instead of hiding them; from Russia all eight
  usually answer.
- No user accounts and no sync between devices, by design for a test task.
