import React from "react";
import { ArrowLeft, MapPin, Plus, Minus } from "lucide-react";
import SnackIcon from "./icons/SnackArt.jsx";

function artForShop(shop) {
  if (shop.type === "kachori") return "pyaz-kachori";
  if (shop.type === "sweets") return "mawa-kachori";
  return "sev";
}

function itemArt(name, idx = 0) {
  const n = String(name || "").toLowerCase();
  if (n.includes("mawa")) return "mawa-kachori";
  if (n.includes("samosa")) return "samosa";
  if (n.includes("kachori")) return "pyaz-kachori";
  if (n.includes("sev")) return "sev";
  if (n.includes("spicy") || n.includes("chilli") || n.includes("mirch") || n.includes("ratlami") || n.includes("lahsun") || n.includes("teekha")) return "chilli";
  if (n.includes("pudina") || n.includes("podina") || n.includes("palak") || n.includes("hara") || n.includes("methi") || n.includes("coriander") || n.includes("dhaniya")) return "coriander";
  return idx % 2 === 0 ? "bhujia" : "sev";
}

/**
 * S13 — Shop Menu View: cohesive flat colour-block banner (no harsh balloon photo)
 * and alternating warm-tinted menu cards with crisp snack marks.
 */
export default function ShopMenuView({ shop, cart, onBack, onAdd, onChangeQty, currency }) {
  if (!shop) return null;
  const cleanQuote = shop.id === "jai-ambe"
    ? "Kota counter known for namkeen and kachori."
    : shop.quote;

  return (
    <section className="ks-container" style={{ paddingTop: "24px", paddingBottom: "110px" }}>
      <button
        type="button"
        onClick={onBack}
        className="ks-btn ks-btn-ghost ks-btn-sm"
        style={{ marginBottom: 14, paddingLeft: 0 }}
      >
        <ArrowLeft size={17} strokeWidth={2.6} /> All 19 shops
      </button>

      {/* Cohesive Flat Teal/Maroon Shop Hero */}
      <div
        className="ks-card"
        style={{
          background: "var(--ks-maroon)",
          color: "var(--ks-cream)",
          border: "3px solid var(--ks-maroon)",
          padding: "clamp(24px, 4vw, 40px)",
          marginBottom: 32,
          display: "grid",
          gridTemplateColumns: "minmax(0, 1fr) auto",
          gap: 24,
          alignItems: "center",
        }}
      >
        <div>
          <h1 className="ks-section-title" style={{ color: "var(--ks-cream)", fontSize: "clamp(2rem, 5vw, 3.5rem)", marginBottom: 12 }}>
            {shop.name}
          </h1>
          <p className="ks-body" style={{ color: "#F0D5B2", margin: "0 0 14px", maxWidth: "48ch" }}>
            {cleanQuote}
          </p>
          <div style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: "0.95rem", fontWeight: 600, color: "var(--ks-marigold)" }}>
            <MapPin size={16} strokeWidth={2.4} />
            <span>{shop.neighborhood || shop.location}</span>
          </div>
        </div>

        <div className="ks-shop-hero-art" aria-hidden="true">
          <div style={{ background: "var(--ks-marigold)", borderRadius: "24px", padding: "12px", border: "3px solid var(--ks-cream)" }}>
            <SnackIcon name={artForShop(shop)} size={124} />
          </div>
        </div>
      </div>

      {/* Menu Heading */}
      <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", flexWrap: "wrap", gap: 10, borderBottom: "2.5px solid var(--ks-maroon)", paddingBottom: 10, marginBottom: 22 }}>
        <h2 className="ks-display" style={{ fontSize: "1.95rem", color: "var(--ks-maroon)", margin: 0 }}>
          Menu ({shop.products?.length || 0})
        </h2>
      </div>

      {/* Menu Grid (warm tinted flat rows/cards instead of plain white boxes) */}
      <div className="ks-menu-grid">
        {(shop.products || []).map((p, idx) => {
          const key = `${shop.id}::${p.name}`;
          const inCart = cart[key];
          const baseBg = inCart
            ? "var(--ks-marigold)"
            : idx % 2 === 0
            ? "var(--ks-cream-dark)"
            : "var(--ks-cream)";

          return (
            <article
              key={p.name}
              className="ks-card"
              style={{
                background: baseBg,
                color: "var(--ks-maroon)",
                border: "2px solid var(--ks-maroon)",
                borderRadius: "22px",
                padding: "16px 18px",
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                gap: 12,
              }}
            >
              <div style={{ display: "flex", gap: 12, alignItems: "flex-start" }}>
                <div style={{ flexShrink: 0, marginTop: 2 }} aria-hidden="true">
                  <SnackIcon name={itemArt(p.name, idx)} size={48} />
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 8 }}>
                    <h3 className="ks-display" style={{ fontSize: "1.15rem", margin: 0, lineHeight: 1.15, color: "var(--ks-maroon)" }}>
                      {p.name}
                    </h3>
                    <span className="ks-display ks-tabular" style={{ fontSize: "1.2rem", color: "var(--ks-maroon)", whiteSpace: "nowrap" }}>
                      {currency(p.price)}
                    </span>
                  </div>
                  <div style={{ fontSize: "0.88rem", color: inCart ? "#4A151A" : "var(--ks-ink-muted)", marginTop: 3, fontWeight: 600 }}>
                    {p.unit}
                  </div>
                </div>
              </div>

              {p.desc && (
                <p style={{ fontSize: "0.9rem", color: inCart ? "#3B1216" : "var(--ks-ink-body)", margin: 0, lineHeight: 1.4 }}>
                  {p.desc}
                </p>
              )}

              <div style={{ display: "flex", justifyContent: "flex-end" }}>
                {inCart ? (
                  <div
                    style={{
                      display: "inline-flex", alignItems: "center", gap: 10,
                      background: "var(--ks-maroon)", color: "var(--ks-cream)",
                      borderRadius: "var(--ks-radius-pill)", padding: "3px 6px", minHeight: 40,
                    }}
                  >
                    <button type="button" onClick={() => onChangeQty(key, -1)} aria-label={`Remove one ${p.name}`} style={{ width: 30, height: 30, borderRadius: "50%", border: "none", background: "rgba(255,255,255,0.18)", color: "var(--ks-cream)", display: "inline-flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}>
                      <Minus size={14} strokeWidth={2.8} />
                    </button>
                    <span className="ks-display ks-tabular" style={{ minWidth: 18, textAlign: "center" }}>{inCart.qty}</span>
                    <button type="button" onClick={() => onChangeQty(key, 1)} aria-label={`Add one more ${p.name}`} style={{ width: 30, height: 30, borderRadius: "50%", border: "none", background: "rgba(255,255,255,0.18)", color: "var(--ks-cream)", display: "inline-flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}>
                      <Plus size={14} strokeWidth={2.8} />
                    </button>
                  </div>
                ) : (
                  <button type="button" onClick={() => onAdd(shop, p)} className="ks-btn ks-btn-secondary ks-btn-sm">
                    <Plus size={15} strokeWidth={2.8} /> Add
                  </button>
                )}
              </div>
            </article>
          );
        })}
      </div>

      <style>{`
        .ks-menu-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
          gap: 14px;
        }
        @media (max-width: 600px) {
          .ks-shop-hero-art { display: none; }
        }
      `}</style>
    </section>
  );
}
