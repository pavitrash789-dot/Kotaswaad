import React from "react";

/**
 * S1 — Announcement Bar: strictly one true concise line (fits on 390px too).
 */
export default function AnnouncementBar({ isFirstOrder }) {
  const message = isFirstOrder
    ? "10% off your first order from 19 Kota shops"
    : "Order from 19 Kota snack shops in one shared cart";

  return (
    <div
      role="region"
      aria-label="Store announcement"
      style={{
        background: "var(--ks-maroon)",
        color: "var(--ks-cream)",
        padding: "9px 14px",
        textAlign: "center",
        fontFamily: "var(--ks-font-body)",
        fontSize: "0.9rem",
        fontWeight: 600,
        lineHeight: 1.25,
        whiteSpace: "nowrap",
        overflow: "hidden",
        textOverflow: "ellipsis",
      }}
    >
      <span>{message}</span>
    </div>
  );
}
