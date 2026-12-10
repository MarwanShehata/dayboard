import { TOPICS, type Topic } from "@/lib/topics";

type Props = {
  topic: Topic;
  /** "active" marks a tag that matches one of the chosen interests. */
  tone?: "neutral" | "active";
};

export function TopicChip({ topic, tone = "neutral" }: Props) {
  const skin =
    tone === "active"
      ? "bg-accentSoft text-accent hairline-accent"
      : "bg-paper text-muted hairline-soft";

  return (
    <span
      className={`inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-medium leading-[1.35] ${skin}`}
    >
      {TOPICS[topic].label}
    </span>
  );
}
