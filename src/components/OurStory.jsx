import React from "react";
import { MapPin } from "lucide-react";
import WaveDivider from "./ui/WaveDivider.jsx";
import { useReveal } from "./ui/useReveal.js";

/**
 * S9 — Our Story: full Lehariya teal block with a Kota Heritage Postal Stamp emblem
 * featuring crisp Lehariya waves and a real MapPin icon.
 */
export default function OurStory() {
  const reveal = useReveal();

  return (
    <div id="our-story" style={{ background: "var(--ks-cream)" }}>
      <WaveDivider
        topColor="var(--ks-cream)"
        bottomColor="var(--ks-teal)"
        stripeColor="var(--ks-marigold)"
        height={64}
      />

      <section
        ref={reveal.ref}
        className={`ks-section ${reveal.className}`}
        style={{
          background: "var(--ks-teal)",
          color: "var(--ks-cream)",
          position: "relative",
          overflow: "hidden",
        }}
      >
        <div className="ks-container ks-story-grid">
          <div style={{ position: "relative", zIndex: 2 }}>
            <h2 className="ks-section-title" style={{ color: "var(--ks-cream)", marginBottom: 24 }}>
              Kota's snack lanes, one parcel away.
            </h2>
            <p
              className="ks-body"
              style={{
                color: "var(--ks-on-teal-muted)",
                fontSize: "clamp(1.125rem, 1.4vw, 1.3rem)",
                lineHeight: 1.65,
                margin: "0 0 18px",
                maxWidth: "52ch",
              }}
            >
              Anyone who has lived, studied, or visited Kota remembers the morning rush for pyaz kachori and the crunch of spiced sev packed to take home.
            </p>
            <p
              className="ks-body"
              style={{
                color: "var(--ks-cream)",
                fontSize: "clamp(1.125rem, 1.4vw, 1.3rem)",
                lineHeight: 1.65,
                margin: 0,
                maxWidth: "52ch",
              }}
            >
              Kota Swaad gathers 19 neighbourhood counters into one simple cart, so you can order the exact flavours you miss without juggling separate orders.
            </p>
          </div>

          <div className="ks-story-art" aria-hidden="true">
            {/* Heritage Postal Stamp Emblem with Lehariya Stripes */}
            <div
              style={{
                background: "var(--ks-marigold)",
                border: "4px solid var(--ks-maroon)",
                borderRadius: "28px",
                padding: "26px 24px",
                maxWidth: 320,
                width: "100%",
                textAlign: "center",
                color: "var(--ks-maroon)",
                position: "relative",
              }}
            >
              <div
                style={{
                  border: "2.5px dashed var(--ks-maroon)",
                  borderRadius: "20px",
                  padding: "26px 18px",
                }}
              >
                <div className="ks-display" style={{ fontSize: "3.4rem", lineHeight: 0.9, letterSpacing: "-0.03em" }}>
                  19
                </div>
                <div className="ks-display" style={{ fontSize: "1.35rem", marginTop: 4, marginBottom: 14 }}>
                  Kota Shops
                </div>

                {/* Bold Lehariya triple wave motif */}
                <svg viewBox="0 0 220 42" width="100%" height="42" fill="none" style={{ display: "block", marginBottom: 16 }}>
                  <path d="M4 12 Q28 2 52 12 T100 12 T148 12 T196 12 T216 12" stroke="#5E1A20" strokeWidth="4.5" strokeLinecap="round" />
                  <path d="M4 23 Q28 13 52 23 T100 23 T148 23 T196 23 T216 23" stroke="#1F5C63" strokeWidth="4.5" strokeLinecap="round" />
                  <path d="M4 34 Q28 24 52 34 T100 34 T148 34 T196 34 T216 34" stroke="#FFF6E5" strokeWidth="4.5" strokeLinecap="round" />
                </svg>

                <div style={{ display: "inline-flex", alignItems: "center", gap: 6, fontFamily: "var(--ks-font-display)", fontWeight: 700, fontSize: "1.1rem" }}>
                  <MapPin size={18} strokeWidth={2.6} />
                  <span>Kota · 324005</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <WaveDivider
        topColor="var(--ks-teal)"
        bottomColor="var(--ks-cream)"
        height={56}
      />

      <style>{`
        .ks-story-grid {
          display: grid;
          grid-template-columns: minmax(0, 1.25fr) minmax(0, 0.75fr);
          align-items: center;
          gap: clamp(2rem, 5vw, 4rem);
        }
        .ks-story-art { display: flex; justify-content: center; }
        @media (max-width: 860px) {
          .ks-story-grid { grid-template-columns: 1fr; }
        }
      `}</style>
    </div>
  );
}
