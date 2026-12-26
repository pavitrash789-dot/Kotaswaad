import React, { useEffect, useState } from "react";
import { Menu, X, ShoppingBag, PackageCheck, Mail, LogOut } from "lucide-react";
import WaveDivider from "./ui/WaveDivider.jsx";
import { BrandMark } from "./icons/SnackArt.jsx";

/**
 * S2 — Header: crisp Baloo 2 wordmark + Lehariya mark, Shops, Our Story, FAQ, Cart count.
 * Full-screen Marigold menu on mobile (Escape-closable, dismisses any toast).
 */
export default function Header({
  user,
  cartCount,
  cartBump,
  onHome,
  onNavigateSection,
  onOpenOrders,
  onOpenLogin,
  onLogout,
  onOpenCart,
  onMenuToggle,
}) {
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (onMenuToggle) onMenuToggle(menuOpen);
  }, [menuOpen]);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [menuOpen]);

  function handleNav(id) {
    setMenuOpen(false);
    onNavigateSection(id);
  }

  return (
    <>
      <header
        style={{
          position: "sticky",
          top: 0,
          zIndex: 120,
          background: "var(--ks-cream)",
          borderBottom: "2.5px solid var(--ks-maroon)",
        }}
      >
        <div
          className="ks-container"
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 12,
            minHeight: 68,
            paddingBlock: 8,
          }}
        >
          {/* Cohesive flat Baloo 2 wordmark + Lehariya mark */}
          <button
            type="button"
            onClick={() => { setMenuOpen(false); onHome(); }}
            aria-label="Kota Swaad home"
            style={{
              background: "none",
              border: "none",
              padding: 0,
              cursor: "pointer",
              display: "inline-flex",
              alignItems: "center",
              gap: 10,
              flexShrink: 0,
            }}
          >
            <BrandMark size={38} />
            <span
              className="ks-display"
              style={{
                fontSize: "clamp(1.35rem, 2.2vw, 1.75rem)",
                color: "var(--ks-maroon)",
                letterSpacing: "-0.03em",
                lineHeight: 1,
              }}
            >
              Kota Swaad
            </span>
          </button>

          {/* Desktop nav links */}
          <nav aria-label="Main navigation" className="ks-header-desktop-nav">
            <button type="button" className="ks-nav-link" onClick={() => handleNav("shops-section")}>Shops</button>
            <button type="button" className="ks-nav-link" onClick={() => handleNav("our-story")}>Our Story</button>
            <button type="button" className="ks-nav-link" onClick={() => handleNav("faq-section")}>FAQ</button>
          </nav>

          {/* Right actions */}
          <div style={{ display: "flex", alignItems: "center", gap: 8, flexShrink: 0 }}>
            <button
              type="button"
              onClick={onOpenOrders}
              className="ks-header-desktop-action"
              aria-label="My Orders"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
                background: "transparent",
                border: "none",
                color: "var(--ks-maroon)",
                fontFamily: "var(--ks-font-display)",
                fontWeight: 700,
                fontSize: "0.98rem",
                padding: "8px 10px",
                borderRadius: "var(--ks-radius-pill)",
                cursor: "pointer",
              }}
            >
              <PackageCheck size={18} strokeWidth={2.4} />
              <span>Orders</span>
            </button>

            {user ? (
              <div className="ks-header-desktop-action" style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
                <span style={{ fontSize: "0.875rem", fontWeight: 600, color: "var(--ks-ink-muted)", maxWidth: 110, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                  {user.name || user.email.split("@")[0]}
                </span>
                <button
                  type="button"
                  onClick={onLogout}
                  aria-label="Sign out"
                  title="Sign out"
                  style={{
                    background: "none",
                    border: "none",
                    color: "var(--ks-maroon)",
                    cursor: "pointer",
                    padding: 8,
                    borderRadius: "50%",
                    display: "inline-flex",
                  }}
                >
                  <LogOut size={17} strokeWidth={2.4} />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={onOpenLogin}
                className="ks-header-desktop-action ks-btn ks-btn-outline ks-btn-sm"
                style={{ minHeight: 40 }}
              >
                <Mail size={15} strokeWidth={2.4} />
                <span>Login</span>
              </button>
            )}

            <button
              type="button"
              onClick={onOpenCart}
              aria-label={`Open cart, ${cartCount} item${cartCount === 1 ? "" : "s"}`}
              className={`ks-btn ks-btn-secondary ks-btn-sm ${cartBump ? "ks-cart-bounce" : ""}`}
              style={{ minHeight: 42, paddingInline: "14px", gap: 6 }}
            >
              <ShoppingBag size={17} strokeWidth={2.5} />
              <span className="ks-header-cart-label">Cart</span>
              <span
                className="ks-tabular"
                style={{
                  background: "var(--ks-marigold)",
                  color: "var(--ks-maroon)",
                  borderRadius: 999,
                  minWidth: 22,
                  height: 22,
                  paddingInline: 6,
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: "0.8125rem",
                  fontWeight: 800,
                }}
              >
                {cartCount}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setMenuOpen((o) => !o)}
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              aria-expanded={menuOpen}
              className="ks-header-mobile-toggle"
              style={{
                background: "var(--ks-marigold)",
                color: "var(--ks-maroon)",
                border: "2px solid var(--ks-maroon)",
                borderRadius: "50%",
                width: 42,
                height: 42,
                alignItems: "center",
                justifyContent: "center",
                cursor: "pointer",
                flexShrink: 0,
              }}
            >
              {menuOpen ? <X size={21} strokeWidth={2.6} /> : <Menu size={21} strokeWidth={2.6} />}
            </button>
          </div>
        </div>

        <style>{`
          .ks-header-desktop-nav {
            display: flex;
            align-items: center;
            gap: 8px;
          }
          .ks-nav-link {
            background: none;
            border: none;
            color: var(--ks-maroon);
            font-family: var(--ks-font-display);
            font-weight: 700;
            font-size: 1.05rem;
            padding: 8px 14px;
            border-radius: var(--ks-radius-pill);
            cursor: pointer;
            transition: background-color 160ms ease;
          }
          .ks-nav-link:hover { background: var(--ks-marigold); }
          .ks-header-mobile-toggle { display: none; }
          @media (max-width: 820px) {
            .ks-header-desktop-nav,
            .ks-header-desktop-action { display: none !important; }
            .ks-header-mobile-toggle { display: inline-flex !important; }
            .ks-header-cart-label { display: none; }
          }
        `}</style>
      </header>

      {/* Full-screen Marigold Mobile Menu */}
      {menuOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Mobile menu"
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 200,
            background: "var(--ks-marigold)",
            color: "var(--ks-maroon)",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "14px 20px", borderBottom: "2.5px solid var(--ks-maroon)" }}>
            <div style={{ display: "inline-flex", alignItems: "center", gap: 10 }}>
              <BrandMark size={34} />
              <span className="ks-display" style={{ fontSize: "1.4rem", color: "var(--ks-maroon)" }}>Kota Swaad</span>
            </div>
            <button
              type="button"
              onClick={() => setMenuOpen(false)}
              aria-label="Close menu"
              style={{
                background: "var(--ks-maroon)",
                color: "var(--ks-cream)",
                border: "none",
                borderRadius: "50%",
                width: 44,
                height: 44,
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: "pointer",
              }}
            >
              <X size={22} strokeWidth={2.6} />
            </button>
          </div>

          <WaveDivider topColor="var(--ks-marigold)" bottomColor="var(--ks-cream)" stripeColor="var(--ks-maroon)" height={36} />

          <nav style={{ display: "flex", flexDirection: "column", gap: 2, padding: "20px 24px", flex: 1, justifyContent: "center", background: "var(--ks-marigold)" }}>
            {[
              { label: "19 Shops", onClick: () => handleNav("shops-section") },
              { label: "Our Story", onClick: () => handleNav("our-story") },
              { label: "FAQ", onClick: () => handleNav("faq-section") },
              { label: "My Orders", onClick: () => { setMenuOpen(false); onOpenOrders(); } },
            ].map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={item.onClick}
                className="ks-display"
                style={{
                  background: "none",
                  border: "none",
                  borderBottom: "2px solid rgba(94, 26, 32, 0.2)",
                  color: "var(--ks-maroon)",
                  fontSize: "2.6rem",
                  textAlign: "left",
                  padding: "16px 0",
                  cursor: "pointer",
                  lineHeight: 1.05,
                }}
              >
                {item.label}
              </button>
            ))}

            <div style={{ marginTop: 28 }}>
              {user ? (
                <button type="button" onClick={() => { setMenuOpen(false); onLogout(); }} className="ks-btn ks-btn-outline" style={{ width: "100%" }}>
                  <LogOut size={18} /> Sign out ({user.email})
                </button>
              ) : (
                <button type="button" onClick={() => { setMenuOpen(false); onOpenLogin(); }} className="ks-btn ks-btn-secondary ks-btn-lg" style={{ width: "100%" }}>
                  <Mail size={18} /> Login with Email
                </button>
              )}
            </div>
          </nav>

          <WaveDivider topColor="var(--ks-marigold)" bottomColor="var(--ks-teal)" stripeColor="var(--ks-cream)" height={54} />
        </div>
      )}
    </>
  );
}
