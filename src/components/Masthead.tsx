import { ageOn, capitalise, formatLongDate, parseISODate } from "@/lib/date";
import { plural } from "@/lib/date";
import { greeting, type Board } from "@/lib/useBoard";
import { Rule } from "./Block";

/** A day number out of 365, the way a paper prints its issue number. */
function issueNumber(iso: string): number {
  const date = parseISODate(iso);
  const start = new Date(date.getFullYear(), 0, 1);
  return Math.round((date.getTime() - start.getTime()) / 86_400_000) + 1;
}

export function Masthead({ board }: { board: Board }) {
  const { state, today } = board;
  const profile = state.profile;
  const age = profile ? ageOn(profile.birthDate, today) : 0;
  const doneToday = state.habits.filter((habit) => (state.done[habit.id] ?? []).includes(board.day)).length;
  const weekday = capitalise(
    new Intl.DateTimeFormat("ru-RU", { weekday: "long" }).format(parseISODate(today)),
  );

  return (
    <header className="ga-masthead">
      <div className="ga-mast-top">
        <p className="ga-brand">Dayboard</p>
        <p className="ga-issue">
          № {issueNumber(today)} · {parseISODate(today).getFullYear()}
        </p>
      </div>
      <Rule weight="double" />
      <div className="ga-mast-bottom">
        <p className="ga-dateline">
          <span className="ga-weekday">{weekday}</span>
          {formatLongDate(today)}
        </p>
        <p className="ga-salute">
          {greeting(new Date().getHours())}
          {profile?.name ? `, ${profile.name}` : ""}
        </p>
        <p className="ga-summary">
          {profile ? (
            <>
              <span className="ga-num">{age}</span> {plural(age, ["год", "года", "лет"])} · {board.sign?.name} ·{" "}
              <span className="ga-num">{doneToday}</span> из <span className="ga-num">{state.habits.length}</span> отмечено
            </>
          ) : (
            "Профиль ещё не заполнен"
          )}
        </p>
      </div>
      <Rule />
    </header>
  );
}
