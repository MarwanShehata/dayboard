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
        <div className="enter flex gap-3">
          <div className="relative flex h-[104px] w-[68px] shrink-0 items-center justify-center rounded-[10px] bg-accentSoft shadow-[inset_0_0_0_1px_rgba(75,58,209,0.18),0_1px_2px_rgba(26,25,23,0.06)]">
            <div className="absolute inset-1.5 rounded-[6px] border border-accent/20" />
            <span
              className={`w-full break-words px-2.5 text-center text-[9.5px] font-semibold uppercase leading-[1.25] tracking-[0.04em] text-accent ${
                draw.reversed ? "rotate-180" : ""
              }`}
            >
              {card.name}
            </span>
          </div>
          <div className="min-w-0">
            <p className="text-[13px] font-medium leading-tight">
              {card.name}
              <span className="ml-1.5 text-[11.5px] font-normal text-muted">
                {draw.reversed ? "перевёрнутая" : "прямая"}
              </span>
            </p>
            <p className="mt-1.5 text-[12.5px] leading-snug text-muted">
              {draw.reversed ? card.reversed : card.upright}
            </p>
          </div>
        </div>
      ) : (
        <div className="rounded-panel bg-paper/70 px-3 py-6 text-center">
          <p className="text-[12.5px] leading-relaxed text-muted">
            {future ? "На будущий день карту не вытянуть." : "Карта появится после вашего действия."}
          </p>
          <button
            type="button"
            disabled={future}
            onClick={() => onDraw(date)}
            className="press mt-3 rounded-control bg-accent px-3 py-2 text-[12.5px] font-medium text-white hover:bg-accent/90 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Вытянуть карту
          </button>
        </div>
      )}

      <p className="mt-3 text-[11px] leading-relaxed text-muted">
        Правило: одна карта на дату. Повторно ту же дату не вытянуть, следующая попытка будет на
        другой день. Развлечение, не предсказание.
      </p>
    </Tile>
  );
}
