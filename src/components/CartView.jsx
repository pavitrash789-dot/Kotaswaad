import React from "react";
import { ArrowLeft, Plus, Minus, Trash2, ArrowRight } from "lucide-react";
import Button from "./ui/Button.jsx";
import SnackIcon from "./icons/SnackArt.jsx";

/**
 * S14 — Cart View: unified "Your cart" wording, compact rhythm so totals & Checkout
 * fit comfortably near/above the mobile fold on a 1-item cart.
 */
export default function CartView({
  cartItems,
  cartCount,
  cartTotal,
  isFirstOrder,
  firstOrderDiscount,
  nationalSpeed,
  setNationalSpeed,
  deliveryFee,
  grandTotal,
  deliveryFees,
  currency,
  onContinue,
  onChangeQty,
  onCheckout,
}) {
  return (
    <section className="ks-container" style={{ maxWidth: 780, paddingTop: "20px", paddingBottom: "84px" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 8, marginBottom: 14 }}>
        <button type="button" onClick={onContinue} className="ks-btn ks-btn-ghost ks-btn-sm" style={{ paddingLeft: 0, minHeight: 36 }}>
          <ArrowLeft size={16} strokeWidth={2.6} /> Continue shopping
        </button>
        {isFirstOrder && cartItems.length > 0 && (
          <span style={{ background: "var(--ks-marigold)", color: "var(--ks-maroon)", border: "2px solid var(--ks-maroon)", borderRadius: 999, padding: "3px 12px", fontSize: "0.82rem", fontWeight: 700, fontFamily: "var(--ks-font-display)" }}>
            10% first-order discount applied
          </span>
        )}
      </div>

      <h1 className="ks-display" style={{ fontSize: "clamp(2rem, 5vw, 3.2rem)", color: "var(--ks-maroon)", margin: "0 0 16px" }}>
        Your cart
      </h1>

      {cartItems.length === 0 ? (
        <div className="ks-card ks-card--cream" style={{ border: "2.5px solid var(--ks-maroon)", textAlign: "center", padding: "48px 24px" }}>
          <div style={{ display: "flex", justifyContent: "center", marginBottom: 14 }}>
            <SnackIcon name="samosa" size={112} />
          </div>
          <h2 className="ks-display" style={{ fontSize: "1.8rem", color: "var(--ks-maroon)", margin: "0 0 8px" }}>
            Your cart is empty
          </h2>
          <p className="ks-body" style={{ color: "var(--ks-ink-muted)", margin: "0 auto 22px" }}>
            Pick snacks from any of our 19 Kota counters.
          </p>
          <Button variant="primary" size="lg" onClick={onContinue}>Browse 19 shops</Button>
        </div>
      ) : (
        <>
          {/* Items */}
          <div className="ks-card ks-card--white" style={{ border: "2.5px solid var(--ks-maroon)", marginBottom: 14, padding: "12px 18px" }}>
            {cartItems.map((item, idx) => {
              const key = `${item.shopId}::${item.name}`;
              return (
                <div
                  key={key}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 10,
                    flexWrap: "wrap",
                    paddingBlock: 10,
                    borderTop: idx === 0 ? "none" : "1.5px solid var(--ks-cream-dark)",
                  }}
                >
                  <div style={{ minWidth: 150, flex: 1 }}>
                    <div className="ks-display" style={{ fontSize: "1.1rem", color: "var(--ks-maroon)", lineHeight: 1.1 }}>{item.name}</div>
                    <div style={{ fontSize: "0.86rem", color: "var(--ks-ink-muted)" }}>{item.shopName} · {item.unit}</div>
                  </div>

                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <div style={{ display: "inline-flex", alignItems: "center", gap: 6, background: "var(--ks-cream)", border: "2px solid var(--ks-maroon)", borderRadius: 999, padding: "2px 4px" }}>
                      <button type="button" aria-label={`Decrease ${item.name}`} onClick={() => onChangeQty(key, -1)} style={{ border: "none", background: "none", color: "var(--ks-maroon)", width: 28, height: 28, cursor: "pointer", display: "inline-flex", alignItems: "center", justifyContent: "center" }}>
                        <Minus size={14} strokeWidth={2.8} />
                      </button>
                      <span className="ks-display ks-tabular" style={{ minWidth: 16, textAlign: "center" }}>{item.qty}</span>
                      <button type="button" aria-label={`Increase ${item.name}`} onClick={() => onChangeQty(key, 1)} style={{ border: "none", background: "none", color: "var(--ks-maroon)", width: 28, height: 28, cursor: "pointer", display: "inline-flex", alignItems: "center", justifyContent: "center" }}>
                        <Plus size={14} strokeWidth={2.8} />
                      </button>
                    </div>
                    <span className="ks-display ks-tabular" style={{ fontSize: "1.1rem", minWidth: 52, textAlign: "right", color: "var(--ks-maroon)" }}>
                      {currency(item.qty * item.price)}
                    </span>
                    <button type="button" aria-label={`Remove ${item.name}`} onClick={() => onChangeQty(key, -item.qty)} style={{ border: "none", background: "none", color: "var(--ks-maroon)", cursor: "pointer", padding: 4, display: "inline-flex" }}>
                      <Trash2 size={16} strokeWidth={2.3} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Delivery speed (compact side-by-side) */}
          <div style={{ marginBottom: 14 }}>
            <div style={{ fontFamily: "var(--ks-font-display)", fontWeight: 700, fontSize: "1.05rem", color: "var(--ks-maroon)", marginBottom: 8 }}>
              Delivery speed
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
              {[
                ["standard", "Standard", deliveryFees.standard],
                ["express", "Express", deliveryFees.express],
              ].map(([id, label, fee]) => {
                const active = nationalSpeed === id;
                return (
                  <label
                    key={id}
                    style={{
                      border: `2px solid ${active ? "var(--ks-maroon)" : "var(--ks-border-warm)"}`,
                      background: active ? "var(--ks-marigold)" : "var(--ks-cream)",
                      color: "var(--ks-maroon)",
                      borderRadius: "16px",
                      padding: "12px 14px",
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: 6,
                    }}
                  >
                    <span style={{ display: "inline-flex", alignItems: "center", gap: 7, fontFamily: "var(--ks-font-display)", fontWeight: 700, fontSize: "0.95rem" }}>
                      <input type="radio" name="speed" checked={active} onChange={() => setNationalSpeed(id)} />
                      {label}
                    </span>
                    <span className="ks-display ks-tabular" style={{ fontSize: "1rem" }}>{currency(fee)}</span>
                  </label>
                );
              })}
            </div>
          </div>

          {/* Totals */}
          <div className="ks-card ks-card--cream" style={{ border: "2.5px solid var(--ks-maroon)", marginBottom: 16, padding: "14px 18px", fontSize: "0.98rem" }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 5 }}>
              <span style={{ color: "var(--ks-ink-muted)" }}>Subtotal ({cartCount})</span>
              <span className="ks-tabular" style={{ fontWeight: 600 }}>{currency(cartTotal)}</span>
            </div>
            {firstOrderDiscount > 0 && (
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 5, color: "#1E5E3A", fontWeight: 700 }}>
                <span>First-order discount (10%)</span>
                <span className="ks-tabular">−{currency(firstOrderDiscount)}</span>
              </div>
            )}
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 10 }}>
              <span style={{ color: "var(--ks-ink-muted)" }}>Delivery</span>
              <span className="ks-tabular" style={{ fontWeight: 600 }}>{currency(deliveryFee)}</span>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", borderTop: "2px solid var(--ks-maroon)", paddingTop: 10 }}>
              <span className="ks-display" style={{ fontSize: "1.25rem", color: "var(--ks-maroon)" }}>Total</span>
              <span className="ks-display ks-tabular" style={{ fontSize: "1.75rem", color: "var(--ks-maroon)" }}>{currency(grandTotal)}</span>
            </div>
          </div>

          <Button variant="primary" size="lg" onClick={onCheckout} style={{ width: "100%" }}>
            <span>Checkout · {currency(grandTotal)}</span>
            <ArrowRight size={20} strokeWidth={2.8} />
          </Button>
        </>
      )}
    </section>
  );
}
