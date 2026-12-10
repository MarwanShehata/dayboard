"use client";

import { InterestPicker } from "./InterestPicker";
import { todayISO } from "@/lib/date";
import { useProfileForm, type Board } from "@/lib/useBoard";

const POINTS = [
  "Привычки и календарь с отметками по дням.",
  "Новости с реальных источников и объяснением порядка.",
  "Гороскоп, карта дня и кубик, если захочется отвлечься.",
];

/** First run. The page is not a form with a headline; it is a front page that
 *  asks for three things before it can be printed. */
export function Onboarding({ board }: { board: Board }) {
  const form = useProfileForm(board);

  return (
    <section className="ga-onboard">
      <div className="ga-onboard-grid">
        <div className="ga-onboard-intro">
          <p className="ga-lead-kicker">Первый выпуск</p>
          <h1 className="ga-onboard-title">Соберите свой день на одной странице</h1>
          <p className="ga-onboard-lead">
            Дата рождения нужна для возраста, знака зодиака и гороскопа. Интересы задают, какие новости
            поднимаются наверх. Всё остальное появится после первого шага.
          </p>
          <ol className="ga-onboard-list">
            {POINTS.map((item, index) => (
              <li key={item}>
                <span className="ga-num">{index + 1}</span>
                {item}
              </li>
            ))}
          </ol>
        </div>

        <form
          className="ga-onboard-form"
          onSubmit={(event) => {
            event.preventDefault();
            form.submit();
          }}
        >
          <label className="ga-field">
            <span>Как к вам обращаться</span>
            <input
              value={form.name}
              onChange={(event) => form.setName(event.target.value)}
              placeholder="Имя (можно пропустить)"
            />
          </label>

          <label className="ga-field">
            <span>Дата рождения</span>
            <input
              type="date"
              required
              max={todayISO()}
              value={form.birthDate}
              onChange={(event) => {
                form.setBirthDate(event.target.value);
                form.setError(null);
              }}
            />
          </label>

          <div className="ga-field">
            <span>Что вам интересно</span>
            <InterestPicker value={form.interests} onChange={form.setInterests} />
          </div>

          {form.error ? <p className="ga-error">{form.error}</p> : null}

          <button type="submit" className="ga-button">
            Открыть мой день
          </button>
          <p className="ga-note">Данные хранятся только в этом браузере, на сервер ничего не уходит.</p>
        </form>
      </div>
    </section>
  );
}
