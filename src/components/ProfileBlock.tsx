"use client";

import { Block } from "./Block";
import { InterestPicker } from "./InterestPicker";
import { TOPICS } from "@/lib/topics";
import { ageOn, formatLongDate, todayISO } from "@/lib/date";
import { plural } from "@/lib/date";
import { useProfileForm, type Board } from "@/lib/useBoard";

type Props = {
  board: Board;
  editing: boolean;
  onToggle: (editing: boolean) => void;
};

export function ProfileBlock({ board, editing, onToggle }: Props) {
  const profile = board.state.profile;
  const form = useProfileForm(board);
  if (!profile) return null;

  const age = ageOn(profile.birthDate, board.today);

  function start() {
    form.open();
    onToggle(!editing);
  }

  return (
    <Block
      title="Кто читает"
      className="ga-who"
      action={
        <button type="button" className="ga-link" onClick={start}>
          {editing ? "Свернуть" : "Изменить"}
        </button>
      }
    >
      {editing ? (
        <form
          className="ga-form"
          onSubmit={(event) => {
            event.preventDefault();
            if (form.submit()) onToggle(false);
          }}
        >
          <label className="ga-field">
            <span>Как обращаться</span>
            <input value={form.name} onChange={(event) => form.setName(event.target.value)} placeholder="Имя" />
          </label>
          <label className="ga-field">
            <span>Дата рождения</span>
            <input
              type="date"
              max={todayISO()}
              value={form.birthDate}
              onChange={(event) => form.setBirthDate(event.target.value)}
            />
          </label>
          <div className="ga-field">
            <span>Интересы</span>
            <InterestPicker value={form.interests} onChange={form.setInterests} />
          </div>
          {form.error ? <p className="ga-error">{form.error}</p> : null}
          <button type="submit" className="ga-button">
            Сохранить
          </button>
        </form>
      ) : (
        <>
          <p className="ga-name">{profile.name || "Без имени"}</p>
          <p className="ga-note">
            <span className="ga-num">{age}</span> {plural(age, ["год", "года", "лет"])} · {formatLongDate(profile.birthDate)}
          </p>
          <p className="ga-sign">
            <span className="ga-sign-mark">{board.sign?.symbol}</span> {board.sign?.name}, стихия{" "}
            {board.sign?.element.toLowerCase()}
          </p>
          <p className="ga-kicker ga-kicker-quiet">Интересы</p>
          <p className="ga-interests">{profile.interests.map((topic) => TOPICS[topic].label).join(" · ")}</p>
        </>
      )}
    </Block>
  );
}
