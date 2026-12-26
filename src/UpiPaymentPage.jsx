import React, { useEffect, useState } from "react";
import QRCode from "qrcode";
import {
  ArrowLeft, Copy, Check, Smartphone, Upload, X, AlertCircle,
  Clock, CheckCircle2, RefreshCw, FileText, ShieldCheck,
} from "lucide-react";
import Button from "./components/ui/Button.jsx";
import { WaveLoader } from "./components/ui/WaveDivider.jsx";

function currency(n) {
  return `₹${(Math.round(n) || 0).toLocaleString("en-IN")}`;
}

export default function UpiPaymentPage({
  order,
  upiConfig,
  onOrderUpdated,
  onBackToOrders,
  onViewInvoice,
}) {
  const [qrDataUrl, setQrDataUrl] = useState("");
  const [copiedKey, setCopiedKey] = useState(null);
  const [utr, setUtr] = useState("");
  const [file, setFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const [successMsg, setSuccessMsg] = useState(null);
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== "undefined" ? window.matchMedia("(max-width: 768px)").matches : false
  );

  const upiId = order?.upi?.upiId || order?.paymentDetails?.upiId || upiConfig?.upiId || "";
  const payeeName = order?.upi?.payeeName || order?.paymentDetails?.payeeName || upiConfig?.payeeName || "KotaSwaad";
  const amount = Number(order?.total || 0);
  const orderId = order?.id || "";
  const paymentStatus = order?.paymentStatus || order?.status || "PENDING_PAYMENT";
  const rejectionReason = order?.rejectionReason || order?.paymentDetails?.rejectionReason || null;

  const upiUri =
    order?.upi?.upiUri ||
    (upiId
      ? `upi://pay?pa=${encodeURIComponent(upiId)}&pn=${encodeURIComponent(payeeName)}&am=${encodeURIComponent(amount.toFixed(2))}&cu=INR&tn=${encodeURIComponent(orderId)}`
      : "");

  useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia("(max-width: 768px)");
    const onChange = (e) => setIsMobile(e.matches);
    setIsMobile(mq.matches);
    if (mq.addEventListener) mq.addEventListener("change", onChange);
    else mq.addListener(onChange);
    return () => {
      if (mq.removeEventListener) mq.removeEventListener("change", onChange);
      else mq.removeListener(onChange);
    };
  }, []);

  useEffect(() => {
    let active = true;
    if (!upiUri) {
      setQrDataUrl("");
      return;
    }
    QRCode.toDataURL(upiUri, {
      width: 260,
      margin: 2,
      color: { dark: "#5E1A20", light: "#FFFFFF" },
    })
      .then((url) => {
        if (active) setQrDataUrl(url);
      })
      .catch(() => {
        if (active) setQrDataUrl("");
      });
    return () => {
      active = false;
    };
  }, [upiUri]);

  useEffect(() => {
    if (!file) {
      setPreviewUrl("");
      return;
    }
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  async function copyValue(value, key) {
    try {
      await navigator.clipboard.writeText(String(value));
      setCopiedKey(key);
      setTimeout(() => setCopiedKey((prev) => (prev === key ? null : prev)), 1800);
    } catch {
      setError("Could not copy automatically. Please copy manually.");
    }
  }

  function handleFileChange(e) {
    setError(null);
    const selected = e.target.files && e.target.files[0];
    if (!selected) {
      setFile(null);
      return;
    }
    if (!["image/jpeg", "image/png"].includes(selected.type)) {
      setError("Only JPG and PNG screenshots are allowed.");
      e.target.value = "";
      return;
    }
    if (selected.size > 2 * 1024 * 1024) {
      setError("Screenshot must be 2 MB or smaller.");
      e.target.value = "";
      return;
    }
    setFile(selected);
  }

  async function refreshOrderStatus() {
    if (!orderId || refreshing) return;
    setRefreshing(true);
    setError(null);
    try {
      const res = await fetch(`/api/orders/${encodeURIComponent(orderId)}`);
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Could not refresh order status.");
      onOrderUpdated(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setRefreshing(false);
    }
  }

  async function handleSubmitProof(e) {
    e.preventDefault();
    if (submitting) return;
    setError(null);
    setSuccessMsg(null);

    const cleanedUtr = utr.replace(/\s+/g, "");
    if (!/^\d{12}$/.test(cleanedUtr)) {
      setError("Please enter a valid 12-digit numeric UTR number from your UPI app.");
      return;
    }

    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append("utr", cleanedUtr);
      if (file) formData.append("screenshot", file);

      const res = await fetch(`/api/orders/${encodeURIComponent(orderId)}/upi-proof`, {
        method: "POST",
        body: formData,
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Could not submit UTR. Please try again.");

      onOrderUpdated(data);
      setUtr("");
      setFile(null);
      setSuccessMsg("UTR submitted! Your payment is now waiting for admin verification.");
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  if (!order) return null;

  const canSubmit = paymentStatus === "PENDING_PAYMENT" || paymentStatus === "PAYMENT_REJECTED";
  const statusPalette =
    paymentStatus === "PAID"
      ? { bg: "#E4F3E8", fg: "#1A5632", label: "Paid", Icon: CheckCircle2 }
      : paymentStatus === "PAYMENT_REJECTED"
      ? { bg: "#FCE8E6", fg: "#7F1D1D", label: "Payment rejected", Icon: AlertCircle }
      : paymentStatus === "VERIFICATION_PENDING"
      ? { bg: "#E7F1F2", fg: "#1F5C63", label: "Verification pending", Icon: Clock }
      : { bg: "#FFB31A", fg: "#5E1A20", label: "Pending payment", Icon: ShieldCheck };
  const StatusIcon = statusPalette.Icon;

  return (
    <section className="ks-container" style={{ maxWidth: 740, paddingTop: "28px", paddingBottom: "92px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, marginBottom: 18, flexWrap: "wrap" }}>
        <Button variant="ghost" size="sm" onClick={onBackToOrders} style={{ paddingLeft: 0 }}>
          <ArrowLeft size={16} strokeWidth={2.6} /> Back to My Orders
        </Button>

        <Button variant="outline" size="sm" onClick={refreshOrderStatus} disabled={refreshing}>
          <RefreshCw size={14} className={refreshing ? "spin" : ""} /> Refresh Status
        </Button>
      </div>

      {/* Status Header Banner */}
      <div
        className="ks-card ks-card--marigold"
        style={{
          border: "3px solid var(--ks-maroon)",
          padding: "24px",
          marginBottom: 20,
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 14, flexWrap: "wrap" }}>
          <div>
            <h1 className="ks-display" style={{ fontSize: "clamp(1.85rem, 4.5vw, 2.5rem)", color: "var(--ks-maroon)", margin: "0 0 8px" }}>
              Order {orderId}
            </h1>
            <span
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
                fontSize: "0.82rem",
                fontWeight: 700,
                fontFamily: "var(--ks-font-display)",
                padding: "5px 12px",
                borderRadius: 999,
                border: "2px solid var(--ks-maroon)",
                background: statusPalette.bg,
                color: statusPalette.fg,
              }}
            >
              <StatusIcon size={14} strokeWidth={2.6} />
              <span>{statusPalette.label}</span>
            </span>
          </div>

          <div style={{ textAlign: "right" }}>
            <div style={{ fontSize: "0.88rem", color: "#4A151A", fontWeight: 600 }}>Amount to pay</div>
            <div className="ks-display ks-tabular" style={{ fontSize: "clamp(2rem, 5vw, 2.75rem)", color: "var(--ks-maroon)", lineHeight: 1 }}>
              {currency(amount)}
            </div>
            <div style={{ fontSize: "0.82rem", color: "#4A151A", fontWeight: 600, marginTop: 4 }}>Server-verified total</div>
          </div>
        </div>

        {paymentStatus === "PAYMENT_REJECTED" && (
          <div style={{ marginTop: 18, background: "#FCE8E6", border: "2.5px solid var(--ks-chilli)", borderRadius: 18, padding: "14px 16px", color: "#7F1D1D", fontSize: "0.95rem" }}>
            <div style={{ fontWeight: 700, fontFamily: "var(--ks-font-display)", marginBottom: 4, display: "flex", alignItems: "center", gap: 6 }}>
              <AlertCircle size={16} /> Payment rejected — please resubmit
            </div>
            <div>Reason: <strong>{rejectionReason || "Could not verify the submitted UTR."}</strong></div>
          </div>
        )}

        {paymentStatus === "VERIFICATION_PENDING" && (
          <div style={{ marginTop: 18, background: "var(--ks-teal)", border: "2.5px solid var(--ks-maroon)", borderRadius: 18, padding: "16px 18px", color: "var(--ks-cream)", fontSize: "0.98rem" }}>
            <div style={{ fontWeight: 700, fontFamily: "var(--ks-font-display)", marginBottom: 4, display: "flex", alignItems: "center", gap: 6 }}>
              <Clock size={16} /> Waiting for admin verification
            </div>
            <div>
              Submitted UTR <strong className="ks-tabular" style={{ fontFamily: "monospace" }}>{order.paymentDetails?.utr}</strong>
              {order.paymentDetails?.hasProof ? " with screenshot attached." : "."}
            </div>
            <div style={{ fontSize: "0.88rem", marginTop: 6, color: "var(--ks-on-teal-muted)" }}>
              We verify every transfer manually and mark your order <strong>PAID</strong> before packing.
            </div>
          </div>
        )}

        {paymentStatus === "PAID" && (
          <div style={{ marginTop: 18, background: "#E4F3E8", border: "2.5px solid #1A5632", borderRadius: 18, padding: "16px 18px", color: "#1A5632", fontSize: "0.98rem", display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
            <div>
              <div style={{ fontWeight: 700, fontFamily: "var(--ks-font-display)", display: "flex", alignItems: "center", gap: 6 }}>
                <CheckCircle2 size={17} /> Payment verified &amp; marked PAID
              </div>
              <div style={{ fontSize: "0.9rem", marginTop: 2 }}>
                UTR: <strong style={{ fontFamily: "monospace" }}>{order.paymentDetails?.utr || "Verified"}</strong>
              </div>
            </div>
            {onViewInvoice && (
              <Button variant="secondary" size="sm" onClick={() => onViewInvoice(orderId)}>
                <FileText size={14} /> View / Print Invoice
              </Button>
            )}
          </div>
        )}
      </div>

      {successMsg && (
        <div role="status" style={{ background: "#E4F3E8", border: "2px solid #1A5632", color: "#1A5632", borderRadius: 16, padding: "12px 16px", fontSize: "0.95rem", fontWeight: 600, marginBottom: 16 }}>
          {successMsg}
        </div>
      )}

      {error && (
        <div role="alert" style={{ background: "#FCE8E6", border: "2px solid var(--ks-chilli)", color: "#7F1D1D", borderRadius: 16, padding: "12px 16px", fontSize: "0.95rem", fontWeight: 600, marginBottom: 16 }}>
          {error}
        </div>
      )}

      {canSubmit && (
        <>
          <div
            className="ks-card ks-card--white"
            style={{
              border: "2.5px solid var(--ks-maroon)",
              padding: "24px",
              marginBottom: 20,
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(230px, 1fr))",
              gap: 24,
              alignItems: "center",
            }}
          >
            {/* QR Code */}
            <div style={{ textAlign: "center" }}>
              <div
                style={{
                  display: "inline-flex",
                  padding: 12,
                  background: "var(--ks-white)",
                  border: "2.5px solid var(--ks-maroon)",
                  borderRadius: 20,
                }}
              >
                {qrDataUrl ? (
                  <img src={qrDataUrl} alt={`UPI QR code for ${orderId}`} width="220" height="220" style={{ width: 220, height: 220, maxWidth: "100%", display: "block" }} />
                ) : (
                  <div style={{ width: 220, height: 220, display: "flex", alignItems: "center", justifyContent: "center", color: "var(--ks-ink-muted)", fontSize: "0.9rem" }}>
                    {upiUri ? <WaveLoader label="Generating QR code" /> : "UPI not configured"}
                  </div>
                )}
              </div>
              <p style={{ fontSize: "0.88rem", color: "var(--ks-ink-muted)", margin: "10px 0 0" }}>
                Scan with GPay, PhonePe, Paytm or BHIM
              </p>

              {isMobile && upiUri && (
                <a
                  href={upiUri}
                  className="ks-btn ks-btn-teal"
                  style={{ marginTop: 14, width: "100%", boxSizing: "border-box" }}
                >
                  <Smartphone size={18} strokeWidth={2.5} /> Open UPI App ({currency(amount)})
                </a>
              )}
            </div>

            {/* Payee Details */}
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              <h2 className="ks-display" style={{ fontSize: "1.35rem", color: "var(--ks-maroon)", margin: 0 }}>
                Transfer {currency(amount)}
              </h2>

              <div style={{ background: "var(--ks-cream)", border: "2px solid var(--ks-maroon)", borderRadius: 16, padding: "10px 14px" }}>
                <div style={{ fontSize: "0.78rem", color: "var(--ks-ink-muted)", fontWeight: 700 }}>Payee name</div>
                <div className="ks-display" style={{ fontSize: "1.15rem", color: "var(--ks-maroon)" }}>{payeeName}</div>
              </div>

              <div style={{ background: "var(--ks-cream)", border: "2px solid var(--ks-maroon)", borderRadius: 16, padding: "10px 14px", display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontSize: "0.78rem", color: "var(--ks-ink-muted)", fontWeight: 700 }}>UPI ID</div>
                  <div style={{ fontSize: "1rem", fontWeight: 700, color: "var(--ks-maroon)", fontFamily: "monospace", wordBreak: "break-all" }}>
                    {upiId || "Not set"}
                  </div>
                </div>
                {upiId && (
                  <Button variant={copiedKey === "upi" ? "teal" : "secondary"} size="sm" onClick={() => copyValue(upiId, "upi")}>
                    {copiedKey === "upi" ? <><Check size={14} /> Copied</> : <><Copy size={14} /> Copy</>}
                  </Button>
                )}
              </div>

              <div style={{ background: "var(--ks-cream)", border: "2px solid var(--ks-maroon)", borderRadius: 16, padding: "10px 14px", display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
                <div>
                  <div style={{ fontSize: "0.78rem", color: "var(--ks-ink-muted)", fontWeight: 700 }}>Amount</div>
                  <div className="ks-display ks-tabular" style={{ fontSize: "1.1rem", color: "var(--ks-maroon)" }}>{amount.toFixed(2)} INR</div>
                </div>
                <Button variant={copiedKey === "amt" ? "teal" : "outline"} size="sm" onClick={() => copyValue(amount.toFixed(2), "amt")}>
                  {copiedKey === "amt" ? <><Check size={14} /> Copied</> : <><Copy size={14} /> Copy</>}
                </Button>
              </div>

              <div style={{ background: "var(--ks-cream)", border: "2px solid var(--ks-maroon)", borderRadius: 16, padding: "10px 14px", display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
                <div>
                  <div style={{ fontSize: "0.78rem", color: "var(--ks-ink-muted)", fontWeight: 700 }}>Note / Order ID</div>
                  <div className="ks-tabular" style={{ fontSize: "1rem", fontWeight: 700, color: "var(--ks-maroon)", fontFamily: "monospace" }}>{orderId}</div>
                </div>
                <Button variant={copiedKey === "oid" ? "teal" : "outline"} size="sm" onClick={() => copyValue(orderId, "oid")}>
                  {copiedKey === "oid" ? <><Check size={14} /> Copied</> : <><Copy size={14} /> Copy</>}
                </Button>
              </div>
            </div>
          </div>

          {/* Step 2: UTR + Optional Screenshot */}
          <form
            onSubmit={handleSubmitProof}
            className="ks-card ks-card--white"
            style={{ border: "2.5px solid var(--ks-maroon)", padding: "24px" }}
          >
            <h2 className="ks-display" style={{ fontSize: "1.5rem", color: "var(--ks-maroon)", margin: "0 0 6px" }}>
              {paymentStatus === "PAYMENT_REJECTED" ? "Resubmit payment details" : "Submit 12-digit UTR number"}
            </h2>
            <p className="ks-body" style={{ color: "var(--ks-ink-muted)", margin: "0 0 18px" }}>
              Copy the 12-digit UTR / UPI Ref No. from your payment app receipt so our team can confirm it.
            </p>

            <label style={{ display: "flex", flexDirection: "column", gap: 6, marginBottom: 18 }}>
              <span style={{ fontSize: "0.95rem", fontWeight: 700, color: "var(--ks-maroon)" }}>12-digit UTR number *</span>
              <input
                type="text"
                inputMode="numeric"
                required
                maxLength={12}
                value={utr}
                onChange={(e) => setUtr(e.target.value.replace(/\D/g, "").slice(0, 12))}
                placeholder="436123456789"
                style={{
                  border: "2.5px solid var(--ks-maroon)",
                  borderRadius: "16px",
                  padding: "13px 16px",
                  fontSize: "1.2rem",
                  fontWeight: 700,
                  letterSpacing: "0.14em",
                  fontFamily: "monospace",
                  background: "var(--ks-cream)",
                  color: "var(--ks-maroon)",
                  width: "100%",
                  boxSizing: "border-box",
                }}
              />
              <span style={{ fontSize: "0.85rem", fontWeight: 600, color: utr.length === 12 ? "#1A5632" : "var(--ks-ink-muted)" }}>
                {utr.length}/12 digits entered
              </span>
            </label>

            <div style={{ marginBottom: 20 }}>
              <span style={{ display: "block", fontSize: "0.95rem", fontWeight: 700, color: "var(--ks-maroon)", marginBottom: 8 }}>
                Payment screenshot <span style={{ fontWeight: 500, color: "var(--ks-ink-muted)" }}>(optional · JPG/PNG · max 2 MB)</span>
              </span>

              {!file ? (
                <label
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 8,
                    border: "2px dashed var(--ks-maroon)",
                    background: "var(--ks-cream)",
                    borderRadius: "16px",
                    padding: "14px",
                    cursor: "pointer",
                    fontSize: "0.98rem",
                    fontWeight: 700,
                    color: "var(--ks-maroon)",
                  }}
                >
                  <Upload size={17} strokeWidth={2.5} />
                  <span>Choose JPG or PNG screenshot</span>
                  <input type="file" accept="image/jpeg,image/png" onChange={handleFileChange} style={{ display: "none" }} />
                </label>
              ) : (
                <div style={{ display: "flex", alignItems: "center", gap: 12, background: "var(--ks-cream)", border: "2px solid var(--ks-maroon)", borderRadius: "16px", padding: 10 }}>
                  {previewUrl && (
                    <img src={previewUrl} alt="Selected screenshot preview" style={{ width: 64, height: 64, objectFit: "cover", borderRadius: 12, border: "2px solid var(--ks-maroon)" }} />
                  )}
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: "0.95rem", fontWeight: 700, color: "var(--ks-maroon)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                      {file.name}
                    </div>
                    <div style={{ fontSize: "0.82rem", color: "var(--ks-ink-muted)" }}>{(file.size / 1024).toFixed(1)} KB</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setFile(null)}
                    aria-label="Remove screenshot"
                    style={{ background: "none", border: "none", color: "var(--ks-maroon)", cursor: "pointer", padding: 6 }}
                  >
                    <X size={18} strokeWidth={2.6} />
                  </button>
                </div>
              )}
            </div>

            <Button type="submit" variant="primary" size="lg" disabled={submitting || utr.length !== 12} style={{ width: "100%", paddingInline: 20, fontSize: "1.08rem" }}>
              {submitting ? "Submitting…" : "Submit for verification"}
            </Button>
          </form>
        </>
      )}
    </section>
  );
}
