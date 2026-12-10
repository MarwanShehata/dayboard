"use client";

import { useMemo } from "react";
import { Tile } from "./Tile";
import { horoscopeFor } from "@/lib/horoscope";
import { formatShortDate } from "@/lib/date";
import type { ZodiacSign } from "@/lib/zodiac";

type Props = {
  sign: ZodiacSign;
  date: string;
};

export function HoroscopeTile({ sign, date }: Props) {
  const horoscope = useMemo(() => horoscopeFor(sign.id, date), [sign.id, date]);

  return (
    <Tile
      title="Гороскоп"
      hint={`${sign.name}, ${formatShortDate(date)}`}
      className="lg:col-span-4"
      action={<span className="text-[15px] leading-none text-accent">{sign.symbol}</span>}
    >
      <div className="rounded-panel bg-warmSoft/70 px-3 py-2.5">
        <p className="text-[10.5px] font-medium text-warm">Установка дня</p>
        <p className="mt-1 text-[13px] leading-snug text-ink">{horoscope.affirmation}</p>
      </div>

      <dl className="mt-3 space-y-2.5">
        {horoscope.areas.map((area) => (
          <div key={area.key}>
            <dt className="text-[10.5px] font-medium text-faint">{area.label}</dt>
            <dd className="mt-0.5 text-[12.5px] leading-snug">{area.text}</dd>
          </div>
        ))}
      </dl>

      <p className="mt-3 text-[11px] leading-relaxed text-muted">
        Развлекательный текст, не прогноз. Счастливое число:{" "}
        <span className="tabular-nums">{horoscope.luckyNumber}</span>.
      </p>
    </Tile>
  );
}
