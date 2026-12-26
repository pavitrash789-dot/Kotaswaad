import React from "react";
import { Check } from "lucide-react";
import Button from "./ui/Button.jsx";
import SnackIcon from "./icons/SnackArt.jsx";

/**
 * S16 — Order Confirmation View: bold flat Lehariya card, clear next tap.
 */
export default function OrderConfirmView({ orderId, onTrackOrders, onBackHome }) {
  return (
    <section className="ks-container" style={{ maxWidth: 640, paddingTop: "48px", paddingBottom: "96px", textAlign: "center" }}>
      <div
        className="ks-card ks-card--marigold"
        style={{
          border: "3px solid var(--ks-maroon)",
          padding: "clamp(32px, 6vw, 52px) 26px",
        }}
      >
        <div
          style={{
            width: 72,
            height: 72,
            borderRadius: "50%",
            background: "var(--ks-teal)",
            color: "var(--ks-cream)",
            border: "3px solid var(--ks-maroon)",
            margin: "0 auto 18px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Check size={38} strokeWidth={3} />
        </div>

        <h1 className="ks-section-title" style={{ color: "var(--ks-maroon)", fontSize: "clamp(2.25rem, 6vw, 3.6rem)", marginBottom: 12 }}>
          Khamma Ghani!
        </h1>

        <p className="ks-body" style={{ color: "var(--ks-maroon)", fontWeight: 600, margin: "0 auto 20px" }}>
          Your order <strong className="ks-tabular">{orderId}</strong> has been placed. Track updates anytime in My Orders.
        </p>

        <div style={{ display: "flex", justifyContent: "center", marginBottom: 24 }} aria-hidden="true">
          <SnackIcon name="pyaz-kachori" size={96} />
        </div>

        <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
          <Button variant="primary" size="lg" onClick={onTrackOrders}>
            Track My Orders
          </Button>
          <Button variant="outline" size="lg" onClick={onBackHome}>
            Back to Shops
          </Button>
        </div>
      </div>
    </section>
  );
}
