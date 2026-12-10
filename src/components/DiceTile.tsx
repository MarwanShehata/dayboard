"use client";

import { useState } from "react";
import { Tile } from "./Tile";
import type { DiceRoll } from "@/lib/types";

const PIPS: Record<number, number[]> = {
  1: [4],
  2: [0, 8],
  3: [0, 4, 8],
  4: [0, 2, 6, 8],
  5: [0, 2, 4, 6, 8],
  6: [0, 2, 3, 5, 6, 8],
};

type Props = {
  rolls: DiceRoll[];
  onRoll: () => number;
};

export function DiceTile({ rolls, onRoll }: Props) {
  const [bump, setBump] = useState(0);
  const current = rolls[0];

  function roll() {
    onRoll();
    setBump((value) => value + 1);
  }

  return (
    <Tile title="Кубик" hint="Бросать можно сколько угодно" className="lg:col-span-4">
      <div className="flex items-center gap-4">
        <div
          key={bump}
          className="die-roll grid size-16 shrink-0 grid-cols-3 grid-rows-3 gap-1 rounded-panel bg-paper p-2 shadow-[inset_0_0_0_1px_rgba(26,25,23,0.07)]"
        >
          {Array.from({ length: 9 }).map((_, index) => (
            <span
              key={index}
              className={`rounded-full ${
                current && PIPS[current.value]?.includes(index) ? "bg-accent" : "bg-transparent"
              }`}
            />
          ))}
        </div>
        <div>
          <p className="flex items-baseline gap-1.5">
            <span className="text-[22px] font-semibold leading-none tabular-nums">
              {current ? current.value : "—"}
            </span>
            <span className="text-[11.5px] text-muted">на кубике</span>
          </p>
          <button
            type="button"
            onClick={roll}
            className="press mt-2.5 rounded-control px-3 py-1.5 text-[12.5px] font-medium hairline hover:bg-paper"
          >
            Бросить
          </button>
        </div>
      </div>

      <div className="mt-3 border-t border-line/70 pt-3">
        <p className="text-[11px] font-medium text-muted">Последние броски</p>
        {rolls.length === 0 ? (
          <p className="mt-1 text-[11.5px] text-faint">История пуста.</p>
        ) : (
          <div className="mt-1.5 flex flex-wrap gap-1">
            {rolls.map((roll, index) => (
              <span
                key={`${roll.rolledAt}-${index}`}
                className="inline-flex size-6 items-center justify-center rounded-[6px] text-[11.5px] font-medium tabular-nums hairline-soft"
                title={new Date(roll.rolledAt).toLocaleTimeString("ru-RU", {
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              >
                {roll.value}
              </span>
            ))}
          </div>
        )}
        <p className="mt-2 text-[11px] leading-relaxed text-muted">
          Храним последние 10 бросков, ограничений на количество нет.
        </p>
      </div>
    </Tile>
  );
}
