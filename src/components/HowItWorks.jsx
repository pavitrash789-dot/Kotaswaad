import React from "react";
import { SharedBagIcon, PackBoxIcon, DeliveryTruckIcon } from "./icons/SnackArt.jsx";

/**
 * S8 — How it works: asymmetric 2-column stacked timeline with maroon rules
 * (replaces the standard 3-up horizontal icon row).
 */
const STEPS = [
  { num: "1", title: "Choose", Icon: SharedBagIcon, bg: "var(--ks-marigold)", fg: "var(--ks-maroon)", desc: "Pick snacks from any of the 19 listed Kota shops and add them to one shared cart." },
  { num: "2", title: "We pack", Icon: PackBoxIcon, bg: "var(--ks-teal)", fg: "var(--ks-white)", desc: "Once your order and payment are confirmed, we gather every item together cleanly." },
  { num: "3", title: "Delivered", Icon: DeliveryTruckIcon, bg: "var(--ks-maroon)", fg: "var(--ks-white)", desc: "Select Standard or Express delivery at checkout and follow status updates in My Orders." },
];

export default function HowItWorks() {
  return (
    <section
      className="ks-section"
      style={{ background: "var(--ks-cream)" }}
    >
      <div className="ks-container ks-steps-layout">
        <div>
          <h2 className="ks-section-title" style={{ color: "var(--ks-maroon)", marginBottom: 14 }}>
            How it works
          </h2>
          <p className="ks-body" style={{ color: "var(--ks-ink-muted)", margin: 0, maxWidth: "24ch" }}>
            Three steps from Kota counters to your doorstep.
          </p>
        </div>

        <ol className="ks-steps-list">
          {STEPS.map(({ num, title, Icon, bg, fg, desc }, idx) => (
            <li
              key={num}
              className="ks-step-row"
              style={{
                borderTop: "2.5px solid var(--ks-maroon)",
                borderBottom: idx === STEPS.length - 1 ? "2.5px solid var(--ks-maroon)" : "none",
              }}
            >
              <div
                style={{
                  width: 72,
                  height: 72,
                  borderRadius: "20px",
                  background: bg,
                  color: fg,
                  border: "2.5px solid var(--ks-maroon)",
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexShrink: 0,
                }}
              >
                <Icon size={40} />
              </div>

              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: "flex", alignItems: "baseline", gap: 12, marginBottom: 4 }}>
                  <span className="ks-display ks-tabular" style={{ fontSize: "1.1rem", color: "var(--ks-ink-muted)" }}>
                    {num}
                  </span>
                  <h3 className="ks-display" style={{ fontSize: "clamp(1.5rem, 2.4vw, 2rem)", color: "var(--ks-maroon)", margin: 0 }}>
                    {title}
                  </h3>
                </div>
                <p className="ks-body" style={{ color: "var(--ks-ink-body)", margin: 0, maxWidth: "46ch" }}>
                  {desc}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </div>

      <style>{`
        .ks-steps-layout {
          display: grid;
          grid-template-columns: minmax(0, 0.72fr) minmax(0, 1.28fr);
          gap: clamp(2rem, 5vw, 4rem);
          align-items: start;
        }
        .ks-steps-list {
          list-style: none;
          margin: 0;
          padding: 0;
        }
        .ks-step-row {
          display: flex;
          align-items: center;
          gap: clamp(16px, 3vw, 28px);
          padding-block: clamp(22px, 3vw, 30px);
        }
        @media (max-width: 860px) {
          .ks-steps-layout { grid-template-columns: 1fr; }
        }
        @media (max-width: 480px) {
          .ks-step-row { align-items: flex-start; }
        }
      `}</style>
    </section>
  );
}
