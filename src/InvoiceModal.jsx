import React, { useEffect, useState } from "react";
import { X, Printer, CheckCircle2, AlertCircle } from "lucide-react";

function currency(n) {
  return `₹${(Math.round(n) || 0).toLocaleString("en-IN")}`;
}

export default function InvoiceModal({ orderId, onClose }) {
  const [invoice, setInvoice] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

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

  function handlePrint() {
    window.print();
  }

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(35, 10, 12, 0.75)",
        zIndex: 1000,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 16,
      }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <style>{`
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
        style={{
          background: "#FFFDF9",
          border: "1.5px solid #DFC79B",
          borderRadius: 10,
          width: "100%",
          maxWidth: 640,
          maxHeight: "92vh",
          overflowY: "auto",
          padding: 26,
          boxShadow: "0 20px 50px rgba(0,0,0,0.4)",
        }}
      >
        <div className="ks-no-print" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
          <strong style={{ color: "#5E1A20", fontSize: 15 }}>Order Invoice</strong>
          <button onClick={onClose} style={{ background: "none", border: "none", cursor: "pointer", color: "#5E1A20", padding: 4 }}>
            <X size={20} />
          </button>
        </div>

        {loading && <div style={{ padding: 36, textAlign: "center", color: "#7A5A50" }}>Loading invoice…</div>}

        {error && (
          <div style={{ background: "#FBEAE7", border: "1px solid #B0402F", borderRadius: 6, padding: "14px 16px", color: "#8A2A2A", display: "flex", gap: 8, alignItems: "center" }}>
            <AlertCircle size={18} />
            <span>{error}</span>
          </div>
        )}

        {invoice && (
          <div id="ks-invoice-print" style={{ color: "#2B1210", fontSize: 13.5 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", borderBottom: "2px solid #5E1A20", paddingBottom: 14, marginBottom: 16, gap: 12, flexWrap: "wrap" }}>
              <div>
                <div className="disp" style={{ fontSize: 24, fontWeight: 700, color: "#5E1A20" }}>
                  {invoice.seller?.name || "Kota Swaad"}
                </div>
                <div style={{ fontSize: 12, color: "#7A5A50" }}>{invoice.seller?.location || "Kota, Rajasthan"}</div>
                {invoice.seller?.upiId && (
                  <div style={{ fontSize: 12, color: "#7A5A50" }}>UPI: {invoice.seller.upiId}</div>
                )}
              </div>
              <div style={{ textAlign: "right" }}>
                <div style={{ fontSize: 16, fontWeight: 800, color: "#5E1A20" }}>{invoice.invoiceNumber}</div>
                <div style={{ fontSize: 12, color: "#7A5A50" }}>Order ID: {invoice.orderId}</div>
                <div style={{ fontSize: 12, color: "#7A5A50" }}>
                  Paid on: {new Date(invoice.paidAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                </div>
                <div style={{ marginTop: 6, display: "inline-flex", alignItems: "center", gap: 4, background: "#EAF3EA", color: "#2B6B2B", padding: "2px 10px", borderRadius: 20, fontSize: 11, fontWeight: 800 }}>
                  <CheckCircle2 size={12} /> PAID
                </div>
              </div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 14, marginBottom: 18 }}>
              <div style={{ background: "#FBF7EE", border: "1px solid #EADBC3", borderRadius: 6, padding: 12 }}>
                <div style={{ fontSize: 11, fontWeight: 700, textTransform: "uppercase", color: "#7A5A50", marginBottom: 4 }}>Billed To</div>
                <div style={{ fontWeight: 700 }}>{invoice.customer?.name}</div>
                <div style={{ fontSize: 12.5, color: "#4A2B27", lineHeight: 1.5 }}>
                  {invoice.customer?.address?.flat}{invoice.customer?.address?.area ? `, ${invoice.customer.address.area}` : ""}<br />
                  {invoice.customer?.address?.city}, {invoice.customer?.address?.state} — {invoice.customer?.address?.pincode}<br />
                  Phone: {invoice.customer?.mobile}<br />
                  {invoice.customer?.email}
                </div>
              </div>

              <div style={{ background: "#FBF7EE", border: "1px solid #EADBC3", borderRadius: 6, padding: 12 }}>
                <div style={{ fontSize: 11, fontWeight: 700, textTransform: "uppercase", color: "#7A5A50", marginBottom: 4 }}>Payment Details</div>
                <div style={{ fontSize: 12.5, lineHeight: 1.6 }}>
                  Method: <strong>{invoice.payment?.methodDetails}</strong><br />
                  Status: <strong style={{ color: "#2B6B2B" }}>PAID</strong><br />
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
                <tr style={{ borderBottom: "2px solid #5E1A20", textAlign: "left", fontSize: 12, color: "#5E1A20" }}>
                  <th style={{ padding: "8px 4px" }}>Item</th>
                  <th style={{ padding: "8px 4px", textAlign: "center" }}>Qty</th>
                  <th style={{ padding: "8px 4px", textAlign: "right" }}>Rate</th>
                  <th style={{ padding: "8px 4px", textAlign: "right" }}>Amount</th>
                </tr>
              </thead>
              <tbody>
                {(invoice.items || []).map((it, idx) => (
                  <tr key={idx} style={{ borderBottom: "1px solid #EADBC3" }}>
                    <td style={{ padding: "8px 4px" }}>
                      <strong>{it.name}</strong>
                      <div style={{ fontSize: 11.5, color: "#7A5A50" }}>{it.shopName} · {it.unit}</div>
                    </td>
                    <td style={{ padding: "8px 4px", textAlign: "center" }}>{it.qty}</td>
                    <td style={{ padding: "8px 4px", textAlign: "right" }}>{currency(it.price)}</td>
                    <td style={{ padding: "8px 4px", textAlign: "right", fontWeight: 700 }}>{currency((it.price || 0) * (it.qty || 1))}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div style={{ maxWidth: 280, marginLeft: "auto", fontSize: 13.5 }}>
              <div style={{ display: "flex", justifyContent: "space-between", padding: "3px 0" }}>
                <span style={{ color: "#7A5A50" }}>Subtotal</span>
                <span>{currency(invoice.subtotal)}</span>
              </div>
              {invoice.discount > 0 && (
                <div style={{ display: "flex", justifyContent: "space-between", padding: "3px 0", color: "#2B6B2B", fontWeight: 700 }}>
                  <span>First Order Discount</span>
                  <span>−{currency(invoice.discount)}</span>
                </div>
              )}
              <div style={{ display: "flex", justifyContent: "space-between", padding: "3px 0" }}>
                <span style={{ color: "#7A5A50" }}>Delivery</span>
                <span>{currency(invoice.deliveryFee)}</span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", borderTop: "2px solid #5E1A20", paddingTop: 8, marginTop: 6, fontSize: 17, fontWeight: 800, color: "#5E1A20" }}>
                <span>Total Paid</span>
                <span>{currency(invoice.total)}</span>
              </div>
            </div>

            <div style={{ marginTop: 22, paddingTop: 12, borderTop: "1px dashed #DFC79B", fontSize: 11.5, color: "#7A5A50", textAlign: "center" }}>
              Thank you for ordering from Kota Swaad! This is a computer-generated invoice issued after payment verification.
            </div>
          </div>
        )}

        {invoice && (
          <div className="ks-no-print" style={{ marginTop: 18, display: "flex", justifyContent: "flex-end", gap: 10 }}>
            <button onClick={onClose} style={{ background: "#F4E8D0", border: "1px solid #DFC79B", color: "#5E1A20", borderRadius: 5, padding: "9px 16px", fontWeight: 700, cursor: "pointer" }}>
              Close
            </button>
            <button onClick={handlePrint} style={{ display: "inline-flex", alignItems: "center", gap: 6, background: "#5E1A20", color: "#FFF9EC", border: "none", borderRadius: 5, padding: "9px 16px", fontWeight: 700, cursor: "pointer" }}>
              <Printer size={15} /> Print / Save PDF
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
