import type { ReactNode } from "react";

type TileProps = {
  title: string;
  hint?: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
};

export function Tile({ title, hint, action, children, className = "" }: TileProps) {
  return (
    <section className={`rounded-tile border border-line bg-card p-5 shadow-tile ${className}`}>
      <header className="mb-4 flex items-start justify-between gap-3">
        <div>
          <h2 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">{title}</h2>
          {hint ? <p className="mt-1 text-xs text-muted">{hint}</p> : null}
        </div>
        {action}
      </header>
      {children}
    </section>
  );
}
