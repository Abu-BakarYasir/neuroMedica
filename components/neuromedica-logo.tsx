import { cn } from "@/lib/utils";

/**
 * NeuroMedica mark: three inputs meeting in one answer, drawn as a neuron.
 * Uses `currentColor` for the lines, so it works on light and dark surfaces.
 */
export function NeuroMedicaMark({
  size = 32,
  color = "currentColor",
  className,
}: {
  size?: number;
  /** Set this when the mark is exported to an image, where CSS colour is lost. */
  color?: string;
  className?: string;
}) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" role="img" aria-label="NeuroMedica" className={className}>
      <path
        d="M1.5 5H7C13 5 13.5 16 20 16M1.5 27H7C13 27 13.5 16 20 16M1.5 16H20"
        fill="none"
        stroke={color}
        strokeWidth="2.6"
      />
      <circle cx="23.5" cy="16" r="7" fill="#e2501c" />
    </svg>
  );
}

/** Mark and wordmark together. */
export function NeuroMedicaLogo({
  size = 28,
  className,
  textSize = "text-lg",
}: {
  size?: number;
  className?: string;
  textSize?: string;
}) {
  return (
    <span className={cn("inline-flex items-center gap-2 text-foreground", className)}>
      <NeuroMedicaMark size={size} />
      <span className={cn("font-semibold tracking-tight", textSize)}>NeuroMedica</span>
    </span>
  );
}
