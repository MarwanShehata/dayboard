import type { ReactNode } from "react";

type BlockProps = {
  title: string;
  note?: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
};

/** One section of the page: a small label, an optional note, a rule under it. */
export function Block({ title, note, action, children, className = "" }: BlockProps) {
  return (
    <section className={`ga-block ${className}`}>
      <div className="ga-block-head">
        <h2 className="ga-kicker">{title}</h2>
        {action}
      </div>
      {note ? <p className="ga-note">{note}</p> : null}
      {children}
    </section>
  );
}

/** A rule is the only divider in this design; two weights, nothing else. */
export function Rule({ weight = "thin" }: { weight?: "thin" | "double" }) {
  return <div className={weight === "double" ? "ga-rule-double" : "ga-rule"} aria-hidden />;
}
