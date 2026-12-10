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
      action={<span className="text-lg leading-none text-accent">{sign.symbol}</span>}
    >
      <div className="rounded-xl border border-warmSoft bg-warmSoft/60 px-3 py-2">
        <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-warm">Установка дня</p>
        <p className="mt-1 text-sm leading-snug text-ink">{horoscope.affirmation}</p>
      </div>

      <dl className="mt-3 space-y-2">
        {horoscope.areas.map((area) => (
          <div key={area.key} className="text-sm">
            <dt className="text-[11px] font-medium uppercase tracking-[0.1em] text-muted">{area.label}</dt>
            <dd className="leading-snug">{area.text}</dd>
          </div>
        ))}
      </dl>

      <p className="mt-3 text-[11px] text-muted">
        Развлекательный текст, не прогноз. Счастливое число: {horoscope.luckyNumber}.
      </p>
    </Tile>
  );
}
