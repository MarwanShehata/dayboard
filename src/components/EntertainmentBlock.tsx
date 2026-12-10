"use client";

import { Block, Rule } from "./Block";
import { cardById } from "@/lib/tarot";
import { isFuture } from "@/lib/date";
import type { Board } from "@/lib/useBoard";

export function EntertainmentBlock({ board }: { board: Board }) {
  const { state, day } = board;
  const draw = state.tarot[day];
  const card = draw ? cardById(draw.cardId) : null;
  const roll = state.dice[0];

  return (
    <Block title="Развлечения" note="Не прогноз, а повод отвлечься">
      <div className="ga-tarot">
        <p className="ga-kicker ga-kicker-quiet">Карта дня</p>
        {card && draw ? (
          <p className="ga-tarot-card">
            <span className="ga-tarot-name">{card.name}</span>
            <span className="ga-tarot-state">{draw.reversed ? "перевёрнутая" : "прямая"}</span>
            <span className="ga-tarot-text">{draw.reversed ? card.reversed : card.upright}</span>
          </p>
        ) : (
          <>
            <p className="ga-note">
              {isFuture(day) ? "На будущий день карту не вытянуть." : "Карта появится после вашего действия."}
            </p>
            <button type="button" className="ga-link" disabled={isFuture(day)} onClick={() => board.drawTarot(day)}>
              Вытянуть карту
            </button>
          </>
        )}
        <p className="ga-note">Одна карта на дату, повторно ту же дату не вытянуть.</p>
      </div>

      <Rule />

      <div className="ga-dice">
        <div>
          <p className="ga-kicker ga-kicker-quiet">Кубик</p>
          <p className="ga-dice-value">{roll ? roll.value : "—"}</p>
        </div>
        <div className="ga-dice-side">
          <button type="button" className="ga-link" onClick={() => board.rollDice()}>
            Бросить
          </button>
          <p className="ga-dice-history">
            {state.dice.length === 0
              ? "История пуста"
              : state.dice.map((item, index) => (
                  <span key={`${item.rolledAt}-${index}`} className="ga-num">
                    {item.value}
                  </span>
                ))}
          </p>
        </div>
      </div>
    </Block>
  );
}
