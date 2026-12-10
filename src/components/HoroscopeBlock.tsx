"use client";

import { Block } from "./Block";
import { horoscopeFor } from "@/lib/horoscope";
import { formatShortDate } from "@/lib/date";
import type { Board } from "@/lib/useBoard";

export function HoroscopeBlock({ board }: { board: Board }) {
  if (!board.sign) return null;
  const horoscope = horoscopeFor(board.sign.id, board.day);

  return (
    <Block
      title="Гороскоп"
      note={`${board.sign.name}, ${formatShortDate(board.day)}`}
      action={<span className="ga-sign-mark">{board.sign.symbol}</span>}
    >
      <p className="ga-affirmation">{horoscope.affirmation}</p>
      <dl className="ga-ledger">
        {horoscope.areas.map((area) => (
          <div key={area.key} className="ga-ledger-row ga-ledger-row-text">
            <dt>
              <b>{area.label}</b>
              {area.text}
            </dt>
          </div>
        ))}
      </dl>
      <p className="ga-note">
        Развлекательный текст, не прогноз. Счастливое число:{" "}
        <span className="ga-num">{horoscope.luckyNumber}</span>.
      </p>
    </Block>
  );
}
