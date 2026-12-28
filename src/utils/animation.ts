export function buildCycleTiming(index: number, total: number, durationSeconds = 8): {
  beginDelay: string;
  duration: string;
} {
  const safeTotal = Math.max(1, total);
  const delay = ((index / safeTotal) * 1.8).toFixed(2);
  return {
    beginDelay: `${delay}s`,
    duration: `${durationSeconds.toFixed(2)}s`,
  };
}

export const REDUCED_MOTION_CSS = `
@media (prefers-reduced-motion: reduce) {
  * {
    animation: none !important;
    transition: none !important;
  }
  .anim-reveal, .anim-commit, .anim-pixel, .anim-bar {
    opacity: 1 !important;
    transform: none !important;
  }
}
`.trim();
