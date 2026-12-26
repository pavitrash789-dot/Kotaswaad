import React, { useState } from "react";
import { Search, X, ArrowRight } from "lucide-react";
import Button from "./ui/Button.jsx";
import { useReveal } from "./ui/useReveal.js";
import SnackIcon from "./icons/SnackArt.jsx";

/**
 * S6 — "19 shops. One cart."
 * Search, clean filter pills (no emoji), 6 shops first then "See all 19".
 * Flat colour-block cards with distinct snack art across the initial 6 (zero repeated photos/icons).
 * Compact horizontal tiles on mobile to keep vertical pacing crisp.
 */
const CARD_TONES = [
  { bg: "var(--ks-maroon)",   fg: "var(--ks-cream)",  sub: "#F0D5B2", action: "var(--ks-cream)" },
  { bg: "var(--ks-teal)",     fg: "var(--ks-cream)",  sub: "var(--ks-on-teal-muted)", action: "var(--ks-cream)" },
  { bg: "var(--ks-marigold)", fg: "var(--ks-maroon)", sub: "#4A151A", action: "var(--ks-maroon)" },
  { bg: "var(--ks-cream)",    fg: "var(--ks-maroon)", sub: "var(--ks-ink-muted)", action: "var(--ks-maroon)", border: "2.5px solid var(--ks-maroon)" },
];

const UNIQUE_INITIAL_ART = ["pyaz-kachori", "samosa", "mawa-kachori", "bhujia", "coriander", "sev"];

function artForShop(shop, idx) {
  if (idx < UNIQUE_INITIAL_ART.length) return UNIQUE_INITIAL_ART[idx];
  if (shop.type === "kachori") return idx % 2 === 0 ? "pyaz-kachori" : "samosa";
  if (shop.type === "sweets") return "mawa-kachori";
  return idx % 2 === 0 ? "sev" : "bhujia";
}

export default function ShopDirectory({
  shops,
  allCount,
  query,
  setQuery,
  activeCategory,
  setActiveCategory,
  onSelectShop,
  onReset,
}) {
  const [showAll, setShowAll] = useState(false);
  const reveal = useReveal();

  const isFiltered = query.trim().length > 0 || activeCategory !== "all";
  const visibleShops = isFiltered || showAll ? shops : shops.slice(0, 6);
  const hasMore = !isFiltered && !showAll && shops.length > 6;

  return (
    <section
      id="shops-section"
      ref={reveal.ref}
      className={`ks-section ${reveal.className}`}
      style={{ background: "var(--ks-cream)", paddingTop: "clamp(1.5rem, 3vw, 2.5rem)" }}
    >
      <div className="ks-container">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", gap: 16, flexWrap: "wrap", marginBottom: 22 }}>
          <h2 className="ks-section-title" style={{ color: "var(--ks-maroon)" }}>
            19 shops. One cart.
          </h2>
          <p className="ks-body" style={{ color: "var(--ks-ink-muted)", margin: 0, maxWidth: "30ch" }}>
            Search by shop, snack or area. Mix items across counters.
          </p>
        </div>

        {/* Search + Filter Pills */}
        <div style={{ display: "flex", flexDirection: "column", gap: 14, marginBottom: 28 }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 12,
              background: "var(--ks-white)",
              border: "2.5px solid var(--ks-maroon)",
              borderRadius: "var(--ks-radius-pill)",
              padding: "10px 20px",
              maxWidth: 620,
            }}
          >
            <Search size={20} strokeWidth={2.5} color="var(--ks-maroon)" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search kachori, sev, or shop name…"
              aria-label="Search shops and snacks"
              style={{
                border: "none",
                outline: "none",
                background: "transparent",
                width: "100%",
                fontFamily: "var(--ks-font-body)",
                fontSize: "1.02rem",
                fontWeight: 500,
                color: "var(--ks-maroon)",
              }}
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="Clear search"
                style={{ background: "none", border: "none", cursor: "pointer", color: "var(--ks-maroon)", padding: 4, display: "inline-flex" }}
              >
                <X size={18} strokeWidth={2.5} />
              </button>
            )}
          </div>

          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }} role="tablist" aria-label="Filter shops by category">
            {[
              ["all", `All (${allCount})`],
              ["kachori", "Kachori & Samosa"],
              ["namkeen", "Namkeen & Sev"],
              ["sweets", "Sweets & Mithai"],
            ].map(([id, label]) => {
              const active = activeCategory === id;
              return (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveCategory(id)}
                  style={{
                    minHeight: 40,
                    padding: "0 18px",
                    borderRadius: "var(--ks-radius-pill)",
                    border: "2px solid var(--ks-maroon)",
                    background: active ? "var(--ks-maroon)" : "var(--ks-cream)",
                    color: active ? "var(--ks-cream)" : "var(--ks-maroon)",
                    fontFamily: "var(--ks-font-display)",
                    fontWeight: 700,
                    fontSize: "0.95rem",
                    cursor: "pointer",
                  }}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Shop Cards */}
        {visibleShops.length === 0 ? (
          <div className="ks-card ks-card--marigold" style={{ textAlign: "center", padding: "48px 24px", border: "2.5px solid var(--ks-maroon)" }}>
            <div style={{ display: "flex", justifyContent: "center", marginBottom: 14 }}>
              <SnackIcon name="chilli" size={76} />
            </div>
            <h3 className="ks-display" style={{ fontSize: "1.75rem", margin: "0 0 8px", color: "var(--ks-maroon)" }}>
              No shops matched "{query}"
            </h3>
            <p className="ks-body" style={{ margin: "0 auto 20px", color: "var(--ks-maroon)" }}>
              Try kachori, sev, or clear your filter to browse all 19 counters.
            </p>
            <Button variant="secondary" onClick={onReset}>Reset Filters</Button>
          </div>
        ) : (
          <div className="ks-shops-grid">
            {visibleShops.map((shop, idx) => {
              const tone = CARD_TONES[idx % CARD_TONES.length];
              const artName = artForShop(shop, idx);

              return (
                <button
                  key={shop.id}
                  type="button"
                  onClick={() => onSelectShop(shop.id)}
                  className="ks-card ks-card-tilt ks-shop-card"
                  style={{
                    background: tone.bg,
                    color: tone.fg,
                    border: tone.border || "none",
                    textAlign: "left",
                    cursor: "pointer",
                    display: "flex",
                  }}
                >
                  <div className="ks-shop-card-text">
                    <h3 className="ks-display ks-shop-title" style={{ color: tone.fg, margin: "0 0 4px" }}>
                      {shop.name}
                    </h3>
                    <span className="ks-shop-meta" style={{ color: tone.sub }}>
                      {shop.neighborhood} · {shop.products?.length || 0} items
                    </span>
                    <span className="ks-shop-cta" style={{ color: tone.action }}>
                      View menu <ArrowRight size={15} strokeWidth={2.6} />
                    </span>
                  </div>

                  <div className="ks-shop-card-art" aria-hidden="true">
                    <SnackIcon name={artName} size={112} />
                  </div>
                </button>
              );
            })}
          </div>
        )}

        {hasMore && (
          <div style={{ display: "flex", justifyContent: "center", marginTop: 30 }}>
            <Button variant="outline" size="lg" onClick={() => setShowAll(true)}>
              See all {shops.length} shops
            </Button>
          </div>
        )}
        {!isFiltered && showAll && shops.length > 6 && (
          <div style={{ display: "flex", justifyContent: "center", marginTop: 30 }}>
            <Button variant="outline" onClick={() => setShowAll(false)}>
              Show fewer shops
            </Button>
          </div>
        )}
      </div>

      <style>{`
        .ks-shops-grid {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 18px;
        }
        .ks-shop-card {
          flex-direction: column;
          justify-content: space-between;
          min-height: 248px;
          padding: 22px;
        }
        .ks-shop-card-text {
          display: flex;
          flex-direction: column;
          flex: 1;
        }
        .ks-shop-title {
          font-size: 1.55rem;
          line-height: 1.06;
          max-width: 15ch;
        }
        .ks-shop-meta {
          font-size: 0.94rem;
          font-weight: 600;
        }
        .ks-shop-cta {
          margin-top: auto;
          padding-top: 16px;
          display: inline-flex;
          align-items: center;
          gap: 6px;
          font-family: var(--ks-font-display);
          font-weight: 700;
          font-size: 0.98rem;
        }
        .ks-shop-card-art {
          align-self: flex-end;
          margin: -70px -10px -14px 0;
        }
        .ks-shop-card-art svg {
          width: 108px;
          height: 108px;
          display: block;
        }
        @media (max-width: 960px) {
          .ks-shops-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
        }
        @media (max-width: 600px) {
          .ks-shops-grid { grid-template-columns: 1fr; gap: 12px; }
          .ks-shop-card {
            flex-direction: row;
            align-items: center;
            min-height: 108px;
            padding: 16px 18px;
            gap: 12px;
            border-radius: 22px;
          }
          .ks-shop-title {
            font-size: 1.25rem;
            max-width: none;
          }
          .ks-shop-meta { font-size: 0.875rem; }
          .ks-shop-cta { padding-top: 8px; font-size: 0.9rem; }
          .ks-shop-card-art {
            align-self: center;
            margin: 0 -4px 0 0;
            flex-shrink: 0;
          }
          .ks-shop-card-art svg { width: 76px; height: 76px; }
        }
      `}</style>
    </section>
  );
}
