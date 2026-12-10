# Three directions for the day page

The page is the same in all three: the same profile, calendar, habits, horoscope,
tarot, dice, and the same news feed with the same four weights and the same
`localStorage` state. Only the composition is different, which is the point of
the exercise: the old layout was three cards over a feed, and no amount of
polish fixes a generic layout.

Open them with `npm run dev`:

| Path | Direction | What it is |
| --- | --- | --- |
| `/directions/a` | Газета | a printed front page: masthead, three columns, rules instead of cards |
| `/directions/b` | Пульт | a working instrument: three fixed panes, dense rows, monospace numbers |
| `/directions/c` | Дневник | one column, one measure, reading first |

Each direction has its own stylesheet in `src/directions/<letter>/board.css` and
its own view in `src/directions/<letter>/Board.tsx`. The behaviour is shared:
`src/directions/useBoard.ts` holds the news loading, ranking, order-change
reporting and every action, so a direction only decides how the day looks.

Fonts are self-hosted from `public/fonts` (`src/app/fonts.css`): Golos Text for
the interface, PT Serif for reading, JetBrains Mono for numbers that change.
The icons in `src/directions/icons.tsx` come from the lucide collection through
better-icons, kept as plain paths.

Screenshots of all three at desktop and mobile width are in `docs/directions/`.
