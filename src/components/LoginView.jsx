import React, { useRef, useState } from "react";
import { ArrowLeft, Mail } from "lucide-react";
import Button from "./ui/Button.jsx";

const inputStyle = {
  border: "2.5px solid var(--ks-maroon)",
  borderRadius: "16px",
  padding: "13px 16px",
  fontSize: "1.05rem",
  background: "var(--ks-white)",
  color: "var(--ks-maroon)",
  width: "100%",
  boxSizing: "border-box",
  fontFamily: "var(--ks-font-body)",
  fontWeight: 600,
};

/**
 * S17a — Email OTP Login View (flat Lehariya styling, exact existing handlers).
 */
export default function LoginView({ pendingAction, onBack, onRequestOtp, onVerifyOtp, onSignedIn }) {
  const [step, setStep] = useState("email");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const [notice, setNotice] = useState(null);
  const codeRef = useRef(null);

  const heading =
    pendingAction === "checkout"
      ? "Sign in to order"
      : pendingAction === "orders"
      ? "See your orders"
      : "Sign in";

  async function handleSubmitEmail(e) {
    e.preventDefault();
    if (busy) return;
    setError(null);
    setBusy(true);
    try {
      await onRequestOtp(email.trim());
      setStep("code");
      setNotice(`We sent a 6-digit code to ${email.trim()}.`);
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
      setNotice(`A fresh 6-digit code was sent to ${email.trim()}.`);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="ks-container" style={{ maxWidth: 480, paddingTop: "36px", paddingBottom: "96px" }}>
      <button type="button" onClick={onBack} className="ks-btn ks-btn-ghost ks-btn-sm" style={{ marginBottom: 16, paddingLeft: 0 }}>
        <ArrowLeft size={17} strokeWidth={2.6} /> Back to shops
      </button>

      <div className="ks-card ks-card--white" style={{ border: "2.5px solid var(--ks-maroon)", padding: "32px 26px" }}>
        <div
          style={{
            width: 56, height: 56, borderRadius: "50%", background: "var(--ks-marigold)",
            border: "2.5px solid var(--ks-maroon)", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 18,
          }}
        >
          <Mail size={24} color="#5E1A20" strokeWidth={2.4} />
        </div>

        <h1 className="ks-display" style={{ fontSize: "2.25rem", color: "var(--ks-maroon)", margin: "0 0 8px" }}>
          {heading}
        </h1>
        <p className="ks-body" style={{ color: "var(--ks-ink-muted)", margin: "0 0 22px" }}>
          {step === "email"
            ? "We'll email you a 6-digit code. No password required."
            : notice || `Enter the 6-digit code sent to ${email}.`}
        </p>

        {error && (
          <div style={{ background: "#FCE8E6", border: "2px solid var(--ks-chilli)", borderRadius: 14, padding: "10px 14px", marginBottom: 16, fontSize: "0.95rem", color: "#7F1D1D", fontWeight: 600 }}>
            {error}
          </div>
        )}

        {step === "email" ? (
          <form onSubmit={handleSubmitEmail} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <label style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              <span style={{ fontWeight: 700, fontSize: "0.95rem", color: "var(--ks-maroon)" }}>Email address</span>
              <input type="email" required autoFocus value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@example.com" style={inputStyle} />
            </label>
            <Button type="submit" variant="primary" size="lg" disabled={busy || !email.trim()} style={{ width: "100%" }}>
              {busy ? "Sending code…" : "Send 6-digit code"}
            </Button>
          </form>
        ) : (
          <form onSubmit={handleSubmitCode} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <label style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              <span style={{ fontWeight: 700, fontSize: "0.95rem", color: "var(--ks-maroon)" }}>6-digit code</span>
              <input
                ref={codeRef}
                type="text"
                inputMode="numeric"
                required
                maxLength={6}
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
                placeholder="000000"
                style={{ ...inputStyle, textAlign: "center", fontSize: "1.6rem", letterSpacing: "0.28em", fontFamily: "var(--ks-font-display)" }}
              />
            </label>
            <Button type="submit" variant="primary" size="lg" disabled={busy || code.trim().length !== 6} style={{ width: "100%" }}>
              {busy ? "Checking…" : "Verify & continue"}
            </Button>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: "0.95rem" }}>
              <button type="button" onClick={() => { setStep("email"); setCode(""); setError(null); }} style={{ background: "none", border: "none", color: "var(--ks-ink-muted)", cursor: "pointer", textDecoration: "underline" }}>
                Change email
              </button>
              <button type="button" onClick={handleResend} style={{ background: "none", border: "none", color: "var(--ks-teal)", cursor: "pointer", fontWeight: 700 }}>
                Resend code
              </button>
            </div>
          </form>
        )}

        {pendingAction === "checkout" && (
          <div style={{ marginTop: 22, paddingTop: 18, borderTop: "2px dashed var(--ks-border-warm)", textAlign: "center" }}>
            <Button variant="outline" onClick={() => onSignedIn(true)} style={{ width: "100%" }}>
              Continue as guest (COD only)
            </Button>
          </div>
        )}
      </div>
    </section>
  );
}
