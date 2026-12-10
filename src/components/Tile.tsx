import type { ReactNode } from "react";

type TileProps = {
  title: string;
  hint?: ReactNode;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
  /** "flat" for panels that explain something rather than hold content. */
  tone?: "card" | "flat";
};

export function Tile({ title, hint, action, children, className = "", tone = "card" }: TileProps) {
  const surface = tone === "card" ? "bg-card shadow-tile" : "bg-paper/70 shadow-panel";

  return (
    <section className={`rounded-tile ${surface} p-5 ${className}`}>
      <header className="mb-4 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-[13px] font-semibold leading-none tracking-[-0.01em] text-ink">{title}</h2>
          {hint ? <p className="mt-1.5 text-[11.5px] leading-snug text-muted">{hint}</p> : null}
        </div>
        {action ? <div className="shrink-0">{action}</div> : null}
      </header>
      {children}
    </section>
  );
}
