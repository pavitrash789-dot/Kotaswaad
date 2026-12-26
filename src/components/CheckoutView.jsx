import React from "react";
import { ArrowLeft, MapPin, Smartphone, Mail, ArrowRight } from "lucide-react";
import Button from "./ui/Button.jsx";

const fieldStyle = {
  border: "2px solid var(--ks-maroon)",
  borderRadius: "14px",
  padding: "12px 14px",
  fontSize: "1rem",
  background: "var(--ks-white)",
  color: "var(--ks-maroon)",
  outline: "none",
  width: "100%",
  boxSizing: "border-box",
  fontFamily: "var(--ks-font-body)",
  fontWeight: 500,
};

/**
 * S15 — Checkout View: address form, Pay via UPI / Razorpay / COD selector, single Chilli CTA.
 */
export default function CheckoutView({
  user,
  address,
  setAddress,
  formErrors,
  indianStates,
  payment,
  setPayment,
  manualUpiEnabled,
  onlineEnabled,
  grandTotal,
  codLimit,
  codAdvance,
  codDueOnDelivery,
  paying,
  currency,
  onBack,
  onPlaceOrder,
}) {
  return (
    <section className="ks-container" style={{ maxWidth: 680, paddingTop: "32px", paddingBottom: "96px" }}>
      <button type="button" onClick={onBack} className="ks-btn ks-btn-ghost ks-btn-sm" style={{ marginBottom: 16, paddingLeft: 0 }}>
        <ArrowLeft size={17} strokeWidth={2.6} /> Back to cart
      </button>

      <h1 className="ks-section-title" style={{ color: "var(--ks-maroon)", fontSize: "clamp(2.25rem, 5vw, 3.4rem)", marginBottom: 22 }}>
        Delivery &amp; payment
      </h1>

      {user && (
        <div
          className="ks-card"
          style={{
            background: "var(--ks-marigold)",
            color: "var(--ks-maroon)",
            border: "2px solid var(--ks-maroon)",
            borderRadius: "16px",
            padding: "12px 16px",
            marginBottom: 20,
            display: "flex",
            alignItems: "center",
            gap: 8,
            fontSize: "0.95rem",
            fontWeight: 600,
          }}
        >
          <Mail size={16} strokeWidth={2.4} />
          <span>Signed in as <strong>{user.email}</strong></span>
        </div>
      )}

      {/* Address Form */}
      <div className="ks-card ks-card--white" style={{ border: "2.5px solid var(--ks-maroon)", marginBottom: 22, padding: "24px 22px" }}>
        <h2 className="ks-display" style={{ fontSize: "1.35rem", color: "var(--ks-maroon)", margin: "0 0 16px", display: "flex", alignItems: "center", gap: 8 }}>
          <MapPin size={19} strokeWidth={2.5} /> Delivery address
        </h2>

        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <label style={{ display: "flex", flexDirection: "column", gap: 5 }}>
            <span style={{ fontSize: "0.92rem", fontWeight: 700, color: "var(--ks-maroon)" }}>Full name *</span>
            <input
              value={address.fullName}
              onChange={(e) => setAddress((p) => ({ ...p, fullName: e.target.value }))}
              placeholder="Recipient name"
              style={{ ...fieldStyle, borderColor: formErrors.fullName ? "var(--ks-chilli)" : "var(--ks-maroon)" }}
            />
            {formErrors.fullName && <span style={{ fontSize: "0.85rem", color: "#9E1F13", fontWeight: 600 }}>{formErrors.fullName}</span>}
          </label>

          <div className="ks-checkout-two-col">
            <label style={{ display: "flex", flexDirection: "column", gap: 5 }}>
              <span style={{ fontSize: "0.92rem", fontWeight: 700, color: "var(--ks-maroon)" }}>10-digit mobile *</span>
              <input
                type="tel"
                inputMode="numeric"
                maxLength={10}
                value={address.mobile}
                onChange={(e) => setAddress((p) => ({ ...p, mobile: e.target.value.replace(/\D/g, "") }))}
                placeholder="9876543210"
                style={{ ...fieldStyle, borderColor: formErrors.mobile ? "var(--ks-chilli)" : "var(--ks-maroon)" }}
              />
              {formErrors.mobile && <span style={{ fontSize: "0.85rem", color: "#9E1F13", fontWeight: 600 }}>{formErrors.mobile}</span>}
            </label>

            <label style={{ display: "flex", flexDirection: "column", gap: 5 }}>
              <span style={{ fontSize: "0.92rem", fontWeight: 700, color: "var(--ks-maroon)" }}>6-digit pincode *</span>
              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                value={address.pincode}
                onChange={(e) => setAddress((p) => ({ ...p, pincode: e.target.value.replace(/\D/g, "") }))}
                placeholder="324005"
                style={{ ...fieldStyle, borderColor: formErrors.pincode ? "var(--ks-chilli)" : "var(--ks-maroon)" }}
              />
              {formErrors.pincode && <span style={{ fontSize: "0.85rem", color: "#9E1F13", fontWeight: 600 }}>{formErrors.pincode}</span>}
            </label>
          </div>

          {!user && (
            <label style={{ display: "flex", flexDirection: "column", gap: 5 }}>
              <span style={{ fontSize: "0.92rem", fontWeight: 700, color: "var(--ks-maroon)" }}>Email (optional for COD)</span>
              <input
                type="email"
                value={address.email}
                onChange={(e) => setAddress((p) => ({ ...p, email: e.target.value }))}
                placeholder="name@example.com"
                style={{ ...fieldStyle, borderColor: formErrors.email ? "var(--ks-chilli)" : "var(--ks-maroon)" }}
              />
              {formErrors.email && <span style={{ fontSize: "0.85rem", color: "#9E1F13", fontWeight: 600 }}>{formErrors.email}</span>}
            </label>
          )}

          <label style={{ display: "flex", flexDirection: "column", gap: 5 }}>
            <span style={{ fontSize: "0.92rem", fontWeight: 700, color: "var(--ks-maroon)" }}>House / Flat / Building / Street *</span>
            <input
              value={address.flat}
              onChange={(e) => setAddress((p) => ({ ...p, flat: e.target.value }))}
              placeholder="House number, street, apartment"
              style={{ ...fieldStyle, borderColor: formErrors.flat ? "var(--ks-chilli)" : "var(--ks-maroon)" }}
            />
            {formErrors.flat && <span style={{ fontSize: "0.85rem", color: "#9E1F13", fontWeight: 600 }}>{formErrors.flat}</span>}
          </label>

          <div className="ks-checkout-two-col">
            <label style={{ display: "flex", flexDirection: "column", gap: 5 }}>
              <span style={{ fontSize: "0.92rem", fontWeight: 700, color: "var(--ks-maroon)" }}>City / Town *</span>
              <input
                value={address.city}
                onChange={(e) => setAddress((p) => ({ ...p, city: e.target.value }))}
                placeholder="City"
                style={{ ...fieldStyle, borderColor: formErrors.city ? "var(--ks-chilli)" : "var(--ks-maroon)" }}
              />
              {formErrors.city && <span style={{ fontSize: "0.85rem", color: "#9E1F13", fontWeight: 600 }}>{formErrors.city}</span>}
            </label>

            <label style={{ display: "flex", flexDirection: "column", gap: 5 }}>
              <span style={{ fontSize: "0.92rem", fontWeight: 700, color: "var(--ks-maroon)" }}>State *</span>
              <select
                value={address.state}
                onChange={(e) => setAddress((p) => ({ ...p, state: e.target.value }))}
                style={{ ...fieldStyle, borderColor: formErrors.state ? "var(--ks-chilli)" : "var(--ks-maroon)" }}
              >
                <option value="">Select state</option>
                {indianStates.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
              {formErrors.state && <span style={{ fontSize: "0.85rem", color: "#9E1F13", fontWeight: 600 }}>{formErrors.state}</span>}
            </label>
          </div>

          <label style={{ display: "flex", flexDirection: "column", gap: 5 }}>
            <span style={{ fontSize: "0.92rem", fontWeight: 700, color: "var(--ks-maroon)" }}>Landmark (optional)</span>
            <input
              value={address.landmark}
              onChange={(e) => setAddress((p) => ({ ...p, landmark: e.target.value }))}
              placeholder="Nearby landmark"
              style={fieldStyle}
            />
          </label>
        </div>
      </div>

      {/* Payment Method */}
      <div className="ks-card ks-card--white" style={{ border: "2.5px solid var(--ks-maroon)", marginBottom: 22, padding: "24px 22px" }}>
        <h2 className="ks-display" style={{ fontSize: "1.35rem", color: "var(--ks-maroon)", margin: "0 0 14px" }}>
          Payment method
        </h2>

        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <label
            style={{
              border: `2.5px solid ${payment === "upi_manual" ? "var(--ks-maroon)" : "var(--ks-border-warm)"}`,
              background: payment === "upi_manual" ? "var(--ks-marigold)" : "var(--ks-cream)",
              color: "var(--ks-maroon)",
              borderRadius: "18px",
              padding: "16px 18px",
              cursor: manualUpiEnabled === false ? "not-allowed" : "pointer",
              opacity: manualUpiEnabled === false ? 0.6 : 1,
            }}
          >
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, flexWrap: "wrap" }}>
              <span style={{ display: "inline-flex", alignItems: "center", gap: 8, fontFamily: "var(--ks-font-display)", fontWeight: 700, fontSize: "1.08rem" }}>
                <input type="radio" name="payment" checked={payment === "upi_manual"} disabled={manualUpiEnabled === false} onChange={() => setPayment("upi_manual")} />
                <Smartphone size={17} strokeWidth={2.4} /> Pay via UPI
              </span>
              <span style={{ fontSize: "0.78rem", fontWeight: 700, background: "var(--ks-teal)", color: "var(--ks-white)", borderRadius: 999, padding: "3px 10px" }}>
                {manualUpiEnabled ? "QR & UPI App" : "Unavailable"}
              </span>
            </div>
            <p style={{ margin: "6px 0 0 26px", fontSize: "0.92rem", color: "#3B1216", lineHeight: 1.45 }}>
              Scan QR or open your UPI app, then enter the 12-digit UTR number for verification.
              {!user && <strong style={{ display: "block", marginTop: 4 }}>Email sign-in required for UPI orders.</strong>}
            </p>
          </label>

          {onlineEnabled && (
            <label
              style={{
                border: `2.5px solid ${payment === "online" ? "var(--ks-maroon)" : "var(--ks-border-warm)"}`,
                background: payment === "online" ? "var(--ks-marigold)" : "var(--ks-cream)",
                color: "var(--ks-maroon)",
                borderRadius: "18px",
                padding: "16px 18px",
                cursor: "pointer",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
                <span style={{ display: "inline-flex", alignItems: "center", gap: 8, fontFamily: "var(--ks-font-display)", fontWeight: 700, fontSize: "1.08rem" }}>
                  <input type="radio" name="payment" checked={payment === "online"} onChange={() => setPayment("online")} />
                  Pay Online (Razorpay)
                </span>
              </div>
              <p style={{ margin: "6px 0 0 26px", fontSize: "0.92rem", color: "#3B1216" }}>
                UPI, cards and netbanking via Razorpay.
              </p>
            </label>
          )}

          <label
            style={{
              border: `2.5px solid ${payment === "cod" ? "var(--ks-maroon)" : "var(--ks-border-warm)"}`,
              background: payment === "cod" ? "var(--ks-marigold)" : "var(--ks-cream)",
              color: "var(--ks-maroon)",
              borderRadius: "18px",
              padding: "16px 18px",
              cursor: grandTotal > codLimit ? "not-allowed" : "pointer",
              opacity: grandTotal > codLimit ? 0.55 : 1,
            }}
          >
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, flexWrap: "wrap" }}>
              <span style={{ display: "inline-flex", alignItems: "center", gap: 8, fontFamily: "var(--ks-font-display)", fontWeight: 700, fontSize: "1.08rem" }}>
                <input type="radio" name="payment" checked={payment === "cod"} disabled={grandTotal > codLimit} onChange={() => setPayment("cod")} />
                Cash on Delivery
              </span>
              <span style={{ fontSize: "0.78rem", fontWeight: 700, color: "var(--ks-maroon)" }}>Up to ₹{codLimit}</span>
            </div>
            <p style={{ margin: "6px 0 0 26px", fontSize: "0.92rem", color: "#3B1216" }}>
              {grandTotal > codLimit
                ? `Orders above ₹${codLimit} require UPI payment.`
                : `₹${codAdvance > 0 ? codAdvance : Math.round(grandTotal * 0.3)} (30%) advance booking; ₹${codDueOnDelivery > 0 ? codDueOnDelivery : grandTotal - Math.round(grandTotal * 0.3)} cash on delivery.`}
            </p>
          </label>
        </div>
      </div>

      {/* Final CTA */}
      <div className="ks-card ks-card--white" style={{ border: "2.5px solid var(--ks-maroon)", padding: "22px 24px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 16 }}>
          <span style={{ fontSize: "1rem", fontWeight: 600, color: "var(--ks-ink-muted)" }}>Total to pay</span>
          <span className="ks-display ks-tabular" style={{ fontSize: "2rem", color: "var(--ks-maroon)" }}>{currency(grandTotal)}</span>
        </div>
        <Button variant="primary" size="lg" disabled={paying} onClick={onPlaceOrder} style={{ width: "100%" }}>
          <span>
            {paying
              ? "Creating order…"
              : payment === "upi_manual"
              ? `Pay ${currency(grandTotal)} via UPI`
              : payment === "online"
              ? `Pay ${currency(grandTotal)}`
              : `Confirm COD Order (${currency(grandTotal)})`}
          </span>
          {!paying && <ArrowRight size={20} strokeWidth={2.8} />}
        </Button>
      </div>

      <style>{`
        .ks-checkout-two-col {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 12px;
        }
        @media (max-width: 520px) {
          .ks-checkout-two-col {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </section>
  );
}
