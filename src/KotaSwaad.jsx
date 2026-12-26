import React, { useState, useMemo, useEffect, useRef } from "react";
import {
  Search, MapPin, Star, ShoppingBag, Plus, Minus, ArrowLeft, X, Check,
  Package, Trash2, LogOut, Mail, PackageCheck, ShieldCheck, Flame, Truck,
  Clock, Sparkles, Filter, ChevronDown, ChevronRight, Copy, CheckCircle,
  RefreshCw, AlertCircle, Phone, Heart, Award, ArrowRight, Eye, Info,
  Smartphone, FileText
} from "lucide-react";
import LuminaSlider from "./LuminaSlider.jsx";
import UpiPaymentPage from "./UpiPaymentPage.jsx";
import InvoiceModal from "./InvoiceModal.jsx";
import { ENRICHED_SHOPS, COD_LIMIT as CATALOG_COD_LIMIT, DELIVERY_FEES } from "../server/catalog.js";

/* ---------- Palette & Design System ----------
   ink:      #5E1A20  (deep royal Kota-stone maroon — headlines & structure)
   paper:    #FBF7EE  (warm besan & cream kraft background)
   panel:    #FFFDF9  (raised ivory paper for cards)
   ghee:     #C98A1E  (turmeric & ghee amber gold)
   gold:     #E8B84B  (bright festive gold)
   lehariya: #1F5C63  (Rajasthani peacock teal — links & secondary accents)
   char:     #2B1210  (deep roasted charcoal text)
   muted:    #7A5A50  (warm terracotta muted text)
   border:   #E8D5B5  (warm heritage border)
----------------------------------------------- */

const FONT_IMPORT = `@import url('https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,500;9..144,600;9..144,700&family=Karla:wght@400;500;600;700&display=swap');`;

const INDIAN_STATES = [
  "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chhattisgarh", "Goa", "Gujarat", "Haryana", "Himachal Pradesh", "Jharkhand", "Karnataka", "Kerala", "Madhya Pradesh", "Maharashtra", "Manipur", "Meghalaya", "Mizoram", "Nagaland", "Odisha", "Punjab", "Rajasthan", "Sikkim", "Tamil Nadu", "Telangana", "Tripura", "Uttar Pradesh", "Uttarakhand", "West Bengal", "Delhi", "Jammu & Kashmir", "Ladakh", "Puducherry", "Chandigarh", "Andaman & Nicobar Islands", "Dadra & Nagar Haveli and Daman & Diu", "Lakshadweep",
];

const fieldStyle = {
  border: "1.5px solid #DFC79B",
  borderRadius: 4,
  padding: "11px 14px",
  fontSize: 14.5,
  background: "#FFFDF9",
  color: "#2B1210",
  outline: "none",
  transition: "border-color 0.2s ease, box-shadow 0.2s ease",
  width: "100%",
  boxSizing: "border-box",
};

function currency(n) {
  return `₹${(Math.round(n) || 0).toLocaleString("en-IN")}`;
}

/* ---------- Login Component (Email OTP) ---------- */
function LoginView({ pendingAction, onBack, onRequestOtp, onVerifyOtp, onSignedIn }) {
  const [step, setStep] = useState("email");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const [notice, setNotice] = useState(null);
  const codeRef = useRef(null);

  const heading =
    pendingAction === "checkout"
      ? "Sign in to complete order"
      : pendingAction === "orders"
      ? "Sign in to track orders"
      : "Welcome to Kota Swaad";

  async function handleSubmitEmail(e) {
    e.preventDefault();
    if (busy) return;
    setError(null);
    setBusy(true);
    try {
      await onRequestOtp(email.trim());
      setStep("code");
      setNotice(`We sent a 6-digit verification code to ${email.trim()}.`);
      setTimeout(() => codeRef.current && codeRef.current.focus(), 60);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function handleSubmitCode(e) {
    e.preventDefault();
    if (busy) return;
    setError(null);
    setBusy(true);
    try {
      await onVerifyOtp(email.trim(), code.trim());
      onSignedIn();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function handleResend() {
    if (busy) return;
    setError(null);
    setBusy(true);
    try {
      await onRequestOtp(email.trim());
      setNotice(`A fresh 6-digit verification code was sent to ${email.trim()}.`);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section style={{ maxWidth: 440, margin: "40px auto", padding: "20px 20px 80px" }}>
      <button onClick={onBack} style={{ display: "flex", alignItems: "center", gap: 6, background: "none", border: "none", cursor: "pointer", color: "#5E1A20", fontWeight: 700, fontSize: 14, marginBottom: 20 }}>
        <ArrowLeft size={16} /> Back to menu
      </button>
      <div style={{ background: "#FFFDF9", border: "1.5px solid #DFC79B", borderRadius: 8, padding: "30px 26px", boxShadow: "0 8px 30px rgba(94, 26, 32, 0.08)" }}>
        <div style={{ width: 48, height: 48, borderRadius: "50%", background: "#F4E8D0", border: "1px solid #DFC79B", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 16 }}>
          <Mail size={22} color="#5E1A20" />
        </div>
        <h2 className="disp" style={{ fontSize: 24, color: "#5E1A20", fontWeight: 700, marginBottom: 6 }}>{heading}</h2>
        <p style={{ fontSize: 13.5, color: "#7A5A50", marginBottom: 20, lineHeight: 1.5 }}>
          {step === "email"
            ? "We'll send a 6-digit one-time code to your email. No passwords needed."
            : notice || `Enter the 6-digit verification code sent to ${email}.`}
        </p>

        {error && (
          <div style={{ background: "#FBEAE7", border: "1px solid #B0402F", borderRadius: 4, padding: "10px 14px", marginBottom: 16, fontSize: 13, color: "#8A2A2A" }}>
            {error}
          </div>
        )}

        {step === "email" ? (
          <form onSubmit={handleSubmitEmail} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <label style={{ display: "flex", flexDirection: "column", gap: 5 }}>
              <span style={{ fontSize: 13, fontWeight: 700, color: "#2B1210" }}>Your Email Address</span>
              <input
                type="email"
                required
                autoFocus
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                style={fieldStyle}
              />
            </label>
            <button
              type="submit"
              disabled={busy || !email.trim()}
              style={{
                background: "#5E1A20", color: "#FFF9EC", border: "none", borderRadius: 4, padding: "12px",
                fontSize: 14.5, fontWeight: 700, cursor: busy ? "wait" : "pointer", opacity: busy || !email.trim() ? 0.7 : 1,
              }}
            >
              {busy ? "Sending Code…" : "Send One-Time Code →"}
            </button>
          </form>
        ) : (
          <form onSubmit={handleSubmitCode} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <label style={{ display: "flex", flexDirection: "column", gap: 5 }}>
              <span style={{ fontSize: 13, fontWeight: 700, color: "#2B1210" }}>6-Digit Login Code</span>
              <input
                ref={codeRef}
                type="text"
                required
                maxLength={6}
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
                placeholder="000000"
                style={{ ...fieldStyle, letterSpacing: "0.25em", textAlign: "center", fontSize: 20, fontWeight: 700 }}
              />
            </label>
            <button
              type="submit"
              disabled={busy || code.trim().length !== 6}
              style={{
                background: "#5E1A20", color: "#FFF9EC", border: "none", borderRadius: 4, padding: "12px",
                fontSize: 14.5, fontWeight: 700, cursor: busy ? "wait" : "pointer", opacity: busy || code.trim().length !== 6 ? 0.7 : 1,
              }}
            >
              {busy ? "Verifying…" : "Sign In & Continue"}
            </button>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 4, fontSize: 12.5 }}>
              <button type="button" onClick={() => { setStep("email"); setCode(""); setError(null); }} style={{ background: "none", border: "none", color: "#7A5A50", cursor: "pointer", textDecoration: "underline" }}>
                Use different email
              </button>
              <button type="button" onClick={handleResend} style={{ background: "none", border: "none", color: "#1F5C63", cursor: "pointer", fontWeight: 700 }}>
                Resend code
              </button>
            </div>
          </form>
        )}

        {pendingAction === "checkout" && (
          <div style={{ marginTop: 22, paddingTop: 18, borderTop: "1px dashed #DFC79B", textAlign: "center" }}>
            <div style={{ fontSize: 12.5, color: "#7A5A50", marginBottom: 10 }}>Prefer not to log in right now?</div>
            <button
              type="button"
              onClick={() => onSignedIn(true)}
              style={{
                background: "#FFFDF9",
                border: "1.5px solid #1F5C63",
                color: "#1F5C63",
                borderRadius: 4,
                padding: "9px 18px",
                fontSize: 13.5,
                fontWeight: 700,
                cursor: "pointer",
                width: "100%",
                transition: "all 0.15s ease",
              }}
            >
              ⚡ Continue to Checkout as Guest →
            </button>
          </div>
        )}
      </div>
    </section>
  );
}

/* ---------- Customer Order Tracking Panel ---------- */
function getCustomerStatusMeta(o) {
  const payStatus = o.paymentStatus || (o.payment === "upi_manual" ? "PENDING_PAYMENT" : o.payment === "cod" ? "DUE_ON_DELIVERY" : "PAID");
  const st = o.status || "received";
  if (st === "cancelled") return { label: "Cancelled", bg: "#FBEAE7", color: "#8A2A2A", progress: 0 };
  if (payStatus === "PENDING_PAYMENT") return { label: "Pending Payment", bg: "#FDF3DD", color: "#8A5D10", progress: 10 };
  if (payStatus === "VERIFICATION_PENDING") return { label: "Verification Pending", bg: "#EFEAFE", color: "#5B21B6", progress: 25 };
  if (payStatus === "PAYMENT_REJECTED") return { label: "Payment Rejected", bg: "#FBEAE7", color: "#8A2A2A", progress: 15 };
  if (st === "delivered") return { label: "✓ Delivered", bg: "#EAF3EA", color: "#2B6B2B", progress: 100 };
  if (st === "dispatched") return { label: "Dispatched", bg: "#EFEAFE", color: "#5B21B6", progress: 72 };
  if (st === "preparing") return { label: "Preparing", bg: "#E0F2FE", color: "#0369A1", progress: 48 };
  if (st === "PAID") return { label: "✓ Paid — Ready to Pack", bg: "#EAF3EA", color: "#2B6B2B", progress: 35 };
  return { label: "Order Received & Packing", bg: "#FDF3DD", color: "#8A5D10", progress: 35 };
}

function MyOrdersPanel({ user, orders, loading, error, onRefresh, onBack, onShop, onReorder, onPayUpi, onViewInvoice }) {
  const [expandedId, setExpandedId] = useState(null);

  return (
    <section style={{ maxWidth: 840, margin: "0 auto", padding: "32px 20px 80px" }}>
      <button onClick={onBack} style={{ display: "flex", alignItems: "center", gap: 6, background: "none", border: "none", cursor: "pointer", color: "#5E1A20", fontWeight: 700, fontSize: 14, marginBottom: 18 }}>
        <ArrowLeft size={16} /> Back to shops
      </button>

      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 24, flexWrap: "wrap", gap: 12 }}>
        <div>
          <h2 className="disp" style={{ fontSize: 28, color: "#5E1A20", fontWeight: 700, margin: 0 }}>My Orders</h2>
          <p style={{ fontSize: 13.5, color: "#7A5A50", margin: "4px 0 0" }}>Orders placed with <strong>{user?.email}</strong></p>
        </div>
        <button
          onClick={onRefresh}
          style={{ display: "flex", alignItems: "center", gap: 6, background: "#FFFDF9", border: "1.5px solid #DFC79B", color: "#5E1A20", borderRadius: 4, padding: "8px 14px", fontSize: 13, fontWeight: 700, cursor: "pointer" }}
        >
          <RefreshCw size={14} className={loading ? "spin" : ""} /> Refresh
        </button>
      </div>

      {error && (
        <div style={{ background: "#FBEAE7", border: "1px solid #B0402F", borderRadius: 6, padding: "10px 14px", marginBottom: 16, fontSize: 13, color: "#8A2A2A" }}>
          {error}
        </div>
      )}

      {loading && orders.length === 0 ? (
        <div style={{ textAlign: "center", padding: "40px", color: "#7A5A50" }}>Loading your orders…</div>
      ) : orders.length === 0 ? (
        <div style={{ background: "#FFFDF9", border: "1.5px solid #DFC79B", borderRadius: 8, padding: "48px 24px", textAlign: "center" }}>
          <div style={{ width: 56, height: 56, borderRadius: "50%", background: "#F4E8D0", margin: "0 auto 16px", display: "flex", alignItems: "center", justifyContent: "center", color: "#5E1A20" }}>
            <Package size={26} />
          </div>
          <h3 className="disp" style={{ fontSize: 20, color: "#5E1A20", fontWeight: 700, margin: 0 }}>No orders yet</h3>
          <p style={{ fontSize: 14, color: "#7A5A50", maxWidth: 400, margin: "8px auto 20px" }}>
            Craving fresh Hing Kachori or Ratlami Sev? Browse our 19 legendary Kota counters.
          </p>
          <button
            onClick={onShop}
            style={{ background: "#5E1A20", color: "#FFF9EC", border: "none", borderRadius: 4, padding: "12px 24px", fontSize: 14.5, fontWeight: 700, cursor: "pointer" }}
          >
            Explore Snacks
          </button>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {orders.map((o) => {
            const isExp = expandedId === o.id;
            const meta = getCustomerStatusMeta(o);
            const payStatus = o.paymentStatus || (o.payment === "upi_manual" ? "PENDING_PAYMENT" : o.payment === "cod" ? "DUE_ON_DELIVERY" : "PAID");
            const isUpi = o.payment === "upi_manual";
            const isPaid = payStatus === "PAID";
            const isDelivered = o.status === "delivered";
            const isDispatched = o.status === "dispatched" || isDelivered;
            const isPacking = o.status === "preparing" || isDispatched || isPaid || o.status === "received";
            const rejectionReason = o.rejectionReason || o.paymentDetails?.rejectionReason || null;

            return (
              <div key={o.id} style={{ background: "#FFFDF9", border: "1.5px solid #DFC79B", borderRadius: 8, padding: "20px 22px", boxShadow: "0 2px 12px rgba(94, 26, 32, 0.05)" }}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 12 }}>
                  <div>
                    <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                      <span className="disp" style={{ fontWeight: 700, fontSize: 18, color: "#5E1A20" }}>{o.id}</span>
                      <span style={{
                        fontSize: 11.5, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.05em",
                        background: meta.bg, color: meta.color, padding: "3px 10px", borderRadius: 20,
                      }}>
                        {meta.label}
                      </span>
                      <span style={{ fontSize: 11.5, fontWeight: 700, color: "#7A5A50", background: "#FBF7EE", border: "1px solid #EADBC3", padding: "2px 8px", borderRadius: 4 }}>
                        Payment: {payStatus}
                      </span>
                    </div>
                    <div style={{ fontSize: 13, color: "#7A5A50", marginTop: 4 }}>
                      Placed on {new Date(o.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                      {o.paymentDetails?.utr ? ` · UTR ${o.paymentDetails.utr}` : ""}
                    </div>
                  </div>

                  <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
                    <div style={{ textAlign: "right", marginRight: 4 }}>
                      <div style={{ fontWeight: 700, fontSize: 18, color: "#2B1210" }}>{currency(o.total)}</div>
                      <div style={{ fontSize: 12, color: "#7A5A50" }}>{o.items?.length || 0} items</div>
                    </div>
                    {isUpi && (payStatus === "PENDING_PAYMENT" || payStatus === "PAYMENT_REJECTED") && onPayUpi && (
                      <button
                        onClick={() => onPayUpi(o)}
                        style={{ background: "#1F5C63", border: "none", borderRadius: 4, padding: "8px 14px", fontSize: 12.5, fontWeight: 700, color: "#FFF", cursor: "pointer" }}
                      >
                        {payStatus === "PAYMENT_REJECTED" ? "Resubmit UTR" : "Pay via UPI"}
                      </button>
                    )}
                    {isUpi && payStatus === "VERIFICATION_PENDING" && onPayUpi && (
                      <button
                        onClick={() => onPayUpi(o)}
                        style={{ background: "#EFEAFE", border: "1px solid #8B5CF6", borderRadius: 4, padding: "8px 12px", fontSize: 12.5, fontWeight: 700, color: "#5B21B6", cursor: "pointer" }}
                      >
                        Payment Status
                      </button>
                    )}
                    {isPaid && onViewInvoice && (
                      <button
                        onClick={() => onViewInvoice(o.id)}
                        style={{ display: "inline-flex", alignItems: "center", gap: 5, background: "#EAF3EA", border: "1px solid #2B6B2B", borderRadius: 4, padding: "8px 12px", fontSize: 12.5, fontWeight: 700, color: "#2B6B2B", cursor: "pointer" }}
                      >
                        <FileText size={13} /> Invoice
                      </button>
                    )}
                    <button
                      onClick={() => setExpandedId(isExp ? null : o.id)}
                      style={{ background: "#F4E8D0", border: "1px solid #DFC79B", borderRadius: 4, padding: "8px 14px", fontSize: 13, fontWeight: 700, color: "#5E1A20", cursor: "pointer" }}
                    >
                      {isExp ? "Hide" : "Details"}
                    </button>
                  </div>
                </div>

                {payStatus === "PAYMENT_REJECTED" && rejectionReason && (
                  <div style={{ marginTop: 12, background: "#FBEAE7", border: "1px solid #B0402F", borderRadius: 6, padding: "10px 14px", fontSize: 13, color: "#8A2A2A", display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap", justifyContent: "space-between" }}>
                    <div>
                      <strong>Payment Rejected:</strong> {rejectionReason}
                    </div>
                  </div>
                )}

                {/* 4-Stage Visual Progress Bar */}
                <div style={{ marginTop: 18, paddingTop: 16, borderTop: "1px solid #EADBC3" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", position: "relative", marginBottom: 8 }}>
                    <div style={{ position: "absolute", top: 10, left: 16, right: 16, height: 3, background: "#EADBC3", zIndex: 1 }}>
                      <div style={{ height: "100%", background: "#5E1A20", width: `${meta.progress}%`, transition: "width 0.4s ease" }} />
                    </div>
                    {[
                      { label: "Order Placed", done: true },
                      { label: "Paid / Confirmed", done: isPaid || (!isUpi && o.status !== "cancelled") },
                      { label: "Packing / Shipped", done: isDispatched || (isPacking && o.status === "preparing") },
                      { label: "Delivered", done: isDelivered },
                    ].map((step, idx) => (
                      <div key={idx} style={{ position: "relative", zIndex: 2, display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
                        <div style={{
                          width: 22, height: 22, borderRadius: "50%",
                          background: step.done ? "#5E1A20" : "#FFFDF9",
                          border: `2px solid ${step.done ? "#5E1A20" : "#DFC79B"}`,
                          color: step.done ? "#FFF9EC" : "#7A5A50",
                          display: "flex", alignItems: "center", justifyContent: "center",
                          fontSize: 10, fontWeight: 700,
                        }}>
                          {step.done ? "✓" : idx + 1}
                        </div>
                        <span style={{ fontSize: 11, fontWeight: 600, color: step.done ? "#5E1A20" : "#7A5A50", textAlign: "center" }}>
                          {step.label}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {isExp && (
                  <div style={{ marginTop: 16, paddingTop: 16, borderTop: "1px dashed #DFC79B", display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 18, fontSize: 13.5 }}>
                    <div>
                      <div style={{ fontWeight: 700, color: "#5E1A20", marginBottom: 6 }}>Snacks in this Parcel:</div>
                      <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                        {(o.items || []).map((it, idx) => (
                          <div key={idx} style={{ display: "flex", justifyContent: "space-between", gap: 8 }}>
                            <span>{it.name} × {it.qty} <span style={{ color: "#7A5A50" }}>({it.shopName})</span></span>
                            <span style={{ fontWeight: 600 }}>{currency((it.price || 0) * (it.qty || 0))}</span>
                          </div>
                        ))}
                      </div>
                      {onReorder && (
                        <button
                          onClick={() => onReorder(o.items)}
                          style={{ marginTop: 12, display: "inline-flex", alignItems: "center", gap: 6, background: "none", border: "1px solid #1F5C63", color: "#1F5C63", borderRadius: 4, padding: "6px 12px", fontSize: 12.5, fontWeight: 700, cursor: "pointer" }}
                        >
                          <RefreshCw size={13} /> Reorder these items
                        </button>
                      )}
                    </div>
                    <div>
                      <div style={{ fontWeight: 700, color: "#5E1A20", marginBottom: 6 }}>Shipped to:</div>
                      <div style={{ color: "#4A2B27", lineHeight: 1.5 }}>
                        <strong>{o.address?.fullName}</strong><br />
                        {o.address?.flat}, {o.address?.area}<br />
                        {o.address?.city}, {o.address?.state} — {o.address?.pincode}<br />
                        Phone: {o.address?.mobile}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}

/* ---------- Trust & Heritage Highlights ---------- */
function TrustSection() {
  const points = [
    {
      icon: <ShieldCheck size={28} color="#C98A1E" />,
      title: "19 Certified Iconic Shops",
      desc: "Every shop on our platform is a generational Kota landmark with decades of local heritage.",
    },
    {
      icon: <PackageCheck size={28} color="#1F5C63" />,
      title: "30-Day Crispness Guarantee",
      desc: "Food-grade nitrogen/vacuum sealed packaging locks out moisture so namkeen arrives crunchy.",
    },
    {
      icon: <Flame size={28} color="#5E1A20" />,
      title: "Fried Fresh Every Morning",
      desc: "Dispatched direct from hot morning batches in Kota, never sitting in fulfillment warehouses.",
    },
    {
      icon: <Truck size={28} color="#C98A1E" />,
      title: "Pan-India Express (2–5 Days)",
      desc: "Doorstep delivery across all 28 states & 8 UTs with dedicated live tracking updates.",
    },
  ];

  return (
    <section style={{ borderBottom: "1px solid #EADBC3", background: "#FFFDF9", padding: "40px 20px" }}>
      <div style={{ maxWidth: 1080, margin: "0 auto", display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(230px, 1fr))", gap: 24 }}>
        {points.map((pt, idx) => (
          <div key={idx} style={{ display: "flex", gap: 14, alignItems: "flex-start" }}>
            <div style={{ padding: 10, background: "#FBF7EE", borderRadius: 8, border: "1px solid #EADBC3", flexShrink: 0 }}>
              {pt.icon}
            </div>
            <div>
              <div className="disp" style={{ fontSize: 16, fontWeight: 700, color: "#2B1210", marginBottom: 4 }}>{pt.title}</div>
              <div style={{ fontSize: 13, color: "#7A5A50", lineHeight: 1.5 }}>{pt.desc}</div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

/* ---------- Curated Best-Sellers Quick Add Shelf ---------- */
function FeaturedSnacks({ onQuickAdd }) {
  const featured = [
    {
      name: "Pyaz Kachori",
      shopId: "jai-ambe",
      shopName: "Jai Ambe Namkeen & Kachori",
      unit: "1 pc",
      price: 40,
      badge: "⭐ Kota's Signature",
      desc: "Crispy, flaky crust stuffed with sweet onions and authentic Kota spices.",
      img: "/slides/1.jpg",
    },
    {
      name: "Ratlami Sev",
      shopId: "ratlami",
      shopName: "Ratlami Namkeens",
      unit: "250g",
      price: 170,
      badge: "🌶️ Extra Clove Punch",
      desc: "The world-famous pungent besan sev with double clove (laung) seasoning.",
      img: "/slides/2.jpg",
    },
    {
      name: "Mawa Kachori",
      shopId: "jai-ambe",
      shopName: "Jai Ambe Namkeen & Kachori",
      unit: "1 pc",
      price: 65,
      badge: "🍯 Pure Desi Ghee",
      desc: "Rich khoya and dry-fruit filled royal pastry steeped in saffron syrup.",
      img: "/slides/3.jpg",
    },
    {
      name: "Dal Moth",
      shopId: "jodhpur-namkeen",
      shopName: "Jodhpur Namkeen",
      unit: "250g",
      price: 170,
      badge: "🥨 Crunchy Favorite",
      desc: "Crispy fried whole lentils tossed with aromatic Hing and Rajasthani masala.",
      img: "/slides/2.jpg",
    },
  ];

  return (
    <section style={{ maxWidth: 1080, margin: "0 auto", padding: "40px 20px 20px" }}>
      <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", marginBottom: 18 }}>
        <div>
          <span style={{ fontSize: 12, fontWeight: 700, color: "#C98A1E", textTransform: "uppercase", letterSpacing: "0.1em" }}>Iconic Taste</span>
          <h2 className="disp" style={{ fontSize: 24, fontWeight: 700, color: "#5E1A20", margin: "2px 0 0" }}>Kota's Most-Loved Bites</h2>
        </div>
        <span style={{ fontSize: 13, color: "#7A5A50", fontWeight: 600 }}>Fresh morning batches</span>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(230px, 1fr))", gap: 16 }}>
        {featured.map((item) => (
          <div
            key={item.name}
            style={{
              background: "#FFFDF9",
              border: "1.5px solid #DFC79B",
              borderRadius: 8,
              overflow: "hidden",
              boxShadow: "0 4px 14px rgba(94, 26, 32, 0.05)",
              display: "flex",
              flexDirection: "column",
            }}
          >
            <div style={{ height: 120, position: "relative", backgroundImage: `url(${item.img})`, backgroundSize: "cover", backgroundPosition: "center" }}>
              <div style={{ position: "absolute", inset: 0, background: "linear-gradient(to top, rgba(43, 18, 16, 0.75) 0%, transparent 60%)" }} />
              <span style={{ position: "absolute", top: 10, left: 10, fontSize: 11, fontWeight: 700, background: "#5E1A20", color: "#FFF9EC", padding: "3px 8px", borderRadius: 3 }}>
                {item.badge}
              </span>
            </div>
            <div style={{ padding: "14px 16px", display: "flex", flexDirection: "column", flex: 1 }}>
              <div style={{ fontWeight: 700, fontSize: 16, color: "#2B1210" }}>{item.name}</div>
              <div style={{ fontSize: 12, color: "#7A5A50", marginTop: 2 }}>{item.shopName}</div>
              <p style={{ fontSize: 12, color: "#4A2B27", margin: "8px 0 12px", lineHeight: 1.4, flex: 1 }}>{item.desc}</p>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", borderTop: "1px solid #EADBC3", paddingTop: 10, marginTop: "auto" }}>
                <div>
                  <span style={{ fontWeight: 700, fontSize: 16, color: "#5E1A20" }}>{currency(item.price)}</span>
                  <span style={{ fontSize: 12, color: "#7A5A50", marginLeft: 4 }}>/ {item.unit}</span>
                </div>
                <button
                  onClick={() => onQuickAdd({ id: item.shopId, name: item.shopName }, item)}
                  style={{
                    background: "#5E1A20", color: "#FFF9EC", border: "none", borderRadius: 4, padding: "7px 14px",
                    fontSize: 12.5, fontWeight: 700, cursor: "pointer", display: "inline-flex", alignItems: "center", gap: 4,
                  }}
                >
                  <Plus size={14} /> Add
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

/* ---------- Customer Testimonials ---------- */
function CustomerReviews() {
  const reviews = [
    {
      name: "Aman Singhal",
      city: "Bengaluru",
      quote: "Received Suwalal Pyaz Kachori and Ratlami Sev in Bengaluru in 3 days. The vacuum sealing is top notch — smelled and tasted like I was back in Rampura!",
      rating: 5,
    },
    {
      name: "Pooja Sharma",
      city: "New Delhi",
      quote: "My son studies for NEET in Kota and always raved about Jai Ambe. Ordered their Laung Sev and Mix Namkeen for Diwali. Whole family loved it.",
      rating: 5,
    },
    {
      name: "Vikram Rathore",
      city: "Mumbai",
      quote: "Finding authentic Mawa Kachori outside Rajasthan was impossible until Kota Swaad. Reheated it gently in oven — pure heaven.",
      rating: 5,
    },
  ];

  return (
    <section style={{ maxWidth: 1080, margin: "0 auto", padding: "40px 20px 20px" }}>
      <div style={{ textAlign: "center", marginBottom: 28 }}>
        <span style={{ fontSize: 12, fontWeight: 700, color: "#C98A1E", textTransform: "uppercase", letterSpacing: "0.1em" }}>Delivered Across India</span>
        <h2 className="disp" style={{ fontSize: 26, fontWeight: 700, color: "#5E1A20", margin: "4px 0 0" }}>Loved by Foodies & Kota Alumni</h2>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 18 }}>
        {reviews.map((r, idx) => (
          <div key={idx} style={{ background: "#FFFDF9", border: "1.5px solid #DFC79B", borderRadius: 8, padding: "20px 22px", boxShadow: "0 4px 14px rgba(94, 26, 32, 0.04)" }}>
            <div style={{ display: "flex", gap: 3, color: "#C98A1E", marginBottom: 10 }}>
              {[...Array(r.rating)].map((_, i) => <Star key={i} size={15} fill="#C98A1E" color="#C98A1E" />)}
            </div>
            <p style={{ fontSize: 13.5, fontStyle: "italic", color: "#2B1210", lineHeight: 1.6, margin: "0 0 14px" }}>
              "{r.quote}"
            </p>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", borderTop: "1px solid #EADBC3", paddingTop: 10 }}>
              <span style={{ fontWeight: 700, fontSize: 13.5, color: "#5E1A20" }}>{r.name}</span>
              <span style={{ fontSize: 12, color: "#7A5A50", display: "flex", alignItems: "center", gap: 3 }}>
                <MapPin size={12} /> {r.city}
              </span>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

/* ---------- FAQ Section ---------- */
function FAQSection() {
  const [openIdx, setOpenIdx] = useState(null);

  const faqs = [
    {
      q: "How does fresh kachori stay crisp during transit?",
      a: "Packaged namkeen, bhujia and vacuum-sealed sweets travel nationwide without any issue (up to 30 days). Fresh-fried items like Pyaz Kachori and Samosa are dispatched using express air courier with food-grade moisture absorbers. For best taste upon arrival, warm in an oven or air fryer for 3–5 minutes at 180°C.",
    },
    {
      q: "How long does shipping take to my city?",
      a: "We offer two delivery speeds: Average delivery takes 4–5 business days (₹129), and Fast Express takes 2 business days (₹249). You can select your preferred option at checkout.",
    },
    {
      q: "Is Cash on Delivery available?",
      a: "Yes! Cash on Delivery is available for orders up to ₹500. To prevent uncollected parcels of perishable snacks, a nominal 30% advance deposit is paid online to confirm the booking, and the remaining 70% is paid in cash on delivery.",
    },
    {
      q: "Are all items 100% vegetarian?",
      a: "Yes, 100%! Every single shop in our Kota catalog is strictly vegetarian, adhering to traditional Rajasthani culinary principles and pure ingredients.",
    },
  ];

  return (
    <section style={{ maxWidth: 780, margin: "0 auto", padding: "40px 20px 60px" }}>
      <div style={{ textAlign: "center", marginBottom: 24 }}>
        <h2 className="disp" style={{ fontSize: 24, fontWeight: 700, color: "#5E1A20" }}>Frequently Asked Questions</h2>
        <p style={{ fontSize: 13.5, color: "#7A5A50", margin: "4px 0 0" }}>Everything you need to know about packaging, delivery, and shelf life.</p>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {faqs.map((f, idx) => {
          const isOpen = openIdx === idx;
          return (
            <div
              key={idx}
              style={{ background: "#FFFDF9", border: "1.5px solid #DFC79B", borderRadius: 6, overflow: "hidden" }}
            >
              <button
                onClick={() => setOpenIdx(isOpen ? null : idx)}
                style={{
                  width: "100%", background: "none", border: "none", padding: "16px 20px", textAlign: "left",
                  display: "flex", justifyContent: "space-between", alignItems: "center", cursor: "pointer",
                }}
              >
                <span className="disp" style={{ fontWeight: 600, fontSize: 15, color: "#2B1210" }}>{f.q}</span>
                <ChevronDown size={18} color="#5E1A20" style={{ transform: isOpen ? "rotate(180deg)" : "none", transition: "transform 0.2s ease" }} />
              </button>
              {isOpen && (
                <div style={{ padding: "0 20px 16px", fontSize: 13.5, color: "#7A5A50", lineHeight: 1.6, borderTop: "1px solid #EADBC3", paddingTop: 12 }}>
                  {f.a}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}

/* ---------- Main KotaSwaad Application ---------- */
export default function KotaSwaad() {
  const [view, setView] = useState("home"); // home | shop | cart | checkout | upi_pay | confirm | login | orders
  const [query, setQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState("all");
  const [sortBy, setSortBy] = useState("recommended");
  const [activeShopId, setActiveShopId] = useState(null);
  const [cart, setCart] = useState({});
  const [deliveryMode, setDeliveryMode] = useState("national");
  const [nationalSpeed, setNationalSpeed] = useState("standard");
  const [payment, setPayment] = useState("upi_manual");
  const [onlineEnabled, setOnlineEnabled] = useState(null);
  const [manualUpiEnabled, setManualUpiEnabled] = useState(null);
  const [upiConfig, setUpiConfig] = useState({ upiId: "", payeeName: "KotaSwaad" });
  const [activeUpiOrder, setActiveUpiOrder] = useState(null);
  const [invoiceOrderId, setInvoiceOrderId] = useState(null);
  const [paying, setPaying] = useState(false);
  const [orderId, setOrderId] = useState(null);
  const [lastPayment, setLastPayment] = useState(null);

  // Address and form state
  const [address, setAddress] = useState({
    country: "India", fullName: "", email: "", mobile: "", pincode: "", flat: "", area: "", landmark: "", city: "", state: "", isDefault: false, instructions: "",
  });
  const [formErrors, setFormErrors] = useState({});
  const [showInstructions, setShowInstructions] = useState(false);
  const [toast, setToast] = useState(null);
  const [cartBump, setCartBump] = useState(false);
  const firstRun = useRef(true);
  const [isFirstOrder, setIsFirstOrder] = useState(null);


  // Customer account
  const [user, setUser] = useState(null);
  const [myOrders, setMyOrders] = useState([]);
  const [myOrdersLoading, setMyOrdersLoading] = useState(false);
  const [myOrdersError, setMyOrdersError] = useState(null);
  const [pendingAction, setPendingAction] = useState(null);

  const activeShop = useMemo(
    () => ENRICHED_SHOPS.find((s) => s.id === activeShopId) || null,
    [activeShopId]
  );

  const filteredShops = useMemo(() => {
    let list = [...ENRICHED_SHOPS];

    if (activeCategory !== "all") {
      if (activeCategory === "top-rated") {
        list = list.filter((s) => s.rating >= 4.5);
      } else {
        list = list.filter((s) => s.type === activeCategory);
      }
    }

    if (query.trim()) {
      const q = query.toLowerCase().trim();
      list = list.filter((s) => {
        const inShopName = s.name.toLowerCase().includes(q);
        const inLocation = (s.location || "").toLowerCase().includes(q) || (s.neighborhood || "").toLowerCase().includes(q);
        const inQuote = (s.quote || "").toLowerCase().includes(q);
        const inProducts = (s.products || []).some((p) => p.name.toLowerCase().includes(q));
        return inShopName || inLocation || inQuote || inProducts;
      });
    }

    if (sortBy === "rating") {
      list.sort((a, b) => b.rating - a.rating);
    } else if (sortBy === "reviews") {
      const parseRev = (r) => (r.includes("K") ? parseFloat(r) * 1000 : parseInt(r, 10) || 0);
      list.sort((a, b) => parseRev(b.reviews) - parseRev(a.reviews));
    }

    return list;
  }, [query, activeCategory, sortBy]);

  const cartItems = useMemo(() => Object.values(cart), [cart]);
  const cartCount = useMemo(() => cartItems.reduce((acc, it) => acc + it.qty, 0), [cartItems]);
  const cartTotal = useMemo(() => cartItems.reduce((acc, it) => acc + it.qty * it.price, 0), [cartItems]);

  const deliveryFee = useMemo(() => {
    return nationalSpeed === "express" ? DELIVERY_FEES.express : DELIVERY_FEES.standard;
  }, [nationalSpeed]);

  const firstOrderDiscount = useMemo(() => {
    return isFirstOrder && cartTotal > 0 ? Math.round(cartTotal * 0.1) : 0;
  }, [isFirstOrder, cartTotal]);

  const grandTotal = useMemo(() => {
    return Math.max(0, cartTotal - firstOrderDiscount + deliveryFee);
  }, [cartTotal, firstOrderDiscount, deliveryFee]);

  const COD_LIMIT = CATALOG_COD_LIMIT;
  const codAdvance = useMemo(() => {
    return payment === "cod" ? Math.round(grandTotal * 0.3) : 0;
  }, [payment, grandTotal]);
  const codDueOnDelivery = useMemo(() => {
    return payment === "cod" ? grandTotal - codAdvance : 0;
  }, [payment, grandTotal, codAdvance]);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch("/api/visitor");
        const data = await res.json();
        setIsFirstOrder(!!data.isFirstOrder);
      } catch (err) {
        setIsFirstOrder(true);
      }
    })();
    (async () => {
      try {
        const res = await fetch("/api/auth/me");
        const data = await res.json();
        setUser(data.user || false);
        if (data.user?.email) {
          setAddress((p) => ({ ...p, email: data.user.email }));
        }
      } catch (err) {
        setUser(false);
      }
    })();
    (async () => {
      try {
        const res = await fetch("/api/payments/status");
        const data = await res.json();
        const isOnline = !!data.onlinePaymentEnabled;
        const isUpi = !!data.manualUpiEnabled;
        setOnlineEnabled(isOnline);
        setManualUpiEnabled(isUpi);
        if (isUpi) {
          setUpiConfig({ upiId: data.upiId || "", payeeName: data.payeeName || "KotaSwaad" });
          setPayment("upi_manual");
        } else if (isOnline) {
          setPayment("online");
        } else {
          setPayment("cod");
        }
      } catch {
        setOnlineEnabled(false);
        setManualUpiEnabled(false);
        setPayment("cod");
      }
    })();
  }, []);

  useEffect(() => {
    if (firstRun.current) { firstRun.current = false; return; }
    setCartBump(true);
    const t = setTimeout(() => setCartBump(false), 320);
    return () => clearTimeout(t);
  }, [cartCount]);

  function addToCart(shop, product) {
    const key = `${shop.id}::${product.name}`;
    setCart((prev) => {
      const existing = prev[key];
      return {
        ...prev,
        [key]: existing
          ? { ...existing, qty: existing.qty + 1 }
          : { shopId: shop.id, shopName: shop.name, name: product.name, unit: product.unit, price: product.price, qty: 1 },
      };
    });
    setToast(`Added ${product.name} to cart`);
    window.clearTimeout(window.__toastTimer);
    window.__toastTimer = window.setTimeout(() => setToast(null), 1800);
  }

  function changeQty(key, delta) {
    setCart((prev) => {
      const item = prev[key];
      if (!item) return prev;
      const nextQty = item.qty + delta;
      if (nextQty <= 0) {
        const { [key]: _, ...rest } = prev;
        return rest;
      }
      return { ...prev, [key]: { ...item, qty: nextQty } };
    });
  }

  async function requestOtp(email) {
    const res = await fetch("/api/auth/request-otp", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || "Couldn't send the code. Please try again.");
    return data;
  }

  async function verifyOtp(email, code) {
    const res = await fetch("/api/auth/verify-otp", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, code }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || "Couldn't verify the code. Please try again.");
    setUser(data.user || null);
    setAddress((p) => ({ ...p, email: data.user.email }));
    setToast(`Signed in as ${data.user.email}`);
    window.clearTimeout(window.__toastTimer);
    window.__toastTimer = window.setTimeout(() => setToast(null), 2500);
    return data;
  }

  async function logout() {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } catch (err) {}
    setUser(false);
    setMyOrders([]);
    setToast("Logged out successfully");
    window.clearTimeout(window.__toastTimer);
    window.__toastTimer = window.setTimeout(() => setToast(null), 2000);
  }

  async function loadMyOrders() {
    setMyOrdersLoading(true);
    setMyOrdersError(null);
    try {
      const res = await fetch("/api/my/orders");
      if (res.status === 401) {
        setUser(false);
        setView("login");
        return;
      }
      const data = await res.json();
      setMyOrders(Array.isArray(data) ? data : []);
    } catch (err) {
      setMyOrdersError("Couldn't load your orders right now.");
    } finally {
      setMyOrdersLoading(false);
    }
  }

  function handleReorder(items) {
    if (!items || !items.length) return;
    items.forEach((it) => {
      const key = `${it.shopId || "jai-ambe"}::${it.name}`;
      setCart((prev) => ({
        ...prev,
        [key]: {
          shopId: it.shopId || "jai-ambe",
          shopName: it.shopName || "Kota Shop",
          name: it.name,
          unit: it.unit || "250g",
          price: it.price || 150,
          qty: (prev[key]?.qty || 0) + (it.qty || 1),
        },
      }));
    });
    setToast(`Added ${items.length} items to your cart`);
    window.clearTimeout(window.__toastTimer);
    window.__toastTimer = window.setTimeout(() => setToast(null), 2500);
    setView("cart");
  }

  function loadRazorpay() {
    return new Promise((resolve) => {
      if (window.Razorpay) return resolve(true);
      const s = document.createElement("script");
      s.src = "https://checkout.razorpay.com/v1/checkout.js";
      s.onload = () => resolve(true);
      s.onerror = () => resolve(false);
      document.body.appendChild(s);
    });
  }

  function finishOrder(record) {
    setIsFirstOrder(false);
    if (address.isDefault) {
      try { localStorage.setItem("ks_default_address", JSON.stringify({ ...address })); } catch {}
    }
    setOrderId(record.id);
    setLastPayment(record.paymentDetails || null);
    setCart({});
    setView("confirm");
  }

  function buildOrderDraft() {
    return {
      items: cartItems.map((i) => ({ shopId: i.shopId, shopName: i.shopName, name: i.name, unit: i.unit, price: i.price, qty: i.qty })),
      subtotal: cartTotal,
      discount: firstOrderDiscount,
      deliveryFee,
      deliveryMode,
      nationalSpeed: deliveryMode === "national" ? nationalSpeed : null,
      address: { ...address },
    };
  }

  function validateAddressForm() {
    const errs = {};
    if (!address.fullName.trim()) errs.fullName = "Please enter your full name";
    if (!address.mobile.trim() || !/^\d{10}$/.test(address.mobile.replace(/\D/g, ""))) {
      errs.mobile = "Please enter a valid 10-digit mobile number";
    }
    if (!address.pincode.trim() || !/^\d{6}$/.test(address.pincode.replace(/\D/g, ""))) {
      errs.pincode = "Please enter a valid 6-digit pincode";
    }
    if (!address.flat.trim()) errs.flat = "Please enter house/flat/building details";
    if (!address.city.trim()) errs.city = "Please enter city/town";
    if (!address.state.trim()) errs.state = "Please choose a state";
    if (address.email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(address.email.trim())) {
      errs.email = "Please enter a valid email address";
    }
    setFormErrors(errs);
    return Object.keys(errs).length === 0;
  }

  async function placeOrder() {
    if (!validateAddressForm()) {
      setToast("Please fill in all required address fields.");
      window.clearTimeout(window.__toastTimer);
      window.__toastTimer = window.setTimeout(() => setToast(null), 3000);
      return;
    }

    if (payment === "cod" && grandTotal > COD_LIMIT) {
      setToast(`Cash on Delivery is limited to orders up to ₹${COD_LIMIT}.`);
      return;
    }

    if (payment === "upi_manual") {
      if (!manualUpiEnabled) {
        setToast("Manual UPI payment is not configured right now.");
        return;
      }
      if (!user) {
        setPendingAction("checkout");
        setView("login");
        setToast("Please sign in with your email to pay via UPI.");
        return;
      }
      setPaying(true);
      try {
        const res = await fetch("/api/orders", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            items: cartItems.map((i) => ({ shopId: i.shopId, name: i.name, qty: i.qty })),
            nationalSpeed,
            deliveryMode,
            payment: "upi_manual",
            address: { ...address },
          }),
        });
        const data = await res.json().catch(() => ({}));
        if (res.status === 401) {
          setUser(false);
          setPendingAction("checkout");
          setView("login");
          return;
        }
        if (!res.ok) throw new Error(data.error || "Could not create order. Please try again.");
        setIsFirstOrder(false);
        if (address.isDefault) {
          try { localStorage.setItem("ks_default_address", JSON.stringify({ ...address })); } catch {}
        }
        setCart({});
        setActiveUpiOrder(data);
        setOrderId(data.id);
        setView("upi_pay");
        window.scrollTo({ top: 0, behavior: "smooth" });
      } catch (err) {
        setToast(err.message);
        window.clearTimeout(window.__toastTimer);
        window.__toastTimer = window.setTimeout(() => setToast(null), 3500);
      } finally {
        setPaying(false);
      }
      return;
    }

    if (payment !== "online") {
      setPaying(true);
      try {
        const res = await fetch("/api/orders", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            items: cartItems.map((i) => ({ shopId: i.shopId, name: i.name, qty: i.qty })),
            nationalSpeed,
            deliveryMode,
            payment: "cod",
            address: { ...address },
          }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data.error || "Could not place order. Please try again.");
        finishOrder(data);
      } catch (err) {
        setToast(err.message);
        window.clearTimeout(window.__toastTimer);
        window.__toastTimer = window.setTimeout(() => setToast(null), 3500);
      } finally {
        setPaying(false);
      }
      return;
    }

    // Razorpay Online Flow
    setPaying(true);
    setToast("Opening secure payment…");
    try {
      const ok = await loadRazorpay();
      if (!ok) throw new Error("Couldn't load payment gateway. Please check connection.");

      const res = await fetch("/api/payments/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          amount: grandTotal,
          customerEmail: user?.email || address.email || null,
          draft: buildOrderDraft(),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Could not initialize payment.");

      const rzp = new window.Razorpay({
        key: data.keyId,
        amount: data.amount * 100,
        currency: "INR",
        name: "Kota Swaad",
        description: "Fresh Kota Food Parcel",
        image: "/logo.png",
        order_id: data.razorpayOrderId,
        prefill: {
          name: address.fullName || "",
          email: user?.email || address.email || "",
          contact: address.mobile || "",
        },
        theme: { color: "#5E1A20" },
        handler: async (response) => {
          try {
            const vres = await fetch("/api/payments/verify", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(response),
            });
            const vdata = await vres.json().catch(() => ({}));
            if (!vres.ok) throw new Error(vdata.error || "Payment verification failed.");
            finishOrder(vdata);
          } catch (err) {
            setToast(err.message);
          } finally {
            setPaying(false);
          }
        },
        modal: {
          ondismiss: () => {
            setPaying(false);
            setToast("Payment cancelled — order was not placed.");
          },
        },
      });
      rzp.on("payment.failed", () => {
        setPaying(false);
        setToast("Payment was not completed. Please try again.");
      });
      rzp.open();
    } catch (err) {
      setPaying(false);
      setToast(err.message);
    }
  }

  const goToCheckout = () => {
    if (user) {
      setView("checkout");
    } else {
      setPendingAction("checkout");
      setView("login");
    }
  };

  function openMyOrders() {
    if (user) {
      setView("orders");
      loadMyOrders();
    } else {
      setPendingAction("orders");
      setView("login");
    }
  }



  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("ks_default_address"));
      if (saved) setAddress((p) => ({ ...p, ...saved, isDefault: true }));
    } catch {}
  }, []);

  useEffect(() => {
    if (view === "orders" && user) loadMyOrders();
  }, [view]);


  return (
    <div style={{ fontFamily: "'Karla', sans-serif", background: "#FBF7EE", color: "#2B1210", minHeight: "100vh", display: "flex", flexDirection: "column" }}>
      <style>{`
        ${FONT_IMPORT}
        .disp { font-family: 'Fraunces', serif; }
        .scrim { background: repeating-linear-gradient(135deg, rgba(94,26,32,0.03) 0 2px, transparent 2px 14px); }
        button, input, select { font-family: inherit; }
        ::selection { background: #E8B84B; color: #2B1210; }

        @keyframes fadeIn { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes bumpAnim { 0% { transform: scale(1); } 35% { transform: scale(1.15); } 100% { transform: scale(1); } }
        @keyframes toastIn { from { opacity: 0; transform: translate(-50%, 15px); } to { opacity: 1; transform: translate(-50%, 0); } }
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }

        .view-anim { animation: fadeIn 0.3s ease both; }
        .cart-bump { animation: bumpAnim 0.3s ease; }
        .toast-anim { animation: toastIn 0.25s ease both; }
        .spin { animation: spin 1s linear infinite; }

        .hover-lift { transition: transform 0.2s ease, box-shadow 0.2s ease, border-color 0.2s ease; }
        .hover-lift:hover { transform: translateY(-3px); box-shadow: 0 10px 24px rgba(94,26,32,0.1); border-color: #C98A1E; }

        .category-pill { transition: all 0.2s ease; cursor: pointer; }
        .category-pill:hover { border-color: #5E1A20 !important; }

        .brand-logo-img {
          height: 125px;
          max-height: 135px;
          width: auto;
          display: block;
          object-fit: contain;
          filter: drop-shadow(0 4px 12px rgba(94, 26, 32, 0.09));
          transition: transform 0.2s ease;
        }
        .brand-logo-img:hover {
          transform: scale(1.02);
        }

        @media (max-width: 640px) {
          .mobile-stack { flex-direction: column !important; align-items: stretch !important; }
          .brand-logo-img { height: 75px !important; }
        }
      `}</style>

      {/* ---------- Top Announcement Bar ---------- */}
      <div style={{ background: "#5E1A20", color: "#FFF9EC", padding: "8px 16px", fontSize: 12.5, fontWeight: 600, textAlign: "center", letterSpacing: "0.03em" }}>
        <span>🌶️ Authentic Kota Swaad · Pan-India Delivery (2–5 Days) · Food-Grade Vacuum Sealed · Code <strong>FIRST10</strong> for 10% Off</span>
      </div>

      {/* ---------- Sticky Glassmorphism Header ---------- */}
      <header style={{ position: "sticky", top: 0, zIndex: 100, background: "rgba(251, 247, 238, 0.96)", backdropFilter: "blur(12px)", borderBottom: "2px solid #EADBC3", boxShadow: "0 2px 14px rgba(94, 26, 32, 0.04)" }}>
        <div style={{ maxWidth: 1080, margin: "0 auto", padding: "6px 20px", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16 }}>
          <button
            onClick={() => { setView("home"); setActiveShopId(null); }}
            title="Kota Swaad — Authentic Taste of Kota"
            style={{ background: "none", border: "none", cursor: "pointer", padding: "2px 0", display: "flex", alignItems: "center" }}
          >
            <img
              src="/logo.png"
              alt="Kota Swaad — Authentic Taste of Kota"
              className="brand-logo-img"
            />
          </button>

          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <button
              onClick={openMyOrders}
              style={{
                display: "flex", alignItems: "center", gap: 6, background: "none", border: "none",
                cursor: "pointer", color: "#5E1A20", fontSize: 13.5, fontWeight: 700, padding: "8px 10px", borderRadius: 4,
              }}
            >
              <PackageCheck size={18} />
              <span style={{ display: "inline-block" }}>My Orders</span>
            </button>

            {user ? (
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <span style={{ fontSize: 12.5, color: "#7A5A50", fontWeight: 600 }}>
                  {user.name || user.email.split("@")[0]}
                </span>
                <button
                  onClick={logout}
                  title="Sign out"
                  style={{ background: "none", border: "none", cursor: "pointer", color: "#7A5A50", padding: 6 }}
                >
                  <LogOut size={16} />
                </button>
              </div>
            ) : (
              <button
                onClick={() => { setPendingAction(null); setView("login"); }}
                style={{
                  display: "flex", alignItems: "center", gap: 6, background: "none", border: "1.5px solid #5E1A20",
                  color: "#5E1A20", borderRadius: 4, padding: "7px 14px", cursor: "pointer", fontWeight: 700, fontSize: 13,
                }}
              >
                <Mail size={15} /> Login
              </button>
            )}

            <button
              onClick={() => setView("cart")}
              className={`cart-btn ${cartBump ? "cart-bump" : ""}`}
              style={{
                display: "flex", alignItems: "center", gap: 8, background: "#5E1A20", color: "#FFF9EC",
                border: "none", borderRadius: 4, padding: "9px 16px", cursor: "pointer", fontWeight: 700, fontSize: 14,
                boxShadow: "0 4px 12px rgba(94, 26, 32, 0.2)",
              }}
            >
              <ShoppingBag size={17} />
              <span>Cart</span>
              {cartCount > 0 && (
                <span style={{ background: "#E8B84B", color: "#2B1210", borderRadius: 12, padding: "2px 7px", fontSize: 12, fontWeight: 800 }}>
                  {cartCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* ---------- MAIN ROUTED CONTENT ---------- */}
      <main key={view} className="view-anim" style={{ flex: 1 }}>
        {/* ==================== HOME VIEW ==================== */}
        {view === "home" && (
          <>
            <LuminaSlider />
            <TrustSection />
            <FeaturedSnacks onQuickAdd={addToCart} />

            {/* Search, Filter & Shop Directory Header */}
            <section id="shops-section" style={{ maxWidth: 1080, margin: "0 auto", padding: "40px 20px 10px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", flexWrap: "wrap", gap: 14, marginBottom: 20 }}>
                <div>
                  <span style={{ fontSize: 12, fontWeight: 700, color: "#C98A1E", textTransform: "uppercase", letterSpacing: "0.1em" }}>City-Wide Counters</span>
                  <h2 className="disp" style={{ fontSize: 28, fontWeight: 700, color: "#5E1A20", margin: "2px 0 0" }}>19 Legendary Kota Shops</h2>
                </div>
                <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                  <span style={{ fontSize: 13, color: "#7A5A50", fontWeight: 600 }}>Sort by:</span>
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    style={{ ...fieldStyle, width: "auto", padding: "7px 12px", fontSize: 13, fontWeight: 600 }}
                  >
                    <option value="recommended">⭐ Recommended</option>
                    <option value="rating">High Rating First</option>
                    <option value="reviews">Most Reviewed</option>
                  </select>
                </div>
              </div>

              {/* Search bar & Category filters */}
              <div style={{ background: "#FFFDF9", border: "1.5px solid #DFC79B", borderRadius: 8, padding: "16px 18px", boxShadow: "0 2px 14px rgba(94, 26, 32, 0.04)", marginBottom: 26 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10, borderBottom: "1px solid #EADBC3", paddingBottom: 14, marginBottom: 14 }}>
                  <Search size={18} color="#5E1A20" />
                  <input
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search by shop name, snack (e.g. Sev, Kachori, Ghewar), or neighborhood…"
                    style={{ border: "none", outline: "none", background: "transparent", width: "100%", fontSize: 15, color: "#2B1210" }}
                  />
                  {query && (
                    <button onClick={() => setQuery("")} style={{ background: "none", border: "none", cursor: "pointer", color: "#7A5A50", padding: 4 }}>
                      <X size={16} />
                    </button>
                  )}
                </div>

                {/* Filter Pills */}
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
                  <span style={{ fontSize: 12.5, fontWeight: 700, color: "#7A5A50", marginRight: 4, display: "flex", alignItems: "center", gap: 4 }}>
                    <Filter size={13} /> Filter:
                  </span>
                  {[
                    ["all", `All (${ENRICHED_SHOPS.length})`],
                    ["kachori", "🥟 Kachori & Samosa"],
                    ["namkeen", "🥨 Namkeen & Sev"],
                    ["sweets", "🍯 Sweets & Mithai"],
                    ["top-rated", "★ Top Rated 4.5+"],
                  ].map(([id, label]) => {
                    const active = activeCategory === id;
                    return (
                      <button
                        key={id}
                        className="category-pill"
                        onClick={() => setActiveCategory(id)}
                        style={{
                          background: active ? "#5E1A20" : "#FBF7EE",
                          color: active ? "#FFF9EC" : "#2B1210",
                          border: `1.5px solid ${active ? "#5E1A20" : "#DFC79B"}`,
                          borderRadius: 20,
                          padding: "6px 14px",
                          fontSize: 12.5,
                          fontWeight: 700,
                        }}
                      >
                        {label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </section>

            {/* Shop Cards Grid */}
            <section style={{ maxWidth: 1080, margin: "0 auto", padding: "0 20px 60px" }}>
              {filteredShops.length === 0 ? (
                <div style={{ background: "#FFFDF9", border: "1.5px solid #DFC79B", borderRadius: 8, padding: "48px 20px", textAlign: "center" }}>
                  <AlertCircle size={32} color="#7A5A50" style={{ margin: "0 auto 12px" }} />
                  <div className="disp" style={{ fontSize: 20, fontWeight: 700, color: "#5E1A20" }}>No shops found matching "{query}"</div>
                  <p style={{ fontSize: 14, color: "#7A5A50", margin: "6px 0 16px" }}>Try clearing your search or switching categories.</p>
                  <button
                    onClick={() => { setQuery(""); setActiveCategory("all"); }}
                    style={{ background: "#5E1A20", color: "#FFF9EC", border: "none", borderRadius: 4, padding: "9px 18px", fontSize: 13.5, fontWeight: 700, cursor: "pointer" }}
                  >
                    Reset Search
                  </button>
                </div>
              ) : (
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))", gap: 20 }}>
                  {filteredShops.map((s) => (
                    <div
                      key={s.id}
                      className="hover-lift"
                      style={{
                        background: "#FFFDF9",
                        border: "1.5px solid #DFC79B",
                        borderRadius: 8,
                        overflow: "hidden",
                        display: "flex",
                        flexDirection: "column",
                        boxShadow: "0 4px 16px rgba(94, 26, 32, 0.05)",
                      }}
                    >
                      {/* Shop Photo Header */}
                      <div
                        style={{
                          height: 148,
                          position: "relative",
                          backgroundImage: `url(${s.photo})`,
                          backgroundSize: "cover",
                          backgroundPosition: "center",
                        }}
                      >
                        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(to top, rgba(35, 10, 12, 0.85) 0%, rgba(35, 10, 12, 0.25) 60%, transparent 100%)" }} />
                        <span style={{ position: "absolute", top: 12, left: 12, fontSize: 11, fontWeight: 700, background: "#5E1A20", color: "#FFF9EC", padding: "4px 9px", borderRadius: 3, letterSpacing: "0.02em" }}>
                          {s.badge}
                        </span>
                        <div style={{ position: "absolute", bottom: 10, left: 14, right: 14, display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
                          <span style={{ fontSize: 12, fontWeight: 600, color: "#F4E8D0", display: "flex", alignItems: "center", gap: 4 }}>
                            <MapPin size={12} /> {s.neighborhood}
                          </span>
                          <span style={{ display: "inline-flex", alignItems: "center", gap: 3, background: "rgba(0,0,0,0.6)", padding: "3px 8px", borderRadius: 12, color: "#E8B84B", fontSize: 12, fontWeight: 700 }}>
                            <Star size={12} fill="#E8B84B" color="#E8B84B" /> {s.rating} ({s.reviews})
                          </span>
                        </div>
                      </div>

                      {/* Card Content */}
                      <div style={{ padding: "16px 18px", display: "flex", flexDirection: "column", flex: 1 }}>
                        <div className="disp" style={{ fontSize: 18, fontWeight: 700, color: "#2B1210", lineHeight: 1.25, marginBottom: 4 }}>
                          {s.name}
                        </div>
                        <p style={{ fontSize: 13, fontStyle: "italic", color: "#5E1A20", margin: "6px 0 12px", lineHeight: 1.45, flex: 1 }}>
                          "{s.quote}"
                        </p>

                        {/* Top 3 items preview */}
                        <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 14 }}>
                          {(s.products || []).slice(0, 3).map((p) => (
                            <span key={p.name} style={{ fontSize: 11, background: "#FBF7EE", border: "1px solid #EADBC3", color: "#7A5A50", borderRadius: 3, padding: "2px 7px" }}>
                              {p.name}
                            </span>
                          ))}
                          {(s.products?.length || 0) > 3 && (
                            <span style={{ fontSize: 11, color: "#1F5C63", fontWeight: 700, padding: "2px 4px" }}>
                              +{s.products.length - 3} more
                            </span>
                          )}
                        </div>

                        {/* Order button */}
                        <button
                          onClick={() => { setActiveShopId(s.id); setView("shop"); window.scrollTo({ top: 0, behavior: "smooth" }); }}
                          style={{
                            width: "100%", background: "#5E1A20", color: "#FFF9EC", border: "none",
                            borderRadius: 4, padding: "10px 14px", fontSize: 13.5, fontWeight: 700, cursor: "pointer",
                            display: "flex", alignItems: "center", justifyContent: "center", gap: 6,
                            transition: "background 0.2s ease",
                          }}
                          onMouseEnter={(e) => (e.currentTarget.style.background = "#7A2028")}
                          onMouseLeave={(e) => (e.currentTarget.style.background = "#5E1A20")}
                        >
                          <span>Explore Menu & Order</span>
                          <ArrowRight size={15} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>

            <CustomerReviews />
            <FAQSection />
          </>
        )}

        {/* ==================== SHOP DETAIL / MENU VIEW ==================== */}
        {view === "shop" && activeShop && (
          <section style={{ maxWidth: 1080, margin: "0 auto", padding: "28px 20px 80px" }}>
            <button
              onClick={() => setView("home")}
              style={{ display: "flex", alignItems: "center", gap: 6, background: "none", border: "none", cursor: "pointer", color: "#5E1A20", fontWeight: 700, fontSize: 14, marginBottom: 20 }}
            >
              <ArrowLeft size={16} /> All 19 Kota Shops
            </button>

            {/* Shop Hero Banner */}
            <div
              style={{
                position: "relative",
                borderRadius: 8,
                overflow: "hidden",
                minHeight: 220,
                backgroundImage: `url(${activeShop.photo})`,
                backgroundSize: "cover",
                backgroundPosition: "center",
                display: "flex",
                alignItems: "flex-end",
                border: "1.5px solid #DFC79B",
                boxShadow: "0 6px 24px rgba(94, 26, 32, 0.08)",
                marginBottom: 32,
              }}
            >
              <div style={{ position: "absolute", inset: 0, background: "linear-gradient(to top, rgba(30, 8, 10, 0.92) 0%, rgba(30, 8, 10, 0.45) 60%, rgba(30, 8, 10, 0.15) 100%)" }} />
              <div style={{ position: "relative", padding: "24px 26px", width: "100%" }}>
                <span style={{ fontSize: 11.5, fontWeight: 700, background: "#E8B84B", color: "#2B1210", padding: "4px 10px", borderRadius: 3, textTransform: "uppercase", letterSpacing: "0.06em" }}>
                  {activeShop.badge}
                </span>
                <h1 className="disp" style={{ fontSize: "clamp(24px, 4vw, 36px)", color: "#FFF9EC", fontWeight: 700, margin: "8px 0 6px" }}>
                  {activeShop.name}
                </h1>
                <p style={{ fontSize: 13.5, fontStyle: "italic", color: "#F4E8D0", maxWidth: 640, margin: "0 0 12px" }}>
                  "{activeShop.quote}"
                </p>
                <div style={{ display: "flex", alignItems: "center", gap: 14, fontSize: 13, color: "#F4E8D0", flexWrap: "wrap" }}>
                  <span style={{ display: "flex", alignItems: "center", gap: 4, color: "#E8B84B", fontWeight: 700 }}>
                    <Star size={14} fill="#E8B84B" color="#E8B84B" /> {activeShop.rating} ({activeShop.reviews} reviews)
                  </span>
                  <span>·</span>
                  <span style={{ display: "flex", alignItems: "center", gap: 4 }}>
                    <MapPin size={13} /> {activeShop.location}
                  </span>
                  <span>·</span>
                  <span style={{ color: "#4ADE80", fontWeight: 700 }}>● Kitchen Open</span>
                </div>
              </div>
            </div>

            {/* Menu Catalog */}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 18, borderBottom: "2px solid #5E1A20", paddingBottom: 10 }}>
              <div className="disp" style={{ fontSize: 22, color: "#5E1A20", fontWeight: 700 }}>
                Menu & Snack Packs ({activeShop.products?.length || 0})
              </div>
              <span style={{ fontSize: 12.5, color: "#7A5A50", fontWeight: 600 }}>Packed fresh at counter</span>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))", gap: 14 }}>
              {(activeShop.products || []).map((p) => {
                const key = `${activeShop.id}::${p.name}`;
                const inCart = cart[key];
                return (
                  <div
                    key={p.name}
                    style={{
                      background: "#FFFDF9",
                      border: `1.5px solid ${inCart ? "#C98A1E" : "#DFC79B"}`,
                      borderRadius: 6,
                      padding: "16px 18px",
                      display: "flex",
                      flexDirection: "column",
                      justifyContent: "space-between",
                      gap: 12,
                      boxShadow: inCart ? "0 4px 14px rgba(201, 138, 30, 0.15)" : "none",
                      transition: "border-color 0.2s ease",
                    }}
                  >
                    <div>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 8 }}>
                        <span style={{ fontWeight: 700, fontSize: 15.5, color: "#2B1210" }}>{p.name}</span>
                        <span style={{ fontWeight: 800, fontSize: 15.5, color: "#5E1A20", whiteSpace: "nowrap" }}>
                          {currency(p.price)}
                        </span>
                      </div>
                      <div style={{ fontSize: 12.5, color: "#7A5A50", marginTop: 4 }}>
                        Pack: <strong>{p.unit}</strong>
                      </div>
                      {p.desc && (
                        <p style={{ fontSize: 12, color: "#4A2B27", margin: "6px 0 0", lineHeight: 1.4 }}>
                          {p.desc}
                        </p>
                      )}
                    </div>

                    <div style={{ display: "flex", justifyContent: "flex-end", alignItems: "center" }}>
                      {inCart ? (
                        <div style={{ display: "flex", alignItems: "center", gap: 10, background: "#F4E8D0", border: "1px solid #DFC79B", borderRadius: 4, padding: "4px 8px" }}>
                          <button
                            onClick={() => changeQty(key, -1)}
                            style={{ border: "none", background: "none", cursor: "pointer", color: "#5E1A20", padding: 2 }}
                          >
                            <Minus size={15} />
                          </button>
                          <span style={{ fontWeight: 800, fontSize: 14, minWidth: 20, textAlign: "center" }}>{inCart.qty}</span>
                          <button
                            onClick={() => changeQty(key, 1)}
                            style={{ border: "none", background: "none", cursor: "pointer", color: "#5E1A20", padding: 2 }}
                          >
                            <Plus size={15} />
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => addToCart(activeShop, p)}
                          style={{
                            background: "#5E1A20", color: "#FFF9EC", border: "none", borderRadius: 4,
                            padding: "8px 16px", fontSize: 13, fontWeight: 700, cursor: "pointer",
                            display: "inline-flex", alignItems: "center", gap: 4,
                          }}
                        >
                          <Plus size={14} /> Add to Cart
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Floating Cart Pill at bottom when cart has items */}
            {cartCount > 0 && (
              <div style={{ position: "fixed", bottom: 24, left: 20, right: 20, zIndex: 90, display: "flex", justifyContent: "center", pointerEvents: "none" }}>
                <button
                  onClick={() => setView("cart")}
                  style={{
                    pointerEvents: "auto",
                    background: "#5E1A20",
                    color: "#FFF9EC",
                    border: "2px solid #E8B84B",
                    borderRadius: 30,
                    padding: "12px 24px",
                    display: "flex",
                    alignItems: "center",
                    gap: 14,
                    cursor: "pointer",
                    boxShadow: "0 8px 24px rgba(94, 26, 32, 0.4)",
                    fontSize: 14.5,
                    fontWeight: 700,
                  }}
                >
                  <ShoppingBag size={18} />
                  <span>{cartCount} item{cartCount > 1 ? "s" : ""} in cart · {currency(cartTotal)}</span>
                  <span style={{ background: "#E8B84B", color: "#2B1210", borderRadius: 20, padding: "3px 10px", fontSize: 12.5, fontWeight: 800 }}>
                    View Bag →
                  </span>
                </button>
              </div>
            )}
          </section>
        )}

        {/* ==================== CART VIEW ==================== */}
        {view === "cart" && (
          <section style={{ maxWidth: 760, margin: "0 auto", padding: "32px 20px 80px" }}>
            <button
              onClick={() => setView("home")}
              style={{ display: "flex", alignItems: "center", gap: 6, background: "none", border: "none", cursor: "pointer", color: "#5E1A20", fontWeight: 700, fontSize: 14, marginBottom: 20 }}
            >
              <ArrowLeft size={16} /> Continue shopping
            </button>

            <h1 className="disp" style={{ fontSize: 28, color: "#5E1A20", fontWeight: 700, marginBottom: 20 }}>Your Snack Parcel</h1>

            {cartItems.length === 0 ? (
              <div style={{ background: "#FFFDF9", border: "1.5px solid #DFC79B", borderRadius: 8, padding: "48px 20px", textAlign: "center" }}>
                <ShoppingBag size={48} color="#C98A1E" style={{ margin: "0 auto 16px" }} />
                <div className="disp" style={{ fontSize: 22, fontWeight: 700, color: "#5E1A20" }}>Your cart is empty</div>
                <p style={{ fontSize: 14, color: "#7A5A50", maxWidth: 380, margin: "8px auto 20px" }}>
                  Pick from Kota's 19 historic shops — Pyaz Kachori, spicy Ratlami Sev, or Mawa Kachori.
                </p>
                <button
                  onClick={() => setView("home")}
                  style={{ background: "#5E1A20", color: "#FFF9EC", border: "none", borderRadius: 4, padding: "12px 24px", fontSize: 14.5, fontWeight: 700, cursor: "pointer" }}
                >
                  Browse Famous Shops
                </button>
              </div>
            ) : (
              <>
                {isFirstOrder && (
                  <div style={{ background: "#FDF3DD", border: "1.5px solid #C98A1E", borderRadius: 6, padding: "12px 16px", marginBottom: 20, display: "flex", alignItems: "center", gap: 10, color: "#8A5D10", fontSize: 13.5, fontWeight: 700 }}>
                    <Sparkles size={18} color="#C98A1E" />
                    <span>Special Offer: 10% First Order Discount applied automatically at checkout!</span>
                  </div>
                )}

                {/* Items List */}
                <div style={{ background: "#FFFDF9", border: "1.5px solid #DFC79B", borderRadius: 8, padding: "20px 22px", marginBottom: 20 }}>
                  <div style={{ fontSize: 13, fontWeight: 700, color: "#7A5A50", textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 12 }}>
                    Selected Snacks ({cartCount} items)
                  </div>
                  <div style={{ display: "flex", flexDirection: "column" }}>
                    {cartItems.map((item, idx) => {
                      const key = `${item.shopId}::${item.name}`;
                      return (
                        <div
                          key={key}
                          style={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                            padding: "14px 0",
                            borderBottom: idx === cartItems.length - 1 ? "none" : "1px solid #EADBC3",
                            gap: 12,
                            flexWrap: "wrap",
                          }}
                        >
                          <div>
                            <div style={{ fontWeight: 700, fontSize: 15, color: "#2B1210" }}>{item.name}</div>
                            <div style={{ fontSize: 12.5, color: "#7A5A50", marginTop: 2 }}>
                              From <strong>{item.shopName}</strong> · {item.unit}
                            </div>
                          </div>

                          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                            <div style={{ display: "flex", alignItems: "center", gap: 8, background: "#F4E8D0", border: "1px solid #DFC79B", borderRadius: 4, padding: "4px 8px" }}>
                              <button onClick={() => changeQty(key, -1)} style={{ border: "none", background: "none", cursor: "pointer", color: "#5E1A20" }}>
                                <Minus size={14} />
                              </button>
                              <span style={{ fontWeight: 800, fontSize: 14, minWidth: 16, textAlign: "center" }}>{item.qty}</span>
                              <button onClick={() => changeQty(key, 1)} style={{ border: "none", background: "none", cursor: "pointer", color: "#5E1A20" }}>
                                <Plus size={14} />
                              </button>
                            </div>
                            <span style={{ fontWeight: 800, fontSize: 15, color: "#5E1A20", minWidth: 60, textAlign: "right" }}>
                              {currency(item.qty * item.price)}
                            </span>
                            <button onClick={() => changeQty(key, -item.qty)} style={{ background: "none", border: "none", color: "#B0402F", cursor: "pointer", padding: 4 }} title="Remove item">
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Delivery Options */}
                <div style={{ background: "#FFFDF9", border: "1.5px solid #DFC79B", borderRadius: 8, padding: "20px 22px", marginBottom: 20 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 14, fontWeight: 700, color: "#5E1A20", marginBottom: 12 }}>
                    <Truck size={17} />
                    <span>Choose Pan-India Delivery Speed</span>
                  </div>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                    <label
                      style={{
                        border: `2px solid ${nationalSpeed === "standard" ? "#5E1A20" : "#DFC79B"}`,
                        borderRadius: 6, padding: "14px 16px", cursor: "pointer",
                        background: nationalSpeed === "standard" ? "#FBF7EE" : "#FFFDF9",
                        display: "flex", flexDirection: "column", gap: 4,
                      }}
                    >
                      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                          <input type="radio" name="speed" checked={nationalSpeed === "standard"} onChange={() => setNationalSpeed("standard")} />
                          <span style={{ fontSize: 14, fontWeight: 700, color: "#2B1210" }}>Standard Courier</span>
                        </div>
                        <span style={{ fontWeight: 800, color: "#5E1A20", fontSize: 14 }}>₹129</span>
                      </div>
                      <div style={{ fontSize: 12, color: "#7A5A50", marginLeft: 22 }}>4–5 business days</div>
                    </label>

                    <label
                      style={{
                        border: `2px solid ${nationalSpeed === "express" ? "#5E1A20" : "#DFC79B"}`,
                        borderRadius: 6, padding: "14px 16px", cursor: "pointer",
                        background: nationalSpeed === "express" ? "#FBF7EE" : "#FFFDF9",
                        display: "flex", flexDirection: "column", gap: 4,
                      }}
                    >
                      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                          <input type="radio" name="speed" checked={nationalSpeed === "express"} onChange={() => setNationalSpeed("express")} />
                          <span style={{ fontSize: 14, fontWeight: 700, color: "#2B1210" }}>Express Air</span>
                        </div>
                        <span style={{ fontWeight: 800, color: "#1F5C63", fontSize: 14 }}>₹249</span>
                      </div>
                      <div style={{ fontSize: 12, color: "#7A5A50", marginLeft: 22 }}>2 business days (Air cargo)</div>
                    </label>
                  </div>
                  <p style={{ fontSize: 12, color: "#7A5A50", margin: "12px 0 0", lineHeight: 1.45 }}>
                    📦 All snacks are sealed in vacuum bags right before dispatch to maintain perfect crunch and aroma.
                  </p>
                </div>

                {/* Price Breakdown */}
                <div style={{ background: "#FFFDF9", border: "1.5px solid #DFC79B", borderRadius: 8, padding: "20px 22px", marginBottom: 24, fontSize: 14.5 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
                    <span style={{ color: "#7A5A50" }}>Item Subtotal</span>
                    <span style={{ fontWeight: 700 }}>{currency(cartTotal)}</span>
                  </div>
                  {firstOrderDiscount > 0 && (
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8, color: "#2B6B2B", fontWeight: 700 }}>
                      <span>10% First Order Discount</span>
                      <span>−{currency(firstOrderDiscount)}</span>
                    </div>
                  )}
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 12, color: "#7A5A50" }}>
                    <span>Pan-India Delivery ({nationalSpeed === "express" ? "Express" : "Standard"})</span>
                    <span style={{ fontWeight: 700 }}>{currency(deliveryFee)}</span>
                  </div>
                  <div style={{ display: "flex", justifyContent: "space-between", borderTop: "2px solid #5E1A20", paddingTop: 14, fontWeight: 800, fontSize: 18, color: "#5E1A20" }}>
                    <span>Total Amount</span>
                    <span>{currency(grandTotal)}</span>
                  </div>
                </div>

                <button
                  onClick={goToCheckout}
                  style={{
                    width: "100%", background: "#5E1A20", color: "#FFF9EC", border: "none",
                    borderRadius: 6, padding: "15px", fontSize: 16, fontWeight: 800, cursor: "pointer",
                    boxShadow: "0 6px 20px rgba(94, 26, 32, 0.25)",
                  }}
                >
                  Proceed to Checkout · {currency(grandTotal)} →
                </button>
              </>
            )}
          </section>
        )}

        {/* ==================== CHECKOUT VIEW ==================== */}
        {view === "checkout" && (
          <section style={{ maxWidth: 640, margin: "0 auto", padding: "32px 20px 80px" }}>
            <button
              onClick={() => setView("cart")}
              style={{ display: "flex", alignItems: "center", gap: 6, background: "none", border: "none", cursor: "pointer", color: "#5E1A20", fontWeight: 700, fontSize: 14, marginBottom: 20 }}
            >
              <ArrowLeft size={16} /> Back to bag
            </button>

            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 20 }}>
              <span className="disp" style={{ fontSize: 26, color: "#5E1A20", fontWeight: 700 }}>Delivery & Payment</span>
            </div>

            {user && (
              <div style={{ background: "#FDF3DD", border: "1px solid #C98A1E", borderRadius: 6, padding: "10px 14px", marginBottom: 20, fontSize: 13, color: "#8A5D10", display: "flex", alignItems: "center", gap: 8 }}>
                <Mail size={16} /> Signed in as <strong>{user.email}</strong>. Live order updates will be sent here.
              </div>
            )}

            {/* Address Form Card */}
            <div style={{ background: "#FFFDF9", border: "1.5px solid #DFC79B", borderRadius: 8, padding: "24px 22px", marginBottom: 22 }}>
              <div style={{ fontSize: 15, fontWeight: 700, color: "#5E1A20", marginBottom: 14, display: "flex", alignItems: "center", gap: 6 }}>
                <MapPin size={16} /> Destination Address in India
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                <label style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                  <span style={{ fontSize: 13, fontWeight: 700, color: "#2B1210" }}>Full Name *</span>
                  <input
                    value={address.fullName}
                    onChange={(e) => setAddress((p) => ({ ...p, fullName: e.target.value }))}
                    placeholder="Recipient's first and last name"
                    style={{ ...fieldStyle, borderColor: formErrors.fullName ? "#B0402F" : "#DFC79B" }}
                  />
                  {formErrors.fullName && <span style={{ fontSize: 12, color: "#B0402F" }}>{formErrors.fullName}</span>}
                </label>

                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                  <label style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                    <span style={{ fontSize: 13, fontWeight: 700, color: "#2B1210" }}>10-Digit Mobile *</span>
                    <input
                      type="tel"
                      maxLength={10}
                      value={address.mobile}
                      onChange={(e) => setAddress((p) => ({ ...p, mobile: e.target.value.replace(/\D/g, "") }))}
                      placeholder="9876543210"
                      style={{ ...fieldStyle, borderColor: formErrors.mobile ? "#B0402F" : "#DFC79B" }}
                    />
                    {formErrors.mobile && <span style={{ fontSize: 12, color: "#B0402F" }}>{formErrors.mobile}</span>}
                  </label>

                  <label style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                    <span style={{ fontSize: 13, fontWeight: 700, color: "#2B1210" }}>6-Digit Pincode *</span>
                    <input
                      type="text"
                      maxLength={6}
                      value={address.pincode}
                      onChange={(e) => setAddress((p) => ({ ...p, pincode: e.target.value.replace(/\D/g, "") }))}
                      placeholder="110001"
                      style={{ ...fieldStyle, borderColor: formErrors.pincode ? "#B0402F" : "#DFC79B" }}
                    />
                    {formErrors.pincode && <span style={{ fontSize: 12, color: "#B0402F" }}>{formErrors.pincode}</span>}
                  </label>
                </div>

                {!user && (
                  <label style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                    <span style={{ fontSize: 13, fontWeight: 700, color: "#2B1210" }}>Email (for receipt & live tracking)</span>
                    <input
                      type="email"
                      value={address.email}
                      onChange={(e) => setAddress((p) => ({ ...p, email: e.target.value }))}
                      placeholder="yourname@gmail.com"
                      style={{ ...fieldStyle, borderColor: formErrors.email ? "#B0402F" : "#DFC79B" }}
                    />
                    {formErrors.email && <span style={{ fontSize: 12, color: "#B0402F" }}>{formErrors.email}</span>}
                  </label>
                )}

                <label style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                  <span style={{ fontSize: 13, fontWeight: 700, color: "#2B1210" }}>House / Flat / Building / Street *</span>
                  <input
                    value={address.flat}
                    onChange={(e) => setAddress((p) => ({ ...p, flat: e.target.value }))}
                    placeholder="e.g. Flat 402, Royal Residency, 5th Cross Road"
                    style={{ ...fieldStyle, borderColor: formErrors.flat ? "#B0402F" : "#DFC79B" }}
                  />
                  {formErrors.flat && <span style={{ fontSize: 12, color: "#B0402F" }}>{formErrors.flat}</span>}
                </label>

                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                  <label style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                    <span style={{ fontSize: 13, fontWeight: 700, color: "#2B1210" }}>City / Town *</span>
                    <input
                      value={address.city}
                      onChange={(e) => setAddress((p) => ({ ...p, city: e.target.value }))}
                      placeholder="e.g. Mumbai, New Delhi, Bengaluru"
                      style={{ ...fieldStyle, borderColor: formErrors.city ? "#B0402F" : "#DFC79B" }}
                    />
                    {formErrors.city && <span style={{ fontSize: 12, color: "#B0402F" }}>{formErrors.city}</span>}
                  </label>

                  <label style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                    <span style={{ fontSize: 13, fontWeight: 700, color: "#2B1210" }}>State *</span>
                    <select
                      value={address.state}
                      onChange={(e) => setAddress((p) => ({ ...p, state: e.target.value }))}
                      style={{ ...fieldStyle, borderColor: formErrors.state ? "#B0402F" : "#DFC79B" }}
                    >
                      <option value="">Select State</option>
                      {INDIAN_STATES.map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                    {formErrors.state && <span style={{ fontSize: 12, color: "#B0402F" }}>{formErrors.state}</span>}
                  </label>
                </div>

                <label style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                  <span style={{ fontSize: 13, fontWeight: 700, color: "#2B1210" }}>Landmark (Optional)</span>
                  <input
                    value={address.landmark}
                    onChange={(e) => setAddress((p) => ({ ...p, landmark: e.target.value }))}
                    placeholder="e.g. Near Metro Pillar 124"
                    style={fieldStyle}
                  />
                </label>
              </div>
            </div>

            {/* Payment Method Selector */}
            <div style={{ background: "#FFFDF9", border: "1.5px solid #DFC79B", borderRadius: 8, padding: "24px 22px", marginBottom: 24 }}>
              <div style={{ fontSize: 15, fontWeight: 700, color: "#5E1A20", marginBottom: 14 }}>
                Payment Method
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                <label
                  style={{
                    border: `2px solid ${payment === "upi_manual" ? "#5E1A20" : "#DFC79B"}`,
                    borderRadius: 6, padding: "14px 16px", cursor: manualUpiEnabled === false ? "not-allowed" : "pointer",
                    background: payment === "upi_manual" ? "#FBF7EE" : "#FFFDF9",
                    opacity: manualUpiEnabled === false ? 0.6 : 1,
                    display: "flex", flexDirection: "column", gap: 4,
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 6 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <input type="radio" name="payment" checked={payment === "upi_manual"} disabled={manualUpiEnabled === false} onChange={() => setPayment("upi_manual")} />
                      <Smartphone size={16} color="#1F5C63" />
                      <span style={{ fontWeight: 700, fontSize: 14.5 }}>Pay via UPI</span>
                    </div>
                    {manualUpiEnabled ? (
                      <span style={{ fontSize: 11.5, background: "rgba(31,92,99,0.12)", color: "#1F5C63", border: "1px solid rgba(31,92,99,0.3)", padding: "2px 8px", borderRadius: 4, fontWeight: 700 }}>QR &amp; Any UPI App</span>
                    ) : (
                      <span style={{ fontSize: 11.5, background: "rgba(245,158,11,0.15)", color: "#B45309", border: "1px solid rgba(245,158,11,0.3)", padding: "2px 8px", borderRadius: 4, fontWeight: 700 }}>Unavailable</span>
                    )}
                  </div>
                  <div style={{ fontSize: 12.5, color: "#7A5A50", marginLeft: 24 }}>
                    Scan QR or open GPay / PhonePe / Paytm / BHIM, then submit your 12-digit UTR number for quick verification.
                    {!user && <strong style={{ display: "block", color: "#5E1A20", marginTop: 3 }}>Sign in with email required for UPI orders.</strong>}
                  </div>
                </label>

                <label
                  style={{
                    border: `2px solid ${payment === "online" ? "#5E1A20" : "#DFC79B"}`,
                    borderRadius: 6, padding: "14px 16px", cursor: "pointer",
                    background: payment === "online" ? "#FBF7EE" : "#FFFDF9",
                    display: "flex", flexDirection: "column", gap: 4,
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 6 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <input type="radio" name="payment" checked={payment === "online"} onChange={() => setPayment("online")} />
                      <span style={{ fontWeight: 700, fontSize: 14.5 }}>Pay Online via Payment Gateway</span>
                    </div>
                    {onlineEnabled ? (
                      <span style={{ fontSize: 11.5, background: "rgba(16,185,129,0.15)", color: "#1E7E34", border: "1px solid rgba(16,185,129,0.3)", padding: "2px 8px", borderRadius: 4, fontWeight: 700 }}>● Instant UPI & Cards Active</span>
                    ) : (
                      <span style={{ fontSize: 11.5, background: "rgba(245,158,11,0.15)", color: "#B45309", border: "1px solid rgba(245,158,11,0.3)", padding: "2px 8px", borderRadius: 4, fontWeight: 700 }}>Awaiting Gateway Keys</span>
                    )}
                  </div>
                  <div style={{ fontSize: 12.5, color: "#7A5A50", marginLeft: 24 }}>
                    UPI (Google Pay, PhonePe, Paytm, BHIM), Debit/Credit Cards & NetBanking.
                  </div>
                </label>

                <label
                  style={{
                    border: `2px solid ${payment === "cod" ? "#5E1A20" : "#DFC79B"}`,
                    borderRadius: 6, padding: "14px 16px", cursor: grandTotal > COD_LIMIT ? "not-allowed" : "pointer",
                    background: payment === "cod" ? "#FBF7EE" : "#FFFDF9",
                    opacity: grandTotal > COD_LIMIT ? 0.6 : 1,
                    display: "flex", flexDirection: "column", gap: 4,
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <input type="radio" name="payment" checked={payment === "cod"} disabled={grandTotal > COD_LIMIT} onChange={() => setPayment("cod")} />
                      <span style={{ fontWeight: 700, fontSize: 14.5 }}>Cash on Delivery</span>
                    </div>
                    <span style={{ fontSize: 12, color: "#C98A1E", fontWeight: 700 }}>30% Booking Deposit</span>
                  </div>
                  <div style={{ fontSize: 12.5, color: "#7A5A50", marginLeft: 24 }}>
                    {grandTotal > COD_LIMIT
                      ? `Available only for orders up to ₹${COD_LIMIT}. Your order is ${currency(grandTotal)}.`
                      : `Pay ₹${codAdvance} (30%) advance now; pay remaining ₹${codDueOnDelivery} in cash at doorstep.`}
                  </div>
                </label>
              </div>
            </div>

            {/* Final Order Button */}
            <div style={{ background: "#FFFDF9", border: "1.5px solid #DFC79B", borderRadius: 8, padding: "20px 22px", marginBottom: 20 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 14 }}>
                <span style={{ fontSize: 15, fontWeight: 700, color: "#7A5A50" }}>Total Amount to Pay</span>
                <span className="disp" style={{ fontSize: 24, fontWeight: 800, color: "#5E1A20" }}>{currency(grandTotal)}</span>
              </div>
              <button
                onClick={placeOrder}
                disabled={paying}
                style={{
                  width: "100%", background: "#5E1A20", color: "#FFF9EC", border: "none",
                  borderRadius: 6, padding: "16px", fontSize: 16, fontWeight: 800, cursor: paying ? "wait" : "pointer",
                  boxShadow: "0 6px 20px rgba(94, 26, 32, 0.25)",
                }}
              >
                {paying
                  ? "Creating Order…"
                  : payment === "upi_manual"
                  ? `Pay ${currency(grandTotal)} via UPI →`
                  : payment === "online"
                  ? `Pay ${currency(grandTotal)} & Confirm Order`
                  : `Confirm COD Order (${currency(grandTotal)})`}
              </button>
            </div>
          </section>
        )}

        {/* ==================== MANUAL UPI PAYMENT VIEW ==================== */}
        {view === "upi_pay" && activeUpiOrder && (
          <UpiPaymentPage
            order={activeUpiOrder}
            upiConfig={upiConfig}
            onOrderUpdated={(updated) => {
              setActiveUpiOrder(updated);
              setMyOrders((prev) => prev.map((o) => (o.id === updated.id ? updated : o)));
            }}
            onBackToOrders={() => {
              if (user) {
                setView("orders");
                loadMyOrders();
              } else {
                setPendingAction("orders");
                setView("login");
              }
            }}
            onViewInvoice={(id) => setInvoiceOrderId(id)}
          />
        )}

        {/* ==================== ORDER CONFIRMATION VIEW ==================== */}
        {view === "confirm" && (
          <section style={{ maxWidth: 580, margin: "40px auto", padding: "20px 20px 80px", textAlign: "center" }}>
            <div style={{ width: 68, height: 68, borderRadius: "50%", background: "#EAF3EA", border: "3px solid #3F6B3F", margin: "0 auto 20px", display: "flex", alignItems: "center", justifyContent: "center", color: "#3F6B3F" }}>
              <Check size={36} />
            </div>

            <span style={{ fontSize: 12, fontWeight: 700, color: "#3F6B3F", textTransform: "uppercase", letterSpacing: "0.1em" }}>
              Order Placed Successfully!
            </span>
            <h1 className="disp" style={{ fontSize: 32, color: "#5E1A20", fontWeight: 700, margin: "4px 0 12px" }}>
              Khamma Ghani!
            </h1>
            <p style={{ fontSize: 15, color: "#4A2B27", margin: "0 auto 20px", maxWidth: 440, lineHeight: 1.5 }}>
              Your order ID is <strong>{orderId}</strong>. We've notified our Kota kitchen to pack your fresh snacks.
            </p>

            {/* Live Tracking Timeline */}
            <div style={{ background: "#FFFDF9", border: "1.5px solid #DFC79B", borderRadius: 8, padding: "20px 22px", textAlign: "left", marginBottom: 24 }}>
              <div style={{ fontSize: 13.5, fontWeight: 700, color: "#5E1A20", marginBottom: 16 }}>Parcel Progress</div>
              <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                <div style={{ display: "flex", alignItems: "flex-start", gap: 12 }}>
                  <div style={{ width: 22, height: 22, borderRadius: "50%", background: "#5E1A20", color: "#FFF9EC", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11, fontWeight: 700, flexShrink: 0 }}>✓</div>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 14, color: "#2B1210" }}>Order Confirmed</div>
                    <div style={{ fontSize: 12, color: "#7A5A50" }}>Sent to local counters in Kota</div>
                  </div>
                </div>
                <div style={{ display: "flex", alignItems: "flex-start", gap: 12 }}>
                  <div style={{ width: 22, height: 22, borderRadius: "50%", background: "#E8B84B", color: "#2B1210", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11, fontWeight: 700, flexShrink: 0 }}>2</div>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 14, color: "#2B1210" }}>Morning Batch Packing</div>
                    <div style={{ fontSize: 12, color: "#7A5A50" }}>Vacuum sealed in food-grade foil</div>
                  </div>
                </div>
                <div style={{ display: "flex", alignItems: "flex-start", gap: 12 }}>
                  <div style={{ width: 22, height: 22, borderRadius: "50%", background: "#FBF7EE", border: "1px solid #DFC79B", color: "#7A5A50", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11, fontWeight: 700, flexShrink: 0 }}>3</div>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 14, color: "#7A5A50" }}>Courier Handover & Air/Surface Transit</div>
                    <div style={{ fontSize: 12, color: "#7A5A50" }}>Delivered in 2–5 days</div>
                  </div>
                </div>
              </div>
            </div>

            <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
              <button
                onClick={() => { setView("orders"); loadMyOrders(); }}
                style={{ background: "#5E1A20", color: "#FFF9EC", border: "none", borderRadius: 4, padding: "12px 22px", fontSize: 14, fontWeight: 700, cursor: "pointer" }}
              >
                Track in My Orders
              </button>
              <button
                onClick={() => setView("home")}
                style={{ background: "#FFFDF9", border: "1.5px solid #5E1A20", color: "#5E1A20", borderRadius: 4, padding: "12px 22px", fontSize: 14, fontWeight: 700, cursor: "pointer" }}
              >
                Back to Shops
              </button>
            </div>
          </section>
        )}

        {/* ==================== LOGIN VIEW ==================== */}
        {view === "login" && (
          <LoginView
            pendingAction={pendingAction}
            onBack={() => setView("home")}
            onRequestOtp={requestOtp}
            onVerifyOtp={verifyOtp}
            onSignedIn={(asGuest = false) => {
              if (pendingAction === "checkout" || asGuest) setView("checkout");
              else if (pendingAction === "orders") {
                setView("orders");
                loadMyOrders();
              } else {
                setView("home");
              }
              setPendingAction(null);
            }}
          />
        )}

        {/* ==================== MY ORDERS VIEW ==================== */}
        {view === "orders" && (
          <MyOrdersPanel
            user={user}
            orders={myOrders}
            loading={myOrdersLoading}
            error={myOrdersError}
            onRefresh={loadMyOrders}
            onBack={() => setView("home")}
            onShop={() => setView("home")}
            onReorder={handleReorder}
            onPayUpi={(order) => {
              setActiveUpiOrder(order);
              setView("upi_pay");
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            onViewInvoice={(id) => setInvoiceOrderId(id)}
          />
        )}


      </main>

      {/* ---------- RICH BRAND FOOTER ---------- */}
      <footer style={{ background: "#2B1210", color: "#F4E8D0", borderTop: "4px solid #C98A1E", padding: "50px 20px 30px", marginTop: "auto" }}>
        <div style={{ maxWidth: 1080, margin: "0 auto", display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 32, marginBottom: 40 }}>
          <div>
            <div style={{ marginBottom: 16 }}>
              <img src="/logo.png" alt="Kota Swaad" style={{ height: 78, width: "auto", display: "block" }} />
            </div>
            <p style={{ fontSize: 13, lineHeight: 1.6, color: "rgba(244, 232, 208, 0.75)" }}>
              Delivering the legendary culinary heritage of Chambal and Kota across India. Fresh Hing Kachori, clove-rich Ratlami Sev, and pure Desi Ghee sweets straight from Kota's historic counters.
            </p>
          </div>

          <div>
            <div style={{ fontSize: 14, fontWeight: 700, color: "#FFF9EC", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 12 }}>
              Popular Flavors
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 6, fontSize: 13, color: "rgba(244, 232, 208, 0.7)" }}>
              <span>• Authentic Hing & Pyaz Kachori</span>
              <span>• Double-Laung Ratlami Sev</span>
              <span>• Royal Jodhpur Mawa Kachori</span>
              <span>• Falahari Sabudana Mixture</span>
              <span>• Traditional Kadhi Kachori</span>
            </div>
          </div>

          <div>
            <div style={{ fontSize: 14, fontWeight: 700, color: "#FFF9EC", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 12 }}>
              Pan-India Delivery
            </div>
            <div style={{ fontSize: 13, lineHeight: 1.6, color: "rgba(244, 232, 208, 0.7)" }}>
              Delivering to 19,000+ pin codes in 2–5 business days via air and surface express. Vacuum-sealed packaging preserves freshness and crispness.
            </div>
          </div>

          <div>
            <div style={{ fontSize: 14, fontWeight: 700, color: "#FFF9EC", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 12 }}>
              Customer Support
            </div>
            <div style={{ fontSize: 13, lineHeight: 1.6, color: "rgba(244, 232, 208, 0.7)" }}>
              Questions about an order? Sign in to track live status anytime.<br />
              Kota, Rajasthan, 324005.<br />

            </div>
          </div>
        </div>

        <div style={{ maxWidth: 1080, margin: "0 auto", borderTop: "1px solid rgba(244, 232, 208, 0.15)", paddingTop: 20, display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12, fontSize: 12.5, color: "rgba(244, 232, 208, 0.55)" }}>
          <span>© {new Date().getFullYear()} Kota Swaad. All rights reserved. Handcrafted with pride in Kota.</span>
          <span>100% Pure Vegetarian · Food-Grade Packaging</span>
        </div>
      </footer>

      {/* ---------- INVOICE MODAL (PAID ONLY) ---------- */}
      {invoiceOrderId && (
        <InvoiceModal orderId={invoiceOrderId} onClose={() => setInvoiceOrderId(null)} />
      )}

      {/* ---------- TOAST NOTIFICATION ---------- */}
      {toast && (
        <div className="toast-anim" style={{ position: "fixed", bottom: 24, left: "50%", background: "#2B1210", color: "#FFF9EC", padding: "10px 22px", borderRadius: 30, fontSize: 14, fontWeight: 700, zIndex: 999, boxShadow: "0 8px 24px rgba(0,0,0,0.3)", display: "flex", alignItems: "center", gap: 8 }}>
          <Sparkles size={16} color="#E8B84B" />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
}
