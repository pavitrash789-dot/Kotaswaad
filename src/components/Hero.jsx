import React from "react";
import { ArrowRight } from "lucide-react";
import Button from "./ui/Button.jsx";
import { PyazKachori, Samosa, Chilli, Coriander } from "./icons/SnackArt.jsx";

/**
 * S3 — Hero: Full marigold block, huge Baloo 2 headline, one line of copy,
 * one Chilli "Order Now" pill button, and bold snack art breaking out of the block.
 * Replaces LuminaSlider completely (no WebGL / Three.js / GSAP CDN).
 */
export default function Hero({ onOrderNow }) {
  return (
    <section
      aria-label="Kota Swaad hero"
      style={{
        background: "var(--ks-marigold)",
        color: "var(--ks-maroon)",
        position: "relative",
        overflow: "visible",
        paddingTop: "clamp(2.5rem, 6vw, 4.75rem)",
        paddingBottom: "clamp(2.5rem, 5vw, 4.25rem)",
      }}
    >
      <div className="ks-container ks-hero-grid">
        {/* Left: Giant Headline + 1 Line + 1 Primary Button */}
        <div style={{ position: "relative", zIndex: 3 }}>
          <h1 className="ks-hero-title">
            Asli Kota.
            <br />
            Ab ghar pe.
          </h1>

          <p
            className="ks-body"
            style={{
              color: "var(--ks-maroon)",
              fontWeight: 600,
              fontSize: "clamp(1.125rem, 1.4vw, 1.375rem)",
              margin: "clamp(1rem, 2.5vw, 1.75rem) 0 clamp(1.5rem, 3vw, 2.25rem)",
              maxWidth: "34ch",
            }}
          >
            Pick snacks from 19 Kota shops in one shared cart, delivered across India.
          </p>

          <Button variant="primary" size="lg" onClick={onOrderNow}>
            <span>Order Now</span>
            <ArrowRight size={20} strokeWidth={2.8} />
          </Button>
        </div>

        {/* Right: Oversized Snack Art breaking out of the block */}
        <div className="ks-hero-art-stage" aria-hidden="true">
          {/* Flat teal disc backing (no gradient/blur) */}
          <div className="ks-hero-disc" />

          <div className="ks-hero-piece ks-hero-kachori ks-hero-drop">
            <div className="ks-snack-float">
              <PyazKachori size={300} />
            </div>
          </div>

          <div className="ks-hero-piece ks-hero-samosa ks-hero-drop" style={{ animationDelay: "120ms" }}>
            <div className="ks-snack-float-slow">
              <Samosa size={180} />
            </div>
          </div>

          <div className="ks-hero-piece ks-hero-chilli ks-hero-drop" style={{ animationDelay: "220ms" }}>
            <Chilli size={112} />
          </div>

          <div className="ks-hero-piece ks-hero-coriander ks-hero-drop" style={{ animationDelay: "280ms" }}>
            <Coriander size={96} />
          </div>
        </div>
      </div>

      <style>{`
        .ks-hero-grid {
          display: grid;
          grid-template-columns: minmax(0, 1.15fr) minmax(0, 0.85fr);
          align-items: center;
          gap: clamp(1.5rem, 4vw, 3rem);
        }
        .ks-hero-art-stage {
          position: relative;
          min-height: 390px;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .ks-hero-disc {
          position: absolute;
          width: clamp(240px, 28vw, 380px);
          height: clamp(240px, 28vw, 380px);
          border-radius: 50%;
          background: var(--ks-teal);
          border: 5px solid var(--ks-maroon);
          z-index: 1;
        }
        .ks-hero-piece {
          position: absolute;
          z-index: 2;
        }
        .ks-hero-kachori {
          width: clamp(230px, 27vw, 355px);
          transform: translate(-6%, -2%) rotate(-5deg);
          z-index: 3;
        }
        .ks-hero-kachori svg { width: 100%; height: auto; display: block; }
        .ks-hero-samosa {
          width: clamp(148px, 16vw, 215px);
          right: -6px;
          bottom: -34px;
          transform: rotate(8deg);
          z-index: 5;
        }
        .ks-hero-samosa svg { width: 100%; height: auto; display: block; }
        .ks-hero-chilli {
          width: clamp(72px, 8vw, 112px);
          left: 4%;
          bottom: 4%;
          transform: rotate(-18deg);
          z-index: 4;
        }
        .ks-hero-chilli svg { width: 100%; height: auto; display: block; }
        .ks-hero-coriander {
          width: clamp(64px, 7vw, 96px);
          right: 6%;
          top: 2%;
          transform: rotate(20deg);
          z-index: 2;
        }
        .ks-hero-coriander svg { width: 100%; height: auto; display: block; }

        @media (max-width: 860px) {
          .ks-hero-grid {
            grid-template-columns: 1fr;
            text-align: left;
          }
          .ks-hero-art-stage {
            min-height: 280px;
            margin-top: 8px;
          }
          .ks-hero-disc {
            width: 240px;
            height: 240px;
          }
          .ks-hero-kachori {
            width: 215px;
            transform: translate(-6%, -2%) rotate(-5deg);
          }
          .ks-hero-samosa {
            width: 126px;
            right: 4%;
            bottom: -18px;
          }
          .ks-hero-chilli {
            width: 68px;
            left: 8%;
            bottom: 0;
          }
          .ks-hero-coriander {
            width: 58px;
            right: 10%;
            top: 4%;
          }
        }
      `}</style>
    </section>
  );
}
