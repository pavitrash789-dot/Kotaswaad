import React from "react";

/**
 * Rajasthan Lehariya Wave Divider — our signature brand motif.
 * Use boldly between key colour blocks (not everywhere).
 */
export default function WaveDivider({
  topColor = "var(--ks-marigold)",
  bottomColor = "var(--ks-cream)",
  stripeColor = null,
  height = 68,
  flip = false,
  className = "",
}) {
  const transform = flip ? "scale(1, -1)" : undefined;

  return (
    <div
      className={`ks-wave ${className}`.trim()}
      aria-hidden="true"
      style={{ background: topColor, lineHeight: 0 }}
    >
      <svg
        viewBox="0 0 1440 100"
        preserveAspectRatio="none"
        style={{ height, width: "100%", display: "block", transform }}
      >
        <path
          d="M0,48 C180,108 360,-12 540,48 C720,108 900,-12 1080,48 C1260,108 1380,18 1440,36 L1440,100 L0,100 Z"
          fill={bottomColor}
        />
        {stripeColor && (
          <path
            d="M0,48 C180,108 360,-12 540,48 C720,108 900,-12 1080,48 C1260,108 1380,18 1440,36"
            fill="none"
            stroke={stripeColor}
            strokeWidth="12"
            strokeLinecap="round"
          />
        )}
      </svg>
    </div>
  );
}

/**
 * Lehariya wave loading indicator for async views (orders, QR, invoice).
 */
export function WaveLoader({ color = "var(--ks-maroon)", label = "Loading…" }) {
  return (
    <span className="ks-wave-loader" role="status" aria-label={label}>
      <span className="ks-wave-loader-track">
        <svg viewBox="0 0 88 24" width="88" height="24" fill="none" aria-hidden="true">
          <path d="M0 12 Q11 2 22 12 T44 12 T66 12 T88 12" stroke={color} strokeWidth="4" strokeLinecap="round" />
        </svg>
        <svg viewBox="0 0 88 24" width="88" height="24" fill="none" aria-hidden="true">
          <path d="M0 12 Q11 2 22 12 T44 12 T66 12 T88 12" stroke={color} strokeWidth="4" strokeLinecap="round" />
        </svg>
      </span>
    </span>
  );
}
