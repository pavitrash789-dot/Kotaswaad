import React from "react";
import WaveDivider from "./ui/WaveDivider.jsx";

/**
 * S4 — Single-line moving text band on a Lehariya wave: "Crispy • Teekha • Asli Kota".
 * Fixed white-space: nowrap & flex-shrink: 0 so items never wrap onto two lines.
 */
const PHRASES = ["Crispy", "Teekha", "Asli Kota", "19 Shops", "One Cart", "Kota Swaad"];

export default function WaveMarquee() {
  const loopItems = [...PHRASES, ...PHRASES];

  return (
    <div style={{ background: "var(--ks-cream)", position: "relative", overflow: "hidden" }}>
      <WaveDivider
        topColor="var(--ks-marigold)"
        bottomColor="var(--ks-maroon)"
        stripeColor="var(--ks-cream)"
        height={60}
      />
      <div
        className="ks-marquee"
        role="region"
        aria-label="Crispy, Teekha, Asli Kota"
        style={{
          background: "var(--ks-maroon)",
          color: "var(--ks-marigold)",
          paddingBlock: "16px",
          overflow: "hidden",
        }}
      >
        <div
          className="ks-marquee-track"
          aria-hidden="true"
          style={{ display: "flex", flexWrap: "nowrap", width: "max-content" }}
        >
          {loopItems.map((word, idx) => (
            <span
              key={idx}
              className="ks-display"
              style={{
                fontSize: "clamp(1.45rem, 3.2vw, 2.5rem)",
                paddingInline: "clamp(0.9rem, 2.2vw, 1.75rem)",
                display: "inline-flex",
                alignItems: "center",
                gap: "clamp(0.9rem, 2.2vw, 1.75rem)",
                whiteSpace: "nowrap",
                flexShrink: 0,
                lineHeight: 1.1,
                letterSpacing: "-0.01em",
              }}
            >
              <span>{word}</span>
              <span
                aria-hidden="true"
                style={{
                  width: 4,
                  height: 22,
                  borderRadius: 2,
                  background: "var(--ks-cream)",
                  display: "inline-block",
                  transform: "skewX(-22deg)",
                  flexShrink: 0,
                  opacity: 0.75,
                }}
              />
            </span>
          ))}
        </div>
      </div>
      <WaveDivider
        topColor="var(--ks-maroon)"
        bottomColor="var(--ks-cream)"
        height={44}
      />
    </div>
  );
}
