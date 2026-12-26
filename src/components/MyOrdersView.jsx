import React, { useState } from "react";
import { ArrowLeft, RefreshCw, FileText } from "lucide-react";
import Button from "./ui/Button.jsx";
import { WaveLoader } from "./ui/WaveDivider.jsx";
import SnackIcon from "./icons/SnackArt.jsx";

function getStatusBadge(o) {
  const payStatus = o.paymentStatus || (o.payment === "upi_manual" ? "PENDING_PAYMENT" : o.payment === "cod" ? "DUE_ON_DELIVERY" : "PAID");
  const st = o.status || "received";
  if (st === "cancelled") return { label: "Cancelled", bg: "#FCE8E6", color: "#7F1D1D", pct: 0 };
  if (payStatus === "PENDING_PAYMENT") return { label: "Pending Payment", bg: "var(--ks-marigold)", color: "var(--ks-maroon)", pct: 12 };
  if (payStatus === "VERIFICATION_PENDING") return { label: "Verification Pending", bg: "#E7F1F2", color: "var(--ks-teal)", pct: 28 };
  if (payStatus === "PAYMENT_REJECTED") return { label: "Payment Rejected", bg: "#FCE8E6", color: "#7F1D1D", pct: 16 };
  if (st === "delivered") return { label: "Delivered", bg: "#E4F3E8", color: "#1A5632", pct: 100 };
  if (st === "dispatched") return { label: "Dispatched", bg: "#E7F1F2", color: "var(--ks-teal)", pct: 74 };
  if (st === "preparing") return { label: "Preparing", bg: "var(--ks-marigold)", color: "var(--ks-maroon)", pct: 50 };
  if (st === "PAID") return { label: "Paid", bg: "#E4F3E8", color: "#1A5632", pct: 35 };
  return { label: "Order Received", bg: "var(--ks-marigold)", color: "var(--ks-maroon)", pct: 35 };
}

/**
 * S17b — My Orders View: flat Lehariya cards, real payment status,
 * rejection reason + resubmit button, and PAID-only invoice button.
 */
export default function MyOrdersView({
  user,
  orders,
  loading,
  error,
  currency,
  onRefresh,
  onBack,
  onShop,
  onReorder,
  onPayUpi,
  onViewInvoice,
}) {
  const [expandedId, setExpandedId] = useState(null);

  return (
    <section className="ks-container" style={{ maxWidth: 880, paddingTop: "32px", paddingBottom: "96px" }}>
      <button type="button" onClick={onBack} className="ks-btn ks-btn-ghost ks-btn-sm" style={{ marginBottom: 16, paddingLeft: 0 }}>
        <ArrowLeft size={17} strokeWidth={2.6} /> Back to shops
      </button>

      <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", flexWrap: "wrap", gap: 14, marginBottom: 26 }}>
        <div>
          <h1 className="ks-section-title" style={{ color: "var(--ks-maroon)", fontSize: "clamp(2.25rem, 5vw, 3.6rem)" }}>
            My orders
          </h1>
          <p className="ks-body" style={{ color: "var(--ks-ink-muted)", margin: "6px 0 0" }}>
            Signed in as <strong>{user?.email}</strong>
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={onRefresh}>
          <RefreshCw size={15} className={loading ? "spin" : ""} /> Refresh
        </Button>
      </div>

      {error && (
        <div style={{ background: "#FCE8E6", border: "2px solid var(--ks-chilli)", borderRadius: 16, padding: "12px 16px", marginBottom: 18, color: "#7F1D1D", fontWeight: 600 }}>
          {error}
        </div>
      )}

      {loading && orders.length === 0 ? (
        <div style={{ textAlign: "center", padding: "56px 20px" }}>
          <WaveLoader />
          <div style={{ marginTop: 10, color: "var(--ks-ink-muted)", fontWeight: 600 }}>Loading your orders…</div>
        </div>
      ) : orders.length === 0 ? (
        <div className="ks-card ks-card--white" style={{ border: "2.5px solid var(--ks-maroon)", textAlign: "center", padding: "56px 24px" }}>
          <div style={{ display: "flex", justifyContent: "center", marginBottom: 16 }}>
            <SnackIcon name="bhujia" size={110} />
          </div>
          <h2 className="ks-display" style={{ fontSize: "1.9rem", color: "var(--ks-maroon)", margin: "0 0 8px" }}>
            No orders yet
          </h2>
          <p className="ks-body" style={{ color: "var(--ks-ink-muted)", margin: "0 auto 24px" }}>
            Start a bag across any of Kota's 19 snack shops.
          </p>
          <Button variant="primary" size="lg" onClick={onShop}>Explore 19 shops</Button>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          {orders.map((o) => {
            const isExp = expandedId === o.id;
            const meta = getStatusBadge(o);
            const payStatus = o.paymentStatus || (o.payment === "upi_manual" ? "PENDING_PAYMENT" : o.payment === "cod" ? "DUE_ON_DELIVERY" : "PAID");
            const isUpi = o.payment === "upi_manual";
            const isPaid = payStatus === "PAID";
            const isDelivered = o.status === "delivered";
            const isDispatched = o.status === "dispatched" || isDelivered;
            const rejectionReason = o.rejectionReason || o.paymentDetails?.rejectionReason || null;

            return (
              <article
                key={o.id}
                className="ks-card ks-card--white"
                style={{ border: "2.5px solid var(--ks-maroon)", padding: "22px" }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 12 }}>
                  <div>
                    <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                      <span className="ks-display ks-tabular" style={{ fontSize: "1.5rem", color: "var(--ks-maroon)" }}>{o.id}</span>
                      <span style={{ background: meta.bg, color: meta.color, borderRadius: 999, padding: "4px 12px", fontSize: "0.8125rem", fontWeight: 700, border: "1.5px solid var(--ks-maroon)" }}>
                        {meta.label}
                      </span>
                      <span style={{ fontSize: "0.8125rem", fontWeight: 600, color: "var(--ks-ink-muted)" }}>
                        Payment: {payStatus}
                      </span>
                    </div>
                    <div style={{ fontSize: "0.92rem", color: "var(--ks-ink-muted)", marginTop: 4 }}>
                      {new Date(o.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                      {o.paymentDetails?.utr ? ` · UTR ${o.paymentDetails.utr}` : ""}
                    </div>
                  </div>

                  <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                    <span className="ks-display ks-tabular" style={{ fontSize: "1.4rem", color: "var(--ks-maroon)", marginRight: 6 }}>
                      {currency(o.total)}
                    </span>
                    {isUpi && (payStatus === "PENDING_PAYMENT" || payStatus === "PAYMENT_REJECTED") && (
                      <Button variant="primary" size="sm" onClick={() => onPayUpi(o)}>
                        {payStatus === "PAYMENT_REJECTED" ? "Resubmit UTR" : "Pay via UPI"}
                      </Button>
                    )}
                    {isUpi && payStatus === "VERIFICATION_PENDING" && (
                      <Button variant="teal" size="sm" onClick={() => onPayUpi(o)}>
                        Payment Status
                      </Button>
                    )}
                    {isPaid && (
                      <Button variant="outline" size="sm" onClick={() => onViewInvoice(o.id)}>
                        <FileText size={14} /> Invoice
                      </Button>
                    )}
                    <Button variant="ghost" size="sm" onClick={() => setExpandedId(isExp ? null : o.id)}>
                      {isExp ? "Hide" : "Details"}
                    </Button>
                  </div>
                </div>

                {payStatus === "PAYMENT_REJECTED" && rejectionReason && (
                  <div style={{ marginTop: 14, background: "#FCE8E6", border: "2px solid var(--ks-chilli)", borderRadius: 14, padding: "12px 14px", color: "#7F1D1D", fontSize: "0.95rem" }}>
                    <strong>Payment Rejected:</strong> {rejectionReason}
                  </div>
                )}

                {/* Progress bar */}
                <div style={{ marginTop: 18, height: 10, borderRadius: 999, background: "var(--ks-cream-dark)", overflow: "hidden", border: "1.5px solid var(--ks-maroon)" }}>
                  <div style={{ width: `${meta.pct}%`, height: "100%", background: isPaid ? "var(--ks-teal)" : "var(--ks-marigold)", transition: "width 360ms ease" }} />
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.8rem", fontWeight: 600, color: "var(--ks-ink-muted)", marginTop: 6, flexWrap: "wrap", gap: 6 }}>
                  <span>Placed</span>
                  <span>{isPaid ? "Paid" : "Awaiting verification"}</span>
                  <span>{isDispatched ? "Dispatched" : "Packing"}</span>
                  <span>{isDelivered ? "Delivered" : "Delivery"}</span>
                </div>

                {isExp && (
                  <div style={{ marginTop: 18, paddingTop: 16, borderTop: "2px dashed var(--ks-border-warm)", display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 18 }}>
                    <div>
                      <div className="ks-display" style={{ fontSize: "1.05rem", color: "var(--ks-maroon)", marginBottom: 8 }}>Items</div>
                      {(o.items || []).map((it, idx) => (
                        <div key={idx} style={{ display: "flex", justifyContent: "space-between", gap: 8, paddingBlock: 3, fontSize: "0.95rem" }}>
                          <span>{it.name} × {it.qty}</span>
                          <strong className="ks-tabular">{currency((it.price || 0) * (it.qty || 1))}</strong>
                        </div>
                      ))}
                      <Button variant="outline" size="sm" onClick={() => onReorder(o.items)} style={{ marginTop: 12 }}>
                        <RefreshCw size={14} /> Reorder
                      </Button>
                    </div>
                    <div>
                      <div className="ks-display" style={{ fontSize: "1.05rem", color: "var(--ks-maroon)", marginBottom: 8 }}>Ship to</div>
                      <div style={{ fontSize: "0.95rem", color: "var(--ks-ink-body)", lineHeight: 1.5 }}>
                        <strong>{o.address?.fullName}</strong><br />
                        {o.address?.flat}{o.address?.area ? `, ${o.address.area}` : ""}<br />
                        {o.address?.city}, {o.address?.state} — {o.address?.pincode}<br />
                        {o.address?.mobile}
                      </div>
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
