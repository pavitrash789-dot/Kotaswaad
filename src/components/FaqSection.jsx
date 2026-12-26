import React, { useState } from "react";
import { Plus, Minus } from "lucide-react";
import { useReveal } from "./ui/useReveal.js";

/**
 * S11 — Left-aligned 2-column FAQ accordion on cream #FFF6E5 with crisp maroon rules
 * (zero stacked identical white boxes).
 */
const FAQS = [
  {
    q: "Can I order from multiple Kota shops in one cart?",
    a: "Yes. You can add snacks from any of the 19 listed shops into the same cart and place one combined order.",
  },
  {
    q: "How do delivery options and fees work?",
    a: "At checkout you can choose Standard delivery (₹129) or Express delivery (₹249). The final total is always calculated on our server from the current menu.",
  },
  {
    q: "How does Manual UPI payment work?",
    a: "Sign in with your email, choose Pay via UPI at checkout, scan the QR code (or tap Open UPI App on mobile), and submit your 12-digit UTR number. Our team checks the transfer and marks your order PAID before packing. Invoices unlock as soon as payment is verified.",
  },
  {
    q: "Is Cash on Delivery available?",
    a: "Cash on Delivery is available on orders up to ₹500, with a 30% advance booking amount and the remaining 70% due on delivery.",
  },
  {
    q: "How does the first-order discount apply?",
    a: "Eligible first-time visitors receive 10% off the item subtotal automatically at checkout — no promo code needed.",
  },
];

export default function FaqSection() {
  const [openIdx, setOpenIdx] = useState(0);
  const reveal = useReveal();

  return (
    <section
      id="faq-section"
      ref={reveal.ref}
      className={`ks-section ${reveal.className}`}
      style={{ background: "var(--ks-cream)" }}
    >
      <div className="ks-container ks-faq-grid">
        <div>
          <h2 className="ks-section-title" style={{ color: "var(--ks-maroon)", marginBottom: 14 }}>
            Questions?
          </h2>
          <p className="ks-body" style={{ color: "var(--ks-ink-muted)", margin: 0, maxWidth: "24ch" }}>
            Everything about ordering, UPI verification, and delivery.
          </p>
        </div>

        <div style={{ borderTop: "2.5px solid var(--ks-maroon)" }}>
          {FAQS.map((item, idx) => {
            const isOpen = openIdx === idx;
            const panelId = `ks-faq-panel-${idx}`;
            return (
              <div
                key={item.q}
                style={{
                  borderBottom: "2.5px solid var(--ks-maroon)",
                  background: isOpen ? "var(--ks-marigold)" : "transparent",
                  transition: "background-color 180ms ease",
                  paddingInline: isOpen ? "20px" : "4px",
                }}
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => setOpenIdx(isOpen ? -1 : idx)}
                  style={{
                    width: "100%",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 16,
                    paddingBlock: "22px",
                    background: "none",
                    border: "none",
                    cursor: "pointer",
                    textAlign: "left",
                    color: "var(--ks-maroon)",
                  }}
                >
                  <span className="ks-display" style={{ fontSize: "clamp(1.18rem, 1.9vw, 1.45rem)", lineHeight: 1.2 }}>
                    {item.q}
                  </span>
                  <span
                    style={{
                      width: 36,
                      height: 36,
                      borderRadius: "50%",
                      background: isOpen ? "var(--ks-maroon)" : "var(--ks-cream-dark)",
                      color: isOpen ? "var(--ks-cream)" : "var(--ks-maroon)",
                      border: "2px solid var(--ks-maroon)",
                      display: "inline-flex",
                      alignItems: "center",
                      justifyContent: "center",
                      flexShrink: 0,
                    }}
                  >
                    {isOpen ? <Minus size={18} strokeWidth={2.8} /> : <Plus size={18} strokeWidth={2.8} />}
                  </span>
                </button>
                {isOpen && (
                  <div
                    id={panelId}
                    role="region"
                    style={{
                      paddingBottom: "22px",
                      fontSize: "1.05rem",
                      lineHeight: 1.6,
                      color: "var(--ks-maroon)",
                      fontWeight: 500,
                      maxWidth: "60ch",
                    }}
                  >
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <style>{`
        .ks-faq-grid {
          display: grid;
          grid-template-columns: minmax(0, 0.72fr) minmax(0, 1.28fr);
          gap: clamp(2rem, 5vw, 4rem);
          align-items: start;
        }
        @media (max-width: 860px) {
          .ks-faq-grid { grid-template-columns: 1fr; }
        }
      `}</style>
    </section>
  );
}
