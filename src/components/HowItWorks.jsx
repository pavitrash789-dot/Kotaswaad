import React from "react";
import { useReveal } from "./ui/useReveal.js";
import { SharedBagIcon, PackBoxIcon, DeliveryTruckIcon } from "./icons/SnackArt.jsx";

/**
 * S8 — How it works: open bold colour-block step medallions (NO identical white boxes!)
 * connected by a dashed maroon line: Choose -> We pack -> Delivered.
 */
const STEPS = [
  { num: "1", title: "Choose", Icon: SharedBagIcon, bg: "var(--ks-marigold)", fg: "var(--ks-maroon)", desc: "Pick your favourites from any of the 19 Kota shops into one cart." },
  { num: "2", title: "We pack", Icon: PackBoxIcon, bg: "var(--ks-teal)", fg: "var(--ks-cream)", desc: "Once confirmed, we gather every item together cleanly." },
  { num: "3", title: "Delivered", Icon: DeliveryTruckIcon, bg: "var(--ks-maroon)", fg: "var(--ks-cream)", desc: "Choose Standard or Express at checkout and track in My Orders." },
];

export default function HowItWorks() {
  const reveal = useReveal();

  return (
    <section
      ref={reveal.ref}
      className={`ks-section ${reveal.className}`}
      style={{ background: "var(--ks-cream)" }}
    >
      <div className="ks-container">
        <h2 className="ks-section-title" style={{ color: "var(--ks-maroon)", marginBottom: "clamp(2rem, 4vw, 3.25rem)" }}>
          How it works
        </h2>

        <div className="ks-steps-wrap">
          <div className="ks-steps-line" aria-hidden="true" />
          <div className="ks-steps-grid">
            {STEPS.map(({ num, title, Icon, bg, fg, desc }) => (
              <div key={num} style={{ position: "relative", zIndex: 2 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 16 }}>
                  <div
                    style={{
                      width: 88,
                      height: 88,
                      borderRadius: "24px",
                      background: bg,
                      color: fg,
                      border: "3px solid var(--ks-maroon)",
                      display: "inline-flex",
                      alignItems: "center",
                      justifyContent: "center",
                      position: "relative",
                      flexShrink: 0,
                    }}
                  >
                    <Icon size={48} />
                    <span
                      className="ks-display"
                      style={{
                        position: "absolute",
                        top: -10,
                        right: -10,
                        width: 30,
                        height: 30,
                        borderRadius: "50%",
                        background: "var(--ks-cream)",
                        color: "var(--ks-maroon)",
                        border: "2.5px solid var(--ks-maroon)",
                        fontSize: "0.95rem",
                        display: "inline-flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      {num}
                    </span>
                  </div>
                </div>

                <h3 className="ks-display" style={{ fontSize: "2rem", color: "var(--ks-maroon)", margin: "0 0 8px" }}>
                  {title}
                </h3>
                <p className="ks-body" style={{ color: "var(--ks-ink-body)", margin: 0, maxWidth: "28ch" }}>
                  {desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <style>{`
        .ks-steps-wrap { position: relative; }
        .ks-steps-line {
          position: absolute;
          top: 44px;
          left: 40px;
          right: 26%;
          border-top: 3px dashed var(--ks-maroon);
          opacity: 0.35;
          z-index: 1;
        }
        .ks-steps-grid {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 32px;
        }
        @media (max-width: 820px) {
          .ks-steps-line { display: none; }
          .ks-steps-grid { grid-template-columns: 1fr; gap: 28px; }
        }
      `}</style>
    </section>
  );
}
