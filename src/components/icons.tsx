/**
 * One icon set: 24px grid, 1.75 stroke, colour from `currentColor` so every
 * state comes from CSS. Nothing here is a separate asset per state.
 */
type IconProps = {
  size?: number;
  className?: string;
};

const base = (size: number, className: string) => ({
  width: size,
  height: size,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.75,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  className,
  "aria-hidden": true,
  focusable: false,
});

export function CheckIcon({ size = 16, className = "" }: IconProps) {
  return (
    <svg {...base(size, className)}>
      <path d="M4.5 12.5 9.5 17.5 19.5 6.5" />
    </svg>
  );
}

export function CloseIcon({ size = 16, className = "" }: IconProps) {
  return (
    <svg {...base(size, className)}>
      <path d="M6 6l12 12M18 6 6 18" />
    </svg>
  );
}

export function PlusIcon({ size = 16, className = "" }: IconProps) {
  return (
    <svg {...base(size, className)}>
      <path d="M12 5v14M5 12h14" />
    </svg>
  );
}

export function ChevronLeftIcon({ size = 16, className = "" }: IconProps) {
  return (
    <svg {...base(size, className)}>
      <path d="M14.5 5.5 8 12l6.5 6.5" />
    </svg>
  );
}

export function ChevronRightIcon({ size = 16, className = "" }: IconProps) {
  return (
    <svg {...base(size, className)}>
      <path d="M9.5 5.5 16 12l-6.5 6.5" />
    </svg>
  );
}

export function ChevronDownIcon({ size = 16, className = "" }: IconProps) {
  return (
    <svg {...base(size, className)}>
      <path d="M5.5 9.5 12 16l6.5-6.5" />
    </svg>
  );
}

export function RefreshIcon({ size = 16, className = "" }: IconProps) {
  return (
    <svg {...base(size, className)}>
      <path d="M20 12a8 8 0 1 1-2.6-5.9" />
      <path d="M20 4v4.5h-4.5" />
    </svg>
  );
}
