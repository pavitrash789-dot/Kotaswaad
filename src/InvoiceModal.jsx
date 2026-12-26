import React, { useEffect, useState } from "react";
import { X, Printer, CheckCircle2, AlertCircle } from "lucide-react";
import Button from "./components/ui/Button.jsx";
import { WaveLoader } from "./components/ui/WaveDivider.jsx";

function currency(n) {
  return `₹${(Math.round(n) || 0).toLocaleString("en-IN")}`;
}

export default function InvoiceModal({ orderId, onClose }) {
  const [invoice, setInvoice] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    fetch(`/api/orders/${encodeURIComponent(orderId)}/invoice`)
      .then(async (res) => {
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data.error || "Invoice is not available.");
        return data;
      })
      .then((data) => {
        if (active) setInvoice(data);
      })
      .catch((err) => {
        if (active) setError(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [orderId]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Order invoice"
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(59, 18, 22, 0.78)",
        zIndex: 1000,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 16,
      }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <style>{`
        .ks-invoice-head {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          border-bottom: 2.5px solid var(--ks-maroon);
          padding-bottom: 14px;
          margin-bottom: 18px;
          gap: 12px;
          flex-wrap: wrap;
        }
        .ks-invoice-meta {
          text-align: right;
        }
        @media (max-width: 520px) {
          .ks-invoice-head {
            flex-direction: column;
            align-items: flex-start;
          }
          .ks-invoice-meta {
            text-align: left;
          }
        }
        @media print {
          body * { visibility: hidden !important; }
          #ks-invoice-print, #ks-invoice-print * { visibility: visible !important; }
          #ks-invoice-print {
            position: fixed !important;
            left: 0 !important;
            top: 0 !important;
            width: 100% !important;
            box-shadow: none !important;
            border: none !important;
            padding: 24px !important;
            background: #FFF !important;
          }
          .ks-no-print { display: none !important; }
        }
      `}</style>

      <div
        className="ks-card ks-card--white"
        style={{
          border: "3px solid var(--ks-maroon)",
          width: "100%",
          maxWidth: 660,
          maxHeight: "90vh",
          display: "flex",
          flexDirection: "column",
          overflow: "hidden",
          padding: 0,
        }}
      >
        <div className="ks-no-print" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "18px 24px 12px", flexShrink: 0, borderBottom: "1.5px solid var(--ks-cream-dark)" }}>
          <strong className="ks-display" style={{ color: "var(--ks-maroon)", fontSize: "1.2rem" }}>Order invoice</strong>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close invoice"
            style={{ background: "var(--ks-cream)", border: "2px solid var(--ks-maroon)", borderRadius: "50%", width: 38, height: 38, display: "inline-flex", alignItems: "center", justifyContent: "center", cursor: "pointer", color: "var(--ks-maroon)" }}
          >
            <X size={18} strokeWidth={2.6} />
          </button>
        </div>

        <div style={{ flex: 1, overflowY: "auto", padding: "18px 24px 24px" }}>

        {loading && (
          <div style={{ padding: 40, textAlign: "center" }}>
            <WaveLoader label="Loading invoice" />
          </div>
        )}

        {error && (
          <div role="alert" style={{ background: "#FCE8E6", border: "2px solid var(--ks-chilli)", borderRadius: 16, padding: "14px 16px", color: "#7F1D1D", fontWeight: 600, display: "flex", gap: 8, alignItems: "center" }}>
            <AlertCircle size={18} />
            <span>{error}</span>
          </div>
        )}

        {invoice && (
          <div id="ks-invoice-print" style={{ color: "var(--ks-ink-body)", fontSize: "0.95rem" }}>
            <div className="ks-invoice-head">
              <div>
                <div className="ks-display" style={{ fontSize: "1.75rem", color: "var(--ks-maroon)" }}>
                  {invoice.seller?.name === "KotaSwaad" ? "Kota Swaad" : (invoice.seller?.name || "Kota Swaad")}
                </div>
                <div style={{ fontSize: "0.85rem", color: "var(--ks-ink-muted)" }}>{invoice.seller?.location || "Kota, Rajasthan"}</div>
                {invoice.seller?.upiId && (
                  <div style={{ fontSize: "0.85rem", color: "var(--ks-ink-muted)" }}>UPI: {invoice.seller.upiId}</div>
                )}
              </div>
              <div className="ks-invoice-meta">
                <div className="ks-display ks-tabular" style={{ fontSize: "1.15rem", color: "var(--ks-maroon)" }}>{invoice.invoiceNumber}</div>
                <div style={{ fontSize: "0.85rem", color: "var(--ks-ink-muted)" }}>Order: {invoice.orderId}</div>
                <div style={{ fontSize: "0.85rem", color: "var(--ks-ink-muted)" }}>
                  Paid: {new Date(invoice.paidAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                </div>
                <div style={{ marginTop: 6, display: "inline-flex", alignItems: "center", gap: 4, background: "#E4F3E8", color: "#1A5632", border: "1.5px solid #1A5632", padding: "2px 10px", borderRadius: 999, fontSize: "0.76rem", fontWeight: 700, fontFamily: "var(--ks-font-display)" }}>
                  <CheckCircle2 size={12} /> PAID
                </div>
              </div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 14, marginBottom: 18 }}>
              <div style={{ background: "var(--ks-cream)", border: "2px solid var(--ks-maroon)", borderRadius: 16, padding: 14 }}>
                <div className="ks-display" style={{ fontSize: "0.95rem", color: "var(--ks-maroon)", marginBottom: 4 }}>Billed to</div>
                <div style={{ fontWeight: 700 }}>{invoice.customer?.name}</div>
                <div style={{ fontSize: "0.88rem", color: "var(--ks-ink-body)", lineHeight: 1.5 }}>
                  {invoice.customer?.address?.flat}{invoice.customer?.address?.area ? `, ${invoice.customer.address.area}` : ""}<br />
                  {invoice.customer?.address?.city}, {invoice.customer?.address?.state} — {invoice.customer?.address?.pincode}<br />
                  Phone: {invoice.customer?.mobile}<br />
                  {invoice.customer?.email}
                </div>
              </div>

              <div style={{ background: "var(--ks-cream)", border: "2px solid var(--ks-maroon)", borderRadius: 16, padding: 14 }}>
                <div className="ks-display" style={{ fontSize: "0.95rem", color: "var(--ks-maroon)", marginBottom: 4 }}>Payment details</div>
                <div style={{ fontSize: "0.88rem", lineHeight: 1.6 }}>
                  Method: <strong>{invoice.payment?.methodDetails}</strong><br />
                  Status: <strong style={{ color: "#1A5632" }}>PAID</strong><br />
                  {invoice.payment?.utr && (<>UTR: <strong style={{ fontFamily: "monospace" }}>{invoice.payment.utr}</strong><br /></>)}
                  {invoice.payment?.razorpayPaymentId && (<>Ref: <strong style={{ fontFamily: "monospace" }}>{invoice.payment.razorpayPaymentId}</strong><br /></>)}
                  {invoice.payment?.verifiedAt && (
                    <>Verified: {new Date(invoice.payment.verifiedAt).toLocaleString("en-IN", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" })}</>
                  )}
                </div>
              </div>
            </div>

            <table style={{ width: "100%", borderCollapse: "collapse", marginBottom: 16 }}>
              <thead>
                <tr style={{ borderBottom: "2.5px solid var(--ks-maroon)", textAlign: "left", fontSize: "0.85rem", color: "var(--ks-maroon)", fontFamily: "var(--ks-font-display)" }}>
                  <th style={{ padding: "8px 4px" }}>Item</th>
                  <th style={{ padding: "8px 4px", textAlign: "center" }}>Qty</th>
                  <th style={{ padding: "8px 4px", textAlign: "right" }}>Rate</th>
                  <th style={{ padding: "8px 4px", textAlign: "right" }}>Amount</th>
                </tr>
              </thead>
              <tbody>
                {(invoice.items || []).map((it, idx) => (
                  <tr key={idx} style={{ borderBottom: "1.5px solid var(--ks-cream-dark)" }}>
                    <td style={{ padding: "8px 4px" }}>
                      <strong>{it.name}</strong>
                      <div style={{ fontSize: "0.8rem", color: "var(--ks-ink-muted)" }}>{it.shopName} · {it.unit}</div>
                    </td>
                    <td className="ks-tabular" style={{ padding: "8px 4px", textAlign: "center" }}>{it.qty}</td>
                    <td className="ks-tabular" style={{ padding: "8px 4px", textAlign: "right" }}>{currency(it.price)}</td>
                    <td className="ks-tabular" style={{ padding: "8px 4px", textAlign: "right", fontWeight: 700 }}>{currency((it.price || 0) * (it.qty || 1))}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div style={{ maxWidth: 280, marginLeft: "auto", fontSize: "0.95rem" }}>
              <div style={{ display: "flex", justifyContent: "space-between", padding: "3px 0" }}>
                <span style={{ color: "var(--ks-ink-muted)" }}>Subtotal</span>
                <span className="ks-tabular">{currency(invoice.subtotal)}</span>
              </div>
              {invoice.discount > 0 && (
                <div style={{ display: "flex", justifyContent: "space-between", padding: "3px 0", color: "#1A5632", fontWeight: 700 }}>
                  <span>First-order discount</span>
                  <span className="ks-tabular">−{currency(invoice.discount)}</span>
                </div>
              )}
              <div style={{ display: "flex", justifyContent: "space-between", padding: "3px 0" }}>
                <span style={{ color: "var(--ks-ink-muted)" }}>Delivery</span>
                <span className="ks-tabular">{currency(invoice.deliveryFee)}</span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", borderTop: "2.5px solid var(--ks-maroon)", paddingTop: 8, marginTop: 6, fontSize: "1.2rem", fontFamily: "var(--ks-font-display)", color: "var(--ks-maroon)" }}>
                <span>Total paid</span>
                <span className="ks-tabular">{currency(invoice.total)}</span>
              </div>
            </div>

            <div style={{ marginTop: 22, paddingTop: 12, borderTop: "2px dashed var(--ks-border-warm)", fontSize: "0.8rem", color: "var(--ks-ink-muted)", textAlign: "center" }}>
              Computer-generated invoice issued after payment verification · Kota Swaad
            </div>
          </div>
        )}

        </div>

        {invoice && (
          <div className="ks-no-print" style={{ flexShrink: 0, padding: "14px 24px 18px", borderTop: "1.5px solid var(--ks-cream-dark)", background: "var(--ks-white)", display: "flex", justifyContent: "flex-end", gap: 10, flexWrap: "wrap" }}>
            <Button variant="outline" size="sm" onClick={onClose}>Close</Button>
            <Button variant="primary" size="sm" onClick={() => window.print()}>
              <Printer size={15} /> Print / Save PDF
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
