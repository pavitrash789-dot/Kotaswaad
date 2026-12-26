import React from "react";
import WaveDivider from "./ui/WaveDivider.jsx";
import { useReveal } from "./ui/useReveal.js";
import { StorefrontIcon, SharedBagIcon, PriceShieldIcon, UpiCardIcon } from "./icons/SnackArt.jsx";

/**
 * S7 — Four illustrated badges on a bold full-bleed Maroon #5E1A20 band.
 * Breaks the S5–S8 cream run for strong alternating colour-blocking rhythm.
 * Dedicated conceptual icons & true claims only. 2x2 grid on mobile.
 */
const BADGES = [
  { Icon: StorefrontIcon, title: "19 Kota shops", desc: "Nineteen counters in one place." },
  { Icon: SharedBagIcon, title: "One shared cart", desc: "Mix snacks across multiple shops." },
  { Icon: PriceShieldIcon, title: "Server-checked totals", desc: "Prices verified safely on our server." },
  { Icon: UpiCardIcon, title: "Manual UPI or COD", desc: "Verified UPI, or COD up to ₹500." },
];

export default function TrustBadges() {
  const reveal = useReveal();

  return (
    <div style={{ background: "var(--ks-cream)" }}>
      <WaveDivider topColor="var(--ks-cream)" bottomColor="var(--ks-maroon)" height={44} />
      <section
        ref={reveal.ref}
        className={`ks-section ${reveal.className}`}
        style={{
          background: "var(--ks-maroon)",
          color: "var(--ks-cream)",
          paddingBlock: "clamp(2.75rem, 5vw, 4.25rem)",
        }}
      >
        <div className="ks-container">
          <div className="ks-badges-grid">
            {BADGES.map(({ Icon, title, desc }) => (
              <div key={title} style={{ textAlign: "center", paddingInline: 4 }}>
                <div
                  style={{
                    width: 84,
                    height: 84,
                    borderRadius: "50%",
                    background: "var(--ks-cream)",
                    border: "3px solid var(--ks-marigold)",
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    marginBottom: 14,
                  }}
                >
                  <Icon size={48} />
                </div>
                <h3 className="ks-display" style={{ fontSize: "clamp(1.12rem, 1.6vw, 1.4rem)", color: "var(--ks-marigold)", margin: "0 0 6px" }}>
                  {title}
                </h3>
                <p className="ks-body" style={{ fontSize: "0.95rem", color: "#F0D5B2", margin: "0 auto", maxWidth: "22ch" }}>
                  {desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
      <WaveDivider topColor="var(--ks-maroon)" bottomColor="var(--ks-cream)" height={44} />

      <style>{`
        .ks-badges-grid {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 24px;
        }
        @media (max-width: 820px) {
          .ks-badges-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: 28px 16px;
          }
        }
      `}</style>
    </div>
  );
}
