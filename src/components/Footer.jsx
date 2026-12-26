import React from "react";
import { ArrowRight } from "lucide-react";
import Button from "./ui/Button.jsx";
import WaveDivider from "./ui/WaveDivider.jsx";

/**
 * S12 — Closing CTA block + Lehariya teal footer with giant Kota Swaad wordmark.
 * FSSAI number & policy links are omitted until supplied (tracked under NEEDS OWNER).
 */
export default function Footer({ onOrderNow, onNavigateSection, onOpenOrders, onOpenCart, hideClosingCta = false }) {
  return (
    <div style={{ marginTop: "auto" }}>
      {!hideClosingCta && (
        <>
          {/* Closing Marigold Block */}
          <WaveDivider
            topColor="var(--ks-cream)"
            bottomColor="var(--ks-marigold)"
            height={56}
          />
          <section
            aria-label="Start ordering"
            style={{
              background: "var(--ks-marigold)",
              color: "var(--ks-maroon)",
              textAlign: "center",
              padding: "clamp(3rem, 6vw, 5rem) 20px",
            }}
          >
            <div className="ks-container" style={{ maxWidth: 820 }}>
              <h2 className="ks-section-title" style={{ color: "var(--ks-maroon)", marginBottom: 18 }}>
                Ready to taste Kota?
              </h2>
              <p className="ks-body" style={{ color: "var(--ks-maroon)", fontWeight: 600, margin: "0 auto 28px", maxWidth: "40ch" }}>
                Build one shared cart across 19 local snack counters.
              </p>
              <Button variant="primary" size="lg" onClick={onOrderNow}>
                <span>Order Now</span>
                <ArrowRight size={20} strokeWidth={2.8} />
              </Button>
            </div>
          </section>
        </>
      )}

      {/* Signature Lehariya Wave into Teal Footer */}
      <WaveDivider
        topColor={hideClosingCta ? "var(--ks-cream)" : "var(--ks-marigold)"}
        bottomColor="var(--ks-teal)"
        stripeColor="var(--ks-cream)"
        height={68}
      />

      <footer
        style={{
          background: "var(--ks-teal)",
          color: "var(--ks-cream)",
          paddingTop: "clamp(2.5rem, 5vw, 4rem)",
          paddingBottom: "32px",
        }}
      >
        <div className="ks-container">
          <div className="ks-footer-grid" style={{ marginBottom: 42 }}>
            <div>
              <h3 className="ks-display" style={{ fontSize: "1.1rem", color: "#FFD266", margin: "0 0 12px" }}>
                Explore
              </h3>
              <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "flex", flexDirection: "column", gap: 8 }}>
                <li><button type="button" className="ks-foot-link" onClick={() => onNavigateSection("shops-section")}>19 Kota Shops</button></li>
                <li><button type="button" className="ks-foot-link" onClick={() => onNavigateSection("our-story")}>Our Story</button></li>
                <li><button type="button" className="ks-foot-link" onClick={() => onNavigateSection("faq-section")}>FAQ</button></li>
              </ul>
            </div>

            <div>
              <h3 className="ks-display" style={{ fontSize: "1.1rem", color: "#FFD266", margin: "0 0 12px" }}>
                Your Account
              </h3>
              <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "flex", flexDirection: "column", gap: 8 }}>
                <li><button type="button" className="ks-foot-link" onClick={onOpenOrders}>Track My Orders</button></li>
                <li><button type="button" className="ks-foot-link" onClick={onOpenCart}>View Cart</button></li>
              </ul>
            </div>

            <div>
              <h3 className="ks-display" style={{ fontSize: "1.1rem", color: "#FFD266", margin: "0 0 12px" }}>
                Contact
              </h3>
              <p style={{ margin: 0, fontSize: "1rem", color: "var(--ks-on-teal-muted)", lineHeight: 1.6 }}>
                Kota, Rajasthan 324005<br />
                Sign in with your email to check order status and invoices.
              </p>
            </div>

            <div>
              <h3 className="ks-display" style={{ fontSize: "1.1rem", color: "#FFD266", margin: "0 0 12px" }}>
                Compliance &amp; Policies
              </h3>
              <p style={{ margin: 0, fontSize: "0.95rem", color: "var(--ks-on-teal-muted)", lineHeight: 1.6 }}>
                FSSAI number, refund policy, and privacy policy pending owner details.
              </p>
            </div>
          </div>

          {/* Giant Wordmark */}
          <div
            aria-hidden="true"
            className="ks-display"
            style={{
              fontSize: "clamp(3.2rem, 13.5vw, 11rem)",
              lineHeight: 0.88,
              letterSpacing: "-0.04em",
              color: "var(--ks-cream)",
              textAlign: "center",
              paddingBlock: "10px 22px",
              borderTop: "2px solid rgba(255, 246, 229, 0.2)",
              userSelect: "none",
            }}
          >
            Kota Swaad
          </div>

          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
              gap: 10,
              fontSize: "0.9rem",
              color: "var(--ks-on-teal-muted)",
              paddingTop: 12,
              borderTop: "1px solid rgba(255, 246, 229, 0.16)",
            }}
          >
            <span>© {new Date().getFullYear()} Kota Swaad</span>
            <span>Kota, Rajasthan · India</span>
          </div>
        </div>
      </footer>

      <style>{`
        .ks-footer-grid {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 28px;
        }
        .ks-foot-link {
          background: none;
          border: none;
          padding: 0;
          color: var(--ks-cream);
          font-family: var(--ks-font-body);
          font-size: 1rem;
          font-weight: 500;
          cursor: pointer;
          text-decoration: underline;
          text-underline-offset: 4px;
          text-decoration-color: rgba(255, 246, 229, 0.35);
        }
        .ks-foot-link:hover {
          color: #FFD266;
          text-decoration-color: #FFD266;
        }
        @media (max-width: 820px) {
          .ks-footer-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
        }
        @media (max-width: 480px) {
          .ks-footer-grid { grid-template-columns: 1fr; }
        }
      `}</style>
    </div>
  );
}
