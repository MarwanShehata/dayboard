/**
 * Icons from the better-icons set (lucide collection, 24px grid, 2px stroke).
 * Pulled with `npx better-icons get lucide:<name>` and kept as plain paths so
 * every state (hover, pressed, disabled) comes from CSS colour, not from a
 * second asset.
 */
type IconProps = {
  size?: number;
  className?: string;
  strokeWidth?: number;
};

function Glyph({
  children,
  size = 16,
  className = "",
  strokeWidth = 1.75,
}: IconProps & { children: React.ReactNode }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden
      focusable="false"
    >
      {children}
    </svg>
  );
}

export function CheckIcon(props: IconProps) {
  return <Glyph {...props}><path d="M20 6L9 17l-5-5"/></Glyph>;
}

export function CloseIcon(props: IconProps) {
  return <Glyph {...props}><path d="M18 6L6 18M6 6l12 12"/></Glyph>;
}

export function PlusIcon(props: IconProps) {
  return <Glyph {...props}><path d="M5 12h14m-7-7v14"/></Glyph>;
}

export function ChevronLeftIcon(props: IconProps) {
  return <Glyph {...props}><path d="m15 18l-6-6l6-6"/></Glyph>;
}

export function ChevronRightIcon(props: IconProps) {
  return <Glyph {...props}><path d="m9 18l6-6l-6-6"/></Glyph>;
}

export function ChevronDownIcon(props: IconProps) {
  return <Glyph {...props}><path d="m6 9l6 6l6-6"/></Glyph>;
}

export function RefreshIcon(props: IconProps) {
  return <Glyph {...props}><g><path d="M3 12a9 9 0 0 1 9-9a9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5m5 4a9 9 0 0 1-9 9a9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/></g></Glyph>;
}

export function CalendarIcon(props: IconProps) {
  return <Glyph {...props}><g><path d="M8 2v3m8-3v3"/><rect width="18" height="18" x="3" y="3" rx="2"/><path d="M3 9h18M8 13h.01M12 13h.01M16 13h.01M8 17h.01M12 17h.01M16 17h.01"/></g></Glyph>;
}

export function FlameIcon(props: IconProps) {
  return <Glyph {...props}><path d="M12 3q1 4 4 6.5t3 5.5a1 1 0 0 1-14 0a5 5 0 0 1 1-3a1 1 0 0 0 5 0c0-2-1.5-3-1.5-5q0-2 2.5-4"/></Glyph>;
}

export function ArrowUpRightIcon(props: IconProps) {
  return <Glyph {...props}><path d="M7 7h10v10M7 17L17 7"/></Glyph>;
}

export function RotateCcwIcon(props: IconProps) {
  return <Glyph {...props}><g><path d="M3 12a9 9 0 1 0 9-9a9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/></g></Glyph>;
}

export function PencilIcon(props: IconProps) {
  return <Glyph {...props}><path d="M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497zM15 5l4 4"/></Glyph>;
}

export function TrashIcon(props: IconProps) {
  return <Glyph {...props}><path d="M10 11v6m4-6v6m5-11v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></Glyph>;
}

export function SparkleIcon(props: IconProps) {
  return <Glyph {...props}><g><path d="M11.017 2.814a1 1 0 0 1 1.966 0l1.051 5.558a2 2 0 0 0 1.594 1.594l5.558 1.051a1 1 0 0 1 0 1.966l-5.558 1.051a2 2 0 0 0-1.594 1.594l-1.051 5.558a1 1 0 0 1-1.966 0l-1.051-5.558a2 2 0 0 0-1.594-1.594l-5.558-1.051a1 1 0 0 1 0-1.966l5.558-1.051a2 2 0 0 0 1.594-1.594zM20 2v4m2-2h-4"/><circle cx="4" cy="20" r="2"/></g></Glyph>;
}
