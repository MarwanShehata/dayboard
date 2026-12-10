"use client";

import { useState } from "react";
import { Masthead } from "./Masthead";
import { ProfileBlock } from "./ProfileBlock";
import { CalendarBlock } from "./CalendarBlock";
import { HabitsBlock } from "./HabitsBlock";
import { NewsColumn } from "./NewsColumn";
import { WeightsBlock } from "./WeightsBlock";
import { HoroscopeBlock } from "./HoroscopeBlock";
import { EntertainmentBlock } from "./EntertainmentBlock";
import { Onboarding } from "./Onboarding";
import { Rule } from "./Block";
import { useBoard } from "@/lib/useBoard";

/** The page is one sheet: masthead, three columns divided by rules, footer.
 *  Left is the day, the middle is the news, the right explains the order. */
function LoadingSheet() {
  return (
    <div className="ga">
      <div className="ga-sheet">
        <div className="ga-mast-top">
          <span className="ga-skeleton-line" style={{ width: 180, height: 26 }} />
          <span className="ga-skeleton-line" style={{ width: 96 }} />
        </div>
        <Rule weight="double" />
        <div className="ga-body ga-body-loading" aria-hidden>
          <div className="ga-rail ga-rail-left">
            {Array.from({ length: 5 }).map((_, index) => (
              <div key={index} className="ga-skeleton-item">
                <span className="ga-skeleton-line" style={{ width: "70%" }} />
                <span className="ga-skeleton-line ga-skeleton-soft" style={{ width: "100%" }} />
              </div>
            ))}
          </div>
          <div className="ga-main">
            <span className="ga-skeleton-line" style={{ width: "42%", height: 24 }} />
            {Array.from({ length: 4 }).map((_, index) => (
              <div key={index} className="ga-skeleton-item">
                <span className="ga-skeleton-line" style={{ width: "92%" }} />
                <span className="ga-skeleton-line" style={{ width: "64%" }} />
                <span className="ga-skeleton-line ga-skeleton-soft" style={{ width: "100%" }} />
              </div>
            ))}
          </div>
          <div className="ga-rail ga-rail-right">
            {Array.from({ length: 3 }).map((_, index) => (
              <div key={index} className="ga-skeleton-item">
                <span className="ga-skeleton-line" style={{ width: "60%" }} />
                <span className="ga-skeleton-line ga-skeleton-soft" style={{ width: "100%" }} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function Dashboard() {
  const board = useBoard();
  const [editing, setEditing] = useState(false);

  if (!board.hydrated) return <LoadingSheet />;

  return (
    <div className="ga">
      <div className="ga-sheet">
        <Masthead board={board} />

        {!board.state.profile ? (
          <Onboarding board={board} />
        ) : (
          <div className="ga-body">
            <aside className="ga-rail ga-rail-left">
              <ProfileBlock board={board} editing={editing} onToggle={setEditing} />
              <CalendarBlock board={board} />
              <HabitsBlock board={board} />
            </aside>

            <NewsColumn board={board} />

            <aside className="ga-rail ga-rail-right">
              <WeightsBlock board={board} />
              <HoroscopeBlock board={board} />
              <EntertainmentBlock board={board} />
            </aside>
          </div>
        )}

        <footer className="ga-footer">
          <Rule />
          <p>
            Новости приходят из открытых RSS-лент: Лента.ру, ТАСС, РБК, Коммерсантъ, Habr, iXBT, N+1, Чемпионат.
            Гороскоп, карта дня и кубик — развлечение, не прогноз.
          </p>
          <p>Профиль и история хранятся в localStorage вашего браузера.</p>
        </footer>
      </div>
    </div>
  );
}
