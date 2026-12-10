"use client";

import { Tile } from "./Tile";
import { cardById } from "@/lib/tarot";
import { formatShortDate, isFuture } from "@/lib/date";
import type { TarotDraw } from "@/lib/types";

type Props = {
  draw: TarotDraw | undefined;
  date: string;
  onDraw: (date: string) => void;
};

export function TarotTile({ draw, date, onDraw }: Props) {
  const future = isFuture(date);
  const card = draw ? cardById(draw.cardId) : null;

  return (
    <Tile
      title="Карта дня"
      hint={`Одна карта на ${formatShortDate(date)}`}
      className="lg:col-span-4"
    >
      {card && draw ? (
        <div className="flex gap-3">
          <div
            className={`flex h-24 w-16 shrink-0 items-center justify-center rounded-lg border border-accent/30 bg-accentSoft text-center text-[10px] font-semibold uppercase tracking-wide text-accent ${
              draw.reversed ? "rotate-180" : ""
            }`}
          >
            {card.name}
          </div>
          <div className="min-w-0">
            <p className="text-sm font-semibold">
              {card.name}
              <span className="ml-1 text-xs font-normal text-muted">
                {draw.reversed ? "перевёрнутая" : "прямая"}
              </span>
            </p>
            <p className="mt-1 text-sm leading-snug text-muted">
              {draw.reversed ? card.reversed : card.upright}
            </p>
          </div>
        </div>
      ) : (
        <div className="rounded-xl border border-dashed border-line px-3 py-6 text-center">
          <p className="text-sm text-muted">
            {future ? "На будущий день карту не вытянуть." : "Карта появится после вашего действия."}
          </p>
          <button
            type="button"
            disabled={future}
            onClick={() => onDraw(date)}
            className="mt-3 rounded-xl bg-accent px-3 py-2 text-sm font-medium text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Вытянуть карту
          </button>
        </div>
      )}

      <p className="mt-3 text-[11px] leading-relaxed text-muted">
        Правило: одна карта на дату. Повторно ту же дату не вытянуть, следующая попытка
        будет на другой день. Развлечение, не предсказание.
      </p>
    </Tile>
  );
}
