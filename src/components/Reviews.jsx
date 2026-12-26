import React from "react";

/**
 * S10 — Customer Reviews: real verified reviews ONLY.
 * Per DESIGN_LOOP.MD: hidden until the owner supplies real reviews (see NEEDS OWNER).
 */
export default function Reviews({ reviews = [] }) {
  if (!Array.isArray(reviews) || reviews.length === 0) {
    return null;
  }

  return (
    <section className="ks-section" style={{ background: "var(--ks-cream)" }}>
      <div className="ks-container">
        <h2 className="ks-section-title" style={{ color: "var(--ks-maroon)", marginBottom: 32 }}>
          What customers say
        </h2>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: 20 }}>
          {reviews.map((r, idx) => (
            <blockquote
              key={idx}
              className="ks-card ks-card--white"
              style={{ border: "2.5px solid var(--ks-maroon)", margin: 0, padding: 24 }}
            >
              <p className="ks-body" style={{ color: "var(--ks-ink-body)", margin: "0 0 14px" }}>"{r.quote}"</p>
              <footer style={{ fontFamily: "var(--ks-font-display)", fontWeight: 700, color: "var(--ks-maroon)" }}>
                {r.name}{r.city ? ` · ${r.city}` : ""}
              </footer>
            </blockquote>
          ))}
        </div>
      </div>
    </section>
  );
}
