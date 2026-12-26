import React from "react";
import { Plus, Minus } from "lucide-react";
import { useReveal } from "./ui/useReveal.js";
import SnackIcon from "./icons/SnackArt.jsx";

/**
 * S5 — Bestsellers: swipeable cards, different flat block colour for each,
 * big original snack art, name, pack size, price, quick Add -> quantity stepper.
 * Uses real SKUs from server/catalog.js.
 */
const ITEMS = [
  {
    shopId: "jai-ambe",
    shopName: "Jai Ambe Namkeen & Kachori",
    name: "Pyaz Kachori",
    unit: "1 pc",
    price: 40,
    art: "pyaz-kachori",
    bg: "var(--ks-marigold)",
    fg: "var(--ks-maroon)",
    sub: "#4A151A",
    btnBg: "var(--ks-maroon)",
    btnFg: "var(--ks-cream)",
  },
  {
    shopId: "ratlami",
    shopName: "Ratlami Namkeens",
    name: "Ratlami Sev",
    unit: "250g",
    price: 170,
    art: "sev",
    bg: "var(--ks-teal)",
    fg: "var(--ks-white)",
    sub: "var(--ks-on-teal-muted)",
    btnBg: "var(--ks-marigold)",
    btnFg: "var(--ks-maroon)",
  },
  {
    shopId: "jai-ambe",
    shopName: "Jai Ambe Namkeen & Kachori",
    name: "Mawa Kachori",
    unit: "1 pc",
    price: 65,
    art: "mawa-kachori",
    bg: "var(--ks-maroon)",
    fg: "var(--ks-cream)",
    sub: "#F0D5B2",
    btnBg: "var(--ks-marigold)",
    btnFg: "var(--ks-maroon)",
  },
  {
    shopId: "jodhpur-namkeen",
    shopName: "Jodhpur Namkeen",
    name: "Dal Moth",
    unit: "250g",
    price: 170,
    art: "bhujia",
    bg: "var(--ks-white)",
    fg: "var(--ks-maroon)",
    sub: "var(--ks-ink-muted)",
    btnBg: "var(--ks-maroon)",
    btnFg: "var(--ks-cream)",
    border: "2.5px solid var(--ks-maroon)",
  },
];

export default function Bestsellers({ cart, onAdd, onChangeQty, currency }) {
  const reveal = useReveal();

  return (
    <section
      ref={reveal.ref}
      className={`ks-section ${reveal.className}`}
      style={{ background: "var(--ks-cream)" }}
    >
      <div className="ks-container">
        <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: 16, flexWrap: "wrap", marginBottom: "clamp(1.75rem, 3.5vw, 2.75rem)" }}>
          <h2 className="ks-section-title" style={{ color: "var(--ks-maroon)" }}>
            Crowd favourites
          </h2>
          <p className="ks-body" style={{ color: "var(--ks-ink-muted)", margin: 0, maxWidth: "28ch" }}>
            Tap once to add Kota classics straight to your cart.
          </p>
        </div>

        <div className="ks-best-grid">
          {ITEMS.map((item) => {
            const key = `${item.shopId}::${item.name}`;
            const inCart = cart[key];

            return (
              <article
                key={key}
                className="ks-card ks-card-tilt ks-best-card"
                style={{
                  background: item.bg,
                  color: item.fg,
                  border: item.border || "none",
                  display: "flex",
                  flexDirection: "column",
                  padding: "24px 22px 22px",
                  minHeight: 340,
                }}
              >
                <div style={{ display: "flex", justifyContent: "center", alignItems: "center", paddingBlock: "4px 12px", flex: 1 }}>
                  <SnackIcon name={item.art} size={172} />
                </div>

                <div style={{ marginTop: "auto" }}>
                  <h3 className="ks-display" style={{ fontSize: "1.65rem", margin: "0 0 2px", color: item.fg }}>
                    {item.name}
                  </h3>
                  <p style={{ margin: "0 0 16px", fontSize: "0.95rem", color: item.sub, fontWeight: 500 }}>
                    {item.unit} · {item.shopName}
                  </p>

                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10 }}>
                    <span className="ks-display ks-tabular" style={{ fontSize: "1.6rem", color: item.fg }}>
                      {currency(item.price)}
                    </span>

                    {inCart ? (
                      <div
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          gap: 10,
                          background: item.btnBg,
                          color: item.btnFg,
                          borderRadius: "var(--ks-radius-pill)",
                          padding: "4px 6px",
                          minHeight: 44,
                        }}
                      >
                        <button
                          type="button"
                          onClick={() => onChangeQty(key, -1)}
                          aria-label={`Remove one ${item.name}`}
                          style={{
                            width: 34, height: 34, borderRadius: "50%", border: "none",
                            background: "rgba(255,255,255,0.18)", color: item.btnFg,
                            display: "inline-flex", alignItems: "center", justifyContent: "center", cursor: "pointer",
                          }}
                        >
                          <Minus size={16} strokeWidth={2.8} />
                        </button>
                        <span className="ks-display ks-tabular" style={{ fontSize: "1.05rem", minWidth: 20, textAlign: "center" }}>
                          {inCart.qty}
                        </span>
                        <button
                          type="button"
                          onClick={() => onChangeQty(key, 1)}
                          aria-label={`Add one more ${item.name}`}
                          style={{
                            width: 34, height: 34, borderRadius: "50%", border: "none",
                            background: "rgba(255,255,255,0.18)", color: item.btnFg,
                            display: "inline-flex", alignItems: "center", justifyContent: "center", cursor: "pointer",
                          }}
                        >
                          <Plus size={16} strokeWidth={2.8} />
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onAdd({ id: item.shopId, name: item.shopName }, item)}
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          gap: 6,
                          minHeight: 44,
                          padding: "0 18px",
                          borderRadius: "var(--ks-radius-pill)",
                          border: "none",
                          background: item.btnBg,
                          color: item.btnFg,
                          fontFamily: "var(--ks-font-display)",
                          fontWeight: 700,
                          fontSize: "1rem",
                          cursor: "pointer",
                        }}
                      >
                        <Plus size={17} strokeWidth={2.8} />
                        <span>Add</span>
                      </button>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      <style>{`
        .ks-best-grid {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 20px;
        }
        @media (max-width: 1024px) {
          .ks-best-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
        }
        @media (max-width: 640px) {
          .ks-best-grid {
            display: flex;
            overflow-x: auto;
            scroll-snap-type: x mandatory;
            gap: 14px;
            padding-bottom: 12px;
            margin-inline: calc(var(--ks-gutter) * -1);
            padding-inline: var(--ks-gutter);
            scrollbar-width: none;
          }
          .ks-best-grid::-webkit-scrollbar { display: none; }
          .ks-best-card {
            flex: 0 0 80%;
            max-width: 300px;
            scroll-snap-align: start;
          }
        }
      `}</style>
    </section>
  );
}
