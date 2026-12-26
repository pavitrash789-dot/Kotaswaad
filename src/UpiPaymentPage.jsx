import React, { useEffect, useState } from "react";
import QRCode from "qrcode";
import {
  ArrowLeft, Copy, Check, Smartphone, Upload, X, AlertCircle,
  Clock, CheckCircle2, RefreshCw, FileText, ShieldCheck,
} from "lucide-react";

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
      color: { dark: "#2B1210", light: "#FFFFFF" },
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

  return (
    <section style={{ maxWidth: 680, margin: "0 auto", padding: "28px 18px 80px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, marginBottom: 18, flexWrap: "wrap" }}>
        <button
          onClick={onBackToOrders}
          style={{
            display: "inline-flex", alignItems: "center", gap: 6, background: "none",
            border: "none", cursor: "pointer", color: "#5E1A20", fontWeight: 700, fontSize: 14, padding: 0,
          }}
        >
          <ArrowLeft size={16} /> Back to My Orders
        </button>

        <button
          onClick={refreshOrderStatus}
          disabled={refreshing}
          style={{
            display: "inline-flex", alignItems: "center", gap: 6, background: "#FFFDF9",
            border: "1.5px solid #DFC79B", color: "#5E1A20", borderRadius: 4,
            padding: "7px 12px", fontSize: 12.5, fontWeight: 700, cursor: "pointer",
          }}
        >
          <RefreshCw size={13} className={refreshing ? "spin" : ""} /> Refresh Status
        </button>
      </div>

      {/* Status Header Banner */}
      <div
        style={{
          background: "#FFFDF9",
          border: "1.5px solid #DFC79B",
          borderRadius: 10,
          padding: "22px",
          marginBottom: 20,
          boxShadow: "0 4px 18px rgba(94,26,32,0.06)",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 12, flexWrap: "wrap" }}>
          <div>
            <div style={{ fontSize: 11.5, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.08em", color: "#7A5A50" }}>
              Manual UPI Payment
            </div>
            <h1 className="disp" style={{ fontSize: 26, color: "#5E1A20", margin: "4px 0 6px" }}>
              Order {orderId}
            </h1>
            <div style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 12, fontWeight: 800, padding: "4px 10px", borderRadius: 20,
              background: paymentStatus === "PAID" ? "#EAF3EA" : paymentStatus === "PAYMENT_REJECTED" ? "#FBEAE7" : paymentStatus === "VERIFICATION_PENDING" ? "#EFEAFE" : "#FDF3DD",
              color: paymentStatus === "PAID" ? "#2B6B2B" : paymentStatus === "PAYMENT_REJECTED" ? "#8A2A2A" : paymentStatus === "VERIFICATION_PENDING" ? "#5B21B6" : "#8A5D10",
            }}>
              {paymentStatus === "PAID" && <CheckCircle2 size={14} />}
              {paymentStatus === "VERIFICATION_PENDING" && <Clock size={14} />}
              {paymentStatus === "PAYMENT_REJECTED" && <AlertCircle size={14} />}
              {paymentStatus === "PENDING_PAYMENT" && <ShieldCheck size={14} />}
              <span>{paymentStatus}</span>
            </div>
          </div>

          <div style={{ textAlign: "right" }}>
            <div style={{ fontSize: 12, color: "#7A5A50", fontWeight: 600 }}>Amount to Pay</div>
            <div className="disp" style={{ fontSize: 30, fontWeight: 800, color: "#5E1A20", lineHeight: 1.1 }}>
              {currency(amount)}
            </div>
            <div style={{ fontSize: 11.5, color: "#7A5A50", marginTop: 2 }}>Server-verified total (INR)</div>
          </div>
        </div>

        {paymentStatus === "PAYMENT_REJECTED" && (
          <div style={{ marginTop: 16, background: "#FBEAE7", border: "1.5px solid #B0402F", borderRadius: 6, padding: "12px 14px", color: "#8A2A2A", fontSize: 13.5 }}>
            <div style={{ fontWeight: 800, marginBottom: 4, display: "flex", alignItems: "center", gap: 6 }}>
              <AlertCircle size={16} /> Payment Rejected — Please Resubmit
            </div>
            <div>Reason: <strong>{rejectionReason || "Could not verify the submitted UTR."}</strong></div>
            <div style={{ fontSize: 12.5, marginTop: 4 }}>Double-check your 12-digit UTR number from your UPI app and submit again below.</div>
          </div>
        )}

        {paymentStatus === "VERIFICATION_PENDING" && (
          <div style={{ marginTop: 16, background: "#EFEAFE", border: "1.5px solid #8B5CF6", borderRadius: 6, padding: "14px 16px", color: "#4C1D95", fontSize: 13.5 }}>
            <div style={{ fontWeight: 800, marginBottom: 4, display: "flex", alignItems: "center", gap: 6 }}>
              <Clock size={16} /> Payment Submitted — Verification Pending
            </div>
            <div>
              We received UTR <strong style={{ fontFamily: "monospace", fontSize: 14.5 }}>{order.paymentDetails?.utr}</strong>
              {order.paymentDetails?.hasProof ? " along with your screenshot." : "."}
            </div>
            <div style={{ fontSize: 12.5, marginTop: 6, color: "#5B21B6" }}>
              Our team will verify this transfer in our bank/UPI app and mark your order as <strong>PAID</strong>. Orders are never marked paid automatically.
            </div>
          </div>
        )}

        {paymentStatus === "PAID" && (
          <div style={{ marginTop: 16, background: "#EAF3EA", border: "1.5px solid #2B6B2B", borderRadius: 6, padding: "14px 16px", color: "#1E5128", fontSize: 13.5, display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
            <div>
              <div style={{ fontWeight: 800, marginBottom: 3, display: "flex", alignItems: "center", gap: 6 }}>
                <CheckCircle2 size={16} /> Payment Verified &amp; Received!
              </div>
              <div style={{ fontSize: 12.5 }}>
                UTR: <strong style={{ fontFamily: "monospace" }}>{order.paymentDetails?.utr || "Verified"}</strong>
              </div>
            </div>
            {onViewInvoice && (
              <button
                onClick={() => onViewInvoice(orderId)}
                style={{
                  display: "inline-flex", alignItems: "center", gap: 6, background: "#2B6B2B",
                  color: "#FFF", border: "none", borderRadius: 5, padding: "9px 14px", fontSize: 13, fontWeight: 700, cursor: "pointer",
                }}
              >
                <FileText size={14} /> View / Print Invoice
              </button>
            )}
          </div>
        )}
      </div>

      {successMsg && (
        <div style={{ background: "#EAF3EA", border: "1px solid #2B6B2B", color: "#1E5128", borderRadius: 6, padding: "11px 14px", fontSize: 13.5, fontWeight: 600, marginBottom: 16 }}>
          {successMsg}
        </div>
      )}

      {error && (
        <div style={{ background: "#FBEAE7", border: "1px solid #B0402F", color: "#8A2A2A", borderRadius: 6, padding: "11px 14px", fontSize: 13.5, marginBottom: 16 }}>
          {error}
        </div>
      )}

      {/* Payment Instructions + QR Card */}
      {canSubmit && (
        <>
          <div
            style={{
              background: "#FFFDF9",
              border: "1.5px solid #DFC79B",
              borderRadius: 10,
              padding: "22px",
              marginBottom: 20,
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(230px, 1fr))",
              gap: 22,
              alignItems: "center",
            }}
          >
            {/* QR Code */}
            <div style={{ textAlign: "center" }}>
              <div
                style={{
                  display: "inline-flex",
                  padding: 12,
                  background: "#FFF",
                  border: "1.5px solid #EADBC3",
                  borderRadius: 10,
                  boxShadow: "0 4px 12px rgba(94,26,32,0.06)",
                }}
              >
                {qrDataUrl ? (
                  <img src={qrDataUrl} alt={`UPI QR for ${orderId}`} style={{ width: 220, height: 220, maxWidth: "100%", display: "block" }} />
                ) : (
                  <div style={{ width: 220, height: 220, display: "flex", alignItems: "center", justifyContent: "center", color: "#7A5A50", fontSize: 13 }}>
                    {upiUri ? "Generating QR…" : "UPI not configured"}
                  </div>
                )}
              </div>
              <div style={{ fontSize: 12, color: "#7A5A50", marginTop: 8 }}>
                Scan with Google Pay, PhonePe, Paytm, BHIM or any UPI app
              </div>

              {isMobile && upiUri && (
                <a
                  href={upiUri}
                  style={{
                    marginTop: 12,
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 8,
                    width: "100%",
                    boxSizing: "border-box",
                    background: "#1F5C63",
                    color: "#FFFDF9",
                    textDecoration: "none",
                    padding: "12px 16px",
                    borderRadius: 6,
                    fontWeight: 700,
                    fontSize: 14.5,
                  }}
                >
                  <Smartphone size={17} /> Open UPI App to Pay {currency(amount)}
                </a>
              )}
            </div>

            {/* Payee Details with Copy Buttons */}
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              <div style={{ fontSize: 14, fontWeight: 700, color: "#5E1A20" }}>Transfer Exactly {currency(amount)}</div>

              <div style={{ background: "#FBF7EE", border: "1px solid #EADBC3", borderRadius: 6, padding: "10px 12px" }}>
                <div style={{ fontSize: 11, textTransform: "uppercase", letterSpacing: "0.06em", color: "#7A5A50", fontWeight: 700 }}>Payee Name</div>
                <div style={{ fontSize: 15, fontWeight: 700, color: "#2B1210", marginTop: 2 }}>{payeeName}</div>
              </div>

              <div style={{ background: "#FBF7EE", border: "1px solid #EADBC3", borderRadius: 6, padding: "10px 12px", display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontSize: 11, textTransform: "uppercase", letterSpacing: "0.06em", color: "#7A5A50", fontWeight: 700 }}>UPI ID</div>
                  <div style={{ fontSize: 15, fontWeight: 700, color: "#5E1A20", fontFamily: "monospace", marginTop: 2, wordBreak: "break-all" }}>
                    {upiId || "Not set"}
                  </div>
                </div>
                {upiId && (
                  <button
                    type="button"
                    onClick={() => copyValue(upiId, "upi")}
                    style={{
                      display: "inline-flex", alignItems: "center", gap: 4, background: copiedKey === "upi" ? "#2B6B2B" : "#5E1A20",
                      color: "#FFF9EC", border: "none", borderRadius: 4, padding: "7px 11px", fontSize: 12, fontWeight: 700, cursor: "pointer", flexShrink: 0,
                    }}
                  >
                    {copiedKey === "upi" ? <><Check size={13} /> Copied</> : <><Copy size={13} /> Copy</>}
                  </button>
                )}
              </div>

              <div style={{ background: "#FBF7EE", border: "1px solid #EADBC3", borderRadius: 6, padding: "10px 12px", display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
                <div>
                  <div style={{ fontSize: 11, textTransform: "uppercase", letterSpacing: "0.06em", color: "#7A5A50", fontWeight: 700 }}>Amount</div>
                  <div style={{ fontSize: 15, fontWeight: 800, color: "#2B1210", marginTop: 2 }}>{amount.toFixed(2)} INR</div>
                </div>
                <button
                  type="button"
                  onClick={() => copyValue(amount.toFixed(2), "amt")}
                  style={{
                    display: "inline-flex", alignItems: "center", gap: 4, background: copiedKey === "amt" ? "#2B6B2B" : "#FFFDF9",
                    color: copiedKey === "amt" ? "#FFF" : "#5E1A20", border: "1px solid #DFC79B", borderRadius: 4, padding: "7px 11px", fontSize: 12, fontWeight: 700, cursor: "pointer", flexShrink: 0,
                  }}
                >
                  {copiedKey === "amt" ? <><Check size={13} /> Copied</> : <><Copy size={13} /> Copy</>}
                </button>
              </div>

              <div style={{ background: "#FBF7EE", border: "1px solid #EADBC3", borderRadius: 6, padding: "10px 12px", display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
                <div>
                  <div style={{ fontSize: 11, textTransform: "uppercase", letterSpacing: "0.06em", color: "#7A5A50", fontWeight: 700 }}>Note / Order ID</div>
                  <div style={{ fontSize: 14.5, fontWeight: 700, color: "#2B1210", fontFamily: "monospace", marginTop: 2 }}>{orderId}</div>
                </div>
                <button
                  type="button"
                  onClick={() => copyValue(orderId, "oid")}
                  style={{
                    display: "inline-flex", alignItems: "center", gap: 4, background: copiedKey === "oid" ? "#2B6B2B" : "#FFFDF9",
                    color: copiedKey === "oid" ? "#FFF" : "#5E1A20", border: "1px solid #DFC79B", borderRadius: 4, padding: "7px 11px", fontSize: 12, fontWeight: 700, cursor: "pointer", flexShrink: 0,
                  }}
                >
                  {copiedKey === "oid" ? <><Check size={13} /> Copied</> : <><Copy size={13} /> Copy</>}
                </button>
              </div>
            </div>
          </div>

          {/* Step 2: Submit 12-Digit UTR & Optional Screenshot */}
          <form
            onSubmit={handleSubmitProof}
            style={{
              background: "#FFFDF9",
              border: "1.5px solid #DFC79B",
              borderRadius: 10,
              padding: "22px",
              boxShadow: "0 4px 18px rgba(94,26,32,0.05)",
            }}
          >
            <h2 className="disp" style={{ fontSize: 20, color: "#5E1A20", margin: "0 0 6px" }}>
              {paymentStatus === "PAYMENT_REJECTED" ? "Resubmit Payment Details" : "Already Paid? Submit UTR Number"}
            </h2>
            <p style={{ fontSize: 13, color: "#7A5A50", margin: "0 0 18px", lineHeight: 1.5 }}>
              Open your UPI payment receipt and copy the 12-digit <strong>UTR / UPI Ref No.</strong> so our team can verify your payment.
            </p>

            <label style={{ display: "flex", flexDirection: "column", gap: 6, marginBottom: 16 }}>
              <span style={{ fontSize: 13, fontWeight: 700, color: "#2B1210" }}>12-Digit UTR Number *</span>
              <input
                type="text"
                inputMode="numeric"
                required
                maxLength={12}
                value={utr}
                onChange={(e) => setUtr(e.target.value.replace(/\D/g, "").slice(0, 12))}
                placeholder="e.g. 436123456789"
                style={{
                  border: "1.5px solid #DFC79B",
                  borderRadius: 6,
                  padding: "12px 14px",
                  fontSize: 17,
                  fontWeight: 700,
                  letterSpacing: "0.14em",
                  fontFamily: "monospace",
                  background: "#FFF",
                  color: "#2B1210",
                  width: "100%",
                  boxSizing: "border-box",
                  outline: "none",
                }}
              />
              <span style={{ fontSize: 11.5, color: utr.length === 12 ? "#2B6B2B" : "#7A5A50" }}>
                {utr.length}/12 digits entered
              </span>
            </label>

            <div style={{ marginBottom: 18 }}>
              <span style={{ display: "block", fontSize: 13, fontWeight: 700, color: "#2B1210", marginBottom: 6 }}>
                Payment Screenshot <span style={{ fontWeight: 400, color: "#7A5A50" }}>(Optional · JPG/PNG · Max 2 MB)</span>
              </span>

              {!file ? (
                <label
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 8,
                    border: "1.5px dashed #C98A1E",
                    background: "#FBF7EE",
                    borderRadius: 6,
                    padding: "14px",
                    cursor: "pointer",
                    fontSize: 13.5,
                    fontWeight: 600,
                    color: "#5E1A20",
                  }}
                >
                  <Upload size={16} />
                  <span>Choose JPG or PNG Screenshot</span>
                  <input type="file" accept="image/jpeg,image/png" onChange={handleFileChange} style={{ display: "none" }} />
                </label>
              ) : (
                <div style={{ display: "flex", alignItems: "center", gap: 12, background: "#FBF7EE", border: "1px solid #DFC79B", borderRadius: 6, padding: 10 }}>
                  {previewUrl && (
                    <img src={previewUrl} alt="Selected screenshot preview" style={{ width: 64, height: 64, objectFit: "cover", borderRadius: 6, border: "1px solid #DFC79B" }} />
                  )}
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 13, fontWeight: 700, color: "#2B1210", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                      {file.name}
                    </div>
                    <div style={{ fontSize: 11.5, color: "#7A5A50" }}>{(file.size / 1024).toFixed(1)} KB</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setFile(null)}
                    style={{ background: "none", border: "none", color: "#B0402F", cursor: "pointer", padding: 6 }}
                    title="Remove screenshot"
                  >
                    <X size={16} />
                  </button>
                </div>
              )}
            </div>

            <button
              type="submit"
              disabled={submitting || utr.length !== 12}
              style={{
                width: "100%",
                background: "#5E1A20",
                color: "#FFF9EC",
                border: "none",
                borderRadius: 6,
                padding: "14px",
                fontSize: 15.5,
                fontWeight: 800,
                cursor: submitting || utr.length !== 12 ? "not-allowed" : "pointer",
                opacity: submitting || utr.length !== 12 ? 0.65 : 1,
                boxShadow: "0 6px 18px rgba(94,26,32,0.22)",
              }}
            >
              {submitting ? "Submitting Payment Proof…" : "Submit Payment for Verification →"}
            </button>
          </form>
        </>
      )}
    </section>
  );
}
