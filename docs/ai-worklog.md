# AI work log

The task asks for a readable record of the work with an AI assistant: the messages sent and
what came back. The full chat transcript was not exported verbatim, so this is a condensed
log of the same session, in order: what was asked, what came back, and what I checked or
changed afterwards. Nothing here is a quote of the tool's raw output.

**Stage 1. Read the assignment.**

- Asked: open the document from the HR chat, list every option with its requirements, and
  point out which one fits a React and TypeScript background with some backend work.
- Came back: a summary of five options and a recommendation for the news dashboard, because
  it has no paid dependency, it needs real data handling and a scoring rule, and the result
  can be reviewed without an account.
- Changed: picked option 1. Kept the requirement list as the checklist for the rest of the
  work.

**Stage 2. Plan the data model.**

- Asked: propose the state shape and where each requirement would live.
- Came back: a single state object with profile, habits, completion dates, feedback, four
  adaptation weights, tarot draws and dice history, stored in `localStorage` under one key.
- Changed: dropped the idea of a database. The task says a reviewer must be able to run the
  project without a paid subscription, and a local-only store keeps that true.

**Stage 3. News source.**

- Asked: find a news source that works without an API key and without a sign-up.
- Came back: a list of public RSS feeds, with notes on which ones answer reliably.
- Changed: kept eight feeds, mixed between general, business, tech, science and sport. Added
  a ten minute cache and a stale snapshot, because a single slow feed should not empty the
  page. Tested each feed with a plain HTTP request before wiring it in.

**Stage 4. Ranking.**

- Asked: write the scoring as one readable function that returns a score plus reasons.
- Came back: `rankArticles` with four signals and a reason per signal, and a helper that
  compares two orderings.
- Changed: clamped topic and source feedback to ±3 so a single vote cannot flip the list,
  and limited the "what moved" report to the first ten stories. Added unit tests for the
  clamp, for the interest boost and for the ordering diff.

**Stage 5. Tagging.**

- Asked: tag each story with topics so the feed can be filtered by interest.
- Came back: substring matching over keyword lists.
- Changed: substring matching tagged "России" as AI and "программе" in a figure skating
  report as technology. Rewrote the matcher so a keyword has to start a word, and switched
  to headline-first tagging with the summary as a fallback. Also dropped a few stems that
  were too generic.

**Stage 6. Interface.**

- Asked: build the page as tiles, with states for loading, empty and error, and a layout that
  works on a wide and a narrow screen.
- Came back: a tile grid with profile, calendar, habits, news, horoscope, tarot, dice and the
  ranking panel.
- Changed: the right column was stretching its three tiles to fill the row height, which left
  tall empty cards; fixed the alignment. Made the habit rows narrower so the streak label
  does not wrap.

**Stage 7. Verification.**

- Asked: run the app, walk through the checklist from the task and take screenshots.
- Came back: screenshots of the onboarding, the dashboard, the tiles, the ranking panel, the
  mobile layout and the news error state.
- Changed: the error state printed a raw browser message ("Failed to fetch"); replaced it
  with a plain sentence. Replaced my own profile data in the screenshots with a demo profile
  before adding them to the repository.

**Stage 8. Second pass on the interface.**

- Asked: go through the page again with a published checklist for small interface details
  (typography, surfaces, motion, icons, hit areas) and fix what it flags.
- Came back: a list of concrete defects: fifteen pastel tag colours used as decoration,
  text glyphs standing in for icons, a border plus a shadow on every card, small controls
  with no focus ring, numbers that shift when they change.
- Changed: replaced the tag palette with one neutral chip that only turns accent when the
  topic matches a chosen interest; drew a single SVG icon set; moved depth to layered
  transparent shadows and kept borders for dividers only; gave every control a visible
  keyboard focus ring and a larger hit area; set tabular numbers on the weights, streaks,
  dates and the die; shortened the load animation to one stagger and left the rest of the
  motion to 150 ms transitions. Also fixed the age wording ("32 года" instead of "32 лет"),
  the month label capitalising every word, and the feed timeout message, which was printed
  in English inside a Russian page.

**What was not automated.**

The final submission (repository link, screenshots, this log) is sent by hand. No text was
sent to the company by the assistant.
