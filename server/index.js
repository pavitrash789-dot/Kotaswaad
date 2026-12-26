import express from "express";
import crypto from "crypto";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import nodemailer from "nodemailer";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Optional .env support (no dotenv dependency): load KEY=VALUE lines once.
const ENV_FILE = path.join(__dirname, "..", ".env");
if (fs.existsSync(ENV_FILE)) {
  for (const line of fs.readFileSync(ENV_FILE, "utf8").split("\n")) {
    const m = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/);
    if (m && process.env[m[1]] === undefined) {
      process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
    }
  }
}

const ROOT = path.join(__dirname, "..");
const DATA_DIR = path.join(ROOT, "data");
const ORDERS_FILE = path.join(DATA_DIR, "orders.json");
const VISITORS_FILE = path.join(DATA_DIR, "visitors.json");
const USERS_FILE = path.join(DATA_DIR, "users.json");
const SESSIONS_FILE = path.join(DATA_DIR, "sessions.json");
const OTP_FILE = path.join(DATA_DIR, "otps.json");

// ---- tiny JSON file storage (no DB needed) ----
function readJson(file, fallback) {
  try {
    return JSON.parse(fs.readFileSync(file, "utf8"));
  } catch {
    return fallback;
  }
}

function writeJson(file, value) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const tmp = file + ".tmp";
  fs.writeFileSync(tmp, JSON.stringify(value, null, 2));
  fs.renameSync(tmp, file);
}

const orders = readJson(ORDERS_FILE, []);
const visitors = readJson(VISITORS_FILE, { hasOrderedIds: [] });
const users = readJson(USERS_FILE, []);            // [{ email, name, createdAt, lastLoginAt, orders: [] }]
const sessions = readJson(SESSIONS_FILE, []);      // [{ token, email, createdAt }]
const otps = readJson(OTP_FILE, {});               // { email: { code, expiresAt, attempts, lastSentAt } }

function saveOrders() {
  writeJson(ORDERS_FILE, orders);
}
function saveVisitors() {
  writeJson(VISITORS_FILE, visitors);
}
function saveUsers() {
  writeJson(USERS_FILE, users);
}
function saveSessions() {
  writeJson(SESSIONS_FILE, sessions);
}
function saveOtps() {
  writeJson(OTP_FILE, otps);
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
// In-memory store of Razorpay orders awaiting payment verification.
// (Also persisted to disk so a server restart between payment and verification doesn't lose a paid order.)
const PENDING_FILE = path.join(DATA_DIR, "pending-payments.json");
const pendingPayments = new Map(Object.entries(readJson(PENDING_FILE, {})));
function savePendingPayments() {
  const obj = {};
  const cutoff = Date.now() - 24 * 60 * 60 * 1000; // keep at most 24h
  for (const [k, v] of pendingPayments) {
    if (v.createdAt > cutoff) obj[k] = v;
  }
  writeJson(PENDING_FILE, obj);
}
const OTP_TTL_MS = 10 * 60 * 1000;      // code valid for 10 minutes
const OTP_RESEND_MS = 60 * 1000;        // at most one code per minute
const SESSION_TTL_MS = 30 * 24 * 60 * 60 * 1000; // 30 days

// Visitor identity: a stable per-browser cookie so the 10% first-order
// discount works the same way the original window.storage flag did.
function getVisitorId(req, res) {
  const cookie = req.headers.cookie || "";
  const match = cookie.match(/ks_visitor=([^;]+)/);
  if (match) return match[1];
  const id = "v_" + Math.random().toString(36).slice(2) + Date.now().toString(36);
  res.setHeader("Set-Cookie", `ks_visitor=${id}; Path=/; Max-Age=31536000; SameSite=Lax`);
  return id;
}

function readCookie(req, name) {
  const match = (req.headers.cookie || "").match(new RegExp(`${name}=([^;]+)`));
  return match ? match[1] : null;
}

function getSessionUser(req) {
  const token = readCookie(req, "ks_session");
  if (!token) return null;
  const session = sessions.find((s) => s.token === token);
  if (!session) return null;
  if (Date.now() - session.createdAt > SESSION_TTL_MS) {
    sessions.splice(sessions.indexOf(session), 1);
    saveSessions();
    return null;
  }
  return users.find((u) => u.email === session.email) || null;
}

// ---- Razorpay (online payments) ----
// Set RAZORPAY_KEY_ID + RAZORPAY_KEY_SECRET in .env to enable online payments.
// Test keys from https://dashboard.razorpay.com -> Settings -> API Keys (Test mode).
const RZP_KEY_ID = process.env.RAZORPAY_KEY_ID || "";
const RZP_KEY_SECRET = process.env.RAZORPAY_KEY_SECRET || "";
const rzpEnabled = () => RZP_KEY_ID && RZP_KEY_SECRET;

async function rzpApi(method, path, body) {
  const auth = Buffer.from(`${RZP_KEY_ID}:${RZP_KEY_SECRET}`).toString("base64");
  const res = await fetch(`https://api.razorpay.com/v1${path}`, {
    method,
    headers: { Authorization: `Basic ${auth}`, "Content-Type": "application/json" },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error && data.error.description ? data.error.description : `Razorpay error ${res.status}`);
  }
  return data;
}

function rzpSignatureValid(orderId, paymentId, signature) {
  const expected = crypto.createHmac("sha256", RZP_KEY_SECRET).update(`${orderId}|${paymentId}`).digest("hex");
  const a = Buffer.from(expected);
  const b = Buffer.from(String(signature || ""));
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

// ---- Email delivery: SMTP (Gmail, etc.) or Resend API ----
const SMTP_HOST = process.env.SMTP_HOST || (process.env.SMTP_USER && process.env.SMTP_USER.includes("gmail") ? "smtp.gmail.com" : "");
const SMTP_PORT = parseInt(process.env.SMTP_PORT || "465", 10);
const SMTP_USER = process.env.SMTP_USER || "";
const SMTP_PASS = process.env.SMTP_PASS || "";
const SMTP_FROM = process.env.SMTP_FROM || (SMTP_USER ? `Kota Swaad <${SMTP_USER}>` : "");

let smtpTransporter = null;
if (SMTP_USER && SMTP_PASS) {
  const cleanPass = String(SMTP_PASS).replace(/\s+/g, "");
  if (!process.env.SMTP_HOST || process.env.SMTP_HOST === "smtp.gmail.com") {
    smtpTransporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: SMTP_USER,
        pass: cleanPass,
      },
    });
  } else {
    smtpTransporter = nodemailer.createTransport({
      host: SMTP_HOST,
      port: SMTP_PORT,
      secure: SMTP_PORT === 465,
      auth: {
        user: SMTP_USER,
        pass: cleanPass,
      },
    });
  }
}

const RESEND_API_KEY = process.env.RESEND_API_KEY || "";
const OTP_FROM = process.env.OTP_FROM || "Kota Swaad <onboarding@resend.dev>";

async function sendOtpEmail(email, code) {
  const htmlContent = `
    <div style="font-family:Georgia,serif;background:#F4E8D0;padding:28px;">
      <div style="max-width:440px;margin:0 auto;background:#FFF9EC;border:1px solid #DFC79B;border-radius:6px;padding:26px;">
        <div style="font-size:20px;font-weight:700;color:#5E1A20;">Kota Swaad</div>
        <p style="color:#2B1210;font-size:14px;">Use this one-time code to sign in. It expires in 10 minutes.</p>
        <div style="font-size:34px;letter-spacing:10px;font-weight:700;color:#5E1A20;background:#F4E8D0;border-radius:4px;padding:14px 0;text-align:center;">${code}</div>
        <p style="color:#7A5A50;font-size:12px;">If you didn't request this, you can safely ignore this email.</p>
      </div>
    </div>`;

  // 1. Send via SMTP if configured (Gmail or custom SMTP)
  if (smtpTransporter) {
    await smtpTransporter.sendMail({
      from: SMTP_FROM || `Kota Swaad <${SMTP_USER}>`,
      to: email,
      subject: `${code} is your Kota Swaad login code`,
      html: htmlContent,
    });
    return { provider: "smtp" };
  }

  // 2. Send via Resend API
  if (RESEND_API_KEY) {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: OTP_FROM,
        to: [email],
        subject: `${code} is your Kota Swaad login code`,
        html: htmlContent,
      }),
    });
    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      const raw = body.message || `HTTP ${res.status}`;
      if (raw.includes("testing emails")) {
        throw new Error(
          `Resend free mode only delivers to your verified Resend account email. To send real emails to ${email}, configure Gmail SMTP in .env or verify your domain at resend.com/domains.`
        );
      }
      throw new Error(`Email delivery failed: ${raw}`);
    }
    return { provider: "resend" };
  }

  throw new Error("No email service configured. Please set RESEND_API_KEY or SMTP credentials in .env.");
}

const app = express();
app.use(express.json());

// ---- Auth API ----

// POST /api/auth/request-otp { email } -> sends a 6-digit code
app.post("/api/auth/request-otp", async (req, res) => {
  const email = String(req.body.email || "").trim().toLowerCase();
  if (!EMAIL_RE.test(email)) {
    return res.status(400).json({ error: "Please enter a valid email address." });
  }
  const now = Date.now();
  const existing = otps[email];
  if (existing && existing.lastSentAt && now - existing.lastSentAt < OTP_RESEND_MS) {
    return res.status(429).json({ error: "A code was just sent. Please wait a minute and try again." });
  }
  const code = String(crypto.randomInt(0, 1_000_000)).padStart(6, "0");
  otps[email] = { code, expiresAt: now + OTP_TTL_MS, attempts: 0, lastSentAt: now };
  saveOtps();
  try {
    await sendOtpEmail(email, code);
    console.log(`[Email Sent] OTP code successfully sent to ${email}`);
    res.json({ ok: true });
  } catch (err) {
    console.error("Could not send OTP email:", err.message);
    delete otps[email];
    saveOtps();
    res.status(502).json({ error: err.message });
  }
});

// POST /api/auth/verify-otp { email, code } -> sets session cookie
app.post("/api/auth/verify-otp", async (req, res) => {
  const email = String(req.body.email || "").trim().toLowerCase();
  const code = String(req.body.code || "").trim();
  const record = otps[email];
  if (!record || record.expiresAt < Date.now()) {
    delete otps[email];
    saveOtps();
    return res.status(400).json({ error: "That code has expired. Please request a new one." });
  }
  if (record.attempts >= 5) {
    delete otps[email];
    saveOtps();
    return res.status(429).json({ error: "Too many wrong attempts. Please request a new code." });
  }
  if (record.code !== code) {
    record.attempts += 1;
    saveOtps();
    return res.status(400).json({ error: "That code is incorrect. Please check and try again." });
  }
  delete otps[email];
  saveOtps();

  // Find or create the user, and claim any orders this browser placed as a guest.
  let user = users.find((u) => u.email === email);
  const isNew = !user;
  if (!user) {
    user = { email, name: req.body.name || "", createdAt: Date.now(), lastLoginAt: Date.now(), orders: [] };
    users.push(user);
  } else {
    user.lastLoginAt = Date.now();
  }
  const visitorId = getVisitorId(req, res);
  orders.forEach((o) => {
    if (!o.customerEmail && o.visitorId === visitorId) {
      o.customerEmail = email;
      if (!user.orders.includes(o.id)) user.orders.push(o.id);
    }
  });
  if (!user.orders.length) {
    // Also pick up orders previously placed from this same email (other device).
    orders.forEach((o) => {
      if (o.customerEmail === email && !user.orders.includes(o.id)) user.orders.push(o.id);
    });
  }
  saveUsers();

  const token = crypto.randomBytes(24).toString("hex");
  sessions.push({ token, email, createdAt: Date.now() });
  if (sessions.length > 5000) sessions.splice(0, sessions.length - 5000);
  saveSessions();
  res.setHeader(
    "Set-Cookie",
    `ks_session=${token}; Path=/; Max-Age=${Math.floor(SESSION_TTL_MS / 1000)}; SameSite=Lax; HttpOnly`
  );
  res.json({ ok: true, user: { email: user.email, name: user.name }, isNew });
});

// GET /api/auth/me -> current user or { user: null }
app.get("/api/auth/me", (req, res) => {
  const user = getSessionUser(req);
  res.json({ user: user ? { email: user.email, name: user.name } : null });
});

// POST /api/auth/logout -> clears the session
app.post("/api/auth/logout", (req, res) => {
  const token = readCookie(req, "ks_session");
  if (token) {
    const idx = sessions.findIndex((s) => s.token === token);
    if (idx !== -1) {
      sessions.splice(idx, 1);
      saveSessions();
    }
  }
  res.setHeader("Set-Cookie", "ks_session=; Path=/; Max-Age=0; SameSite=Lax; HttpOnly");
  res.json({ ok: true });
});

// ---- Payments API (Razorpay) ----

// Is online payment configured?
app.get("/api/payments/status", (_req, res) => {
  res.json({ onlinePaymentEnabled: rzpEnabled(), keyId: rzpEnabled() ? RZP_KEY_ID : null });
});

// Create a Razorpay order for the checkout amount.
app.post("/api/payments/create-order", async (req, res) => {
  if (!rzpEnabled()) return res.status(503).json({ error: "Online payment is not set up yet." });
  const amount = Math.round(Number(req.body.amount) || 0); // in rupees
  if (amount < 1) return res.status(400).json({ error: "Invalid amount." });
  const receipt = "rcpt_" + Date.now() + "_" + Math.random().toString(36).slice(2, 8);
  try {
    const rzpOrder = await rzpApi("POST", "/orders", {
      amount: amount * 100, // paise
      currency: "INR",
      receipt,
    });
    pendingPayments.set(rzpOrder.id, {
      amount,
      receipt,
      customerEmail: req.body.customerEmail || null,
      draft: req.body.draft || null,
      createdAt: Date.now(),
    });
    savePendingPayments();
    res.json({ razorpayOrderId: rzpOrder.id, amount, keyId: RZP_KEY_ID });
  } catch (err) {
    console.error("Razorpay create-order failed:", err.message);
    res.status(502).json({ error: "Could not start the payment. Please try again." });
  }
});

// Verify a completed payment and record the order as paid.
app.post("/api/payments/verify", async (req, res) => {
  if (!rzpEnabled()) return res.status(503).json({ error: "Online payment is not set up yet." });
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;
  if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
    return res.status(400).json({ error: "Missing payment details." });
  }
  if (!rzpSignatureValid(razorpay_order_id, razorpay_payment_id, razorpay_signature)) {
    return res.status(400).json({ error: "Payment verification failed. Nothing was recorded." });
  }
  const pending = pendingPayments.get(razorpay_order_id);
  if (!pending) return res.status(404).json({ error: "Unknown or expired payment session." });
  pendingPayments.delete(razorpay_order_id);
  savePendingPayments();

  // Optionally fetch rich payment metadata from Razorpay (method, VPA, card last4, fee)
  let rzpInfo = null;
  if (rzpEnabled()) {
    try {
      rzpInfo = await rzpApi("GET", `/payments/${razorpay_payment_id}`);
    } catch (e) {
      console.warn("Could not fetch extra Razorpay payment info:", e.message);
    }
  }

  const methodDetails = rzpInfo?.vpa
    ? `UPI (${rzpInfo.vpa})`
    : rzpInfo?.card
    ? `${rzpInfo.card.network || "Card"} •••• ${rzpInfo.card.last4 || ""}`
    : rzpInfo?.bank
    ? `NetBanking (${rzpInfo.bank})`
    : rzpInfo?.wallet
    ? `Wallet (${rzpInfo.wallet})`
    : "Online Gateway (Razorpay)";

  const draft = pending.draft || {};
  const id = "KS" + Math.floor(100000 + Math.random() * 900000);
  const record = {
    id,
    items: draft.items || [],
    subtotal: draft.subtotal ?? 0,
    discount: draft.discount ?? 0,
    deliveryFee: draft.deliveryFee ?? 0,
    total: pending.amount,
    codAdvance: 0,
    codDueOnDelivery: 0,
    deliveryMode: draft.deliveryMode || "national",
    nationalSpeed: draft.nationalSpeed || null,
    payment: "online",
    paymentDetails: {
      provider: "razorpay",
      status: "captured",
      razorpayOrderId: razorpay_order_id,
      razorpayPaymentId: razorpay_payment_id,
      method: rzpInfo?.method || "online",
      methodDetails,
      amount: pending.amount,
      fee: rzpInfo?.fee ? rzpInfo.fee / 100 : 0,
      tax: rzpInfo?.tax ? rzpInfo.tax / 100 : 0,
      email: rzpInfo?.email || draft.address?.email || null,
      contact: rzpInfo?.contact || draft.address?.mobile || null,
      paidAt: Date.now(),
    },
    address: draft.address || null,
    status: "received",
    createdAt: Date.now(),
  };
  stampOrderWithCustomer(record, req, res);
  orders.push(record);
  saveOrders();
  if (!visitors.hasOrderedIds.includes(record.visitorId)) {
    visitors.hasOrderedIds.push(record.visitorId);
    saveVisitors();
  }
  if (record.customerEmail) {
    sendOrderConfirmation(record).catch((err) => console.error("Confirmation email failed:", err.message));
  }
  res.status(201).json(record);
});

// ---- Orders API ----

// GET /api/visitor -> { isFirstOrder }
app.get("/api/visitor", (req, res) => {
  const id = getVisitorId(req, res);
  res.json({ isFirstOrder: !visitors.hasOrderedIds.includes(id) });
});

// GET /api/my/orders -> the signed-in customer's orders, newest first
app.get("/api/my/orders", (req, res) => {
  const user = getSessionUser(req);
  if (!user) return res.status(401).json({ error: "Please sign in to view your orders." });
  const mine = orders
    .filter((o) => o.customerEmail === user.email)
    .sort((a, b) => b.createdAt - a.createdAt);
  res.json(mine);
});

function stampOrderWithCustomer(record, req, res) {
  const visitorId = getVisitorId(req, res);
  record.visitorId = visitorId;
  const user = getSessionUser(req);
  if (user) {
    record.customerEmail = user.email;
    if (!user.orders.includes(record.id)) {
      user.orders.push(record.id);
      saveUsers();
    }
  } else if (record.address && record.address.email) {
    record.customerEmail = String(record.address.email).trim().toLowerCase();
  } else if (req.body && req.body.customerEmail) {
    record.customerEmail = String(req.body.customerEmail).trim().toLowerCase();
  }
}

// POST /api/orders -> place an order
app.post("/api/orders", (req, res) => {
  // Business rule: cash on delivery is only available for orders up to ₹500.
  const COD_LIMIT = 500;
  if ((req.body.payment || "upi") === "cod" && (req.body.total ?? 0) > COD_LIMIT) {
    return res.status(400).json({ error: `Cash on delivery is not available for orders above ₹${COD_LIMIT}. Please pay via UPI or card.` });
  }
  const id = "KS" + Math.floor(100000 + Math.random() * 900000);
  if (req.body.payment === "online" && !rzpEnabled()) {
    return res.status(400).json({ error: "Online payment is not set up yet. Please choose Cash on Delivery." });
  }
  const record = {
    id,
    items: req.body.items || [],
    subtotal: req.body.subtotal ?? 0,
    discount: req.body.discount ?? 0,
    deliveryFee: req.body.deliveryFee ?? 0,
    total: req.body.total ?? 0,
    // COD booking: 30% paid in advance, rest in cash on delivery.
    codAdvance: req.body.payment === "cod" ? Math.round((req.body.total ?? 0) * 0.3) : 0,
    codDueOnDelivery: req.body.payment === "cod" ? (req.body.total ?? 0) - Math.round((req.body.total ?? 0) * 0.3) : 0,
    deliveryMode: req.body.deliveryMode || "national",
    nationalSpeed: req.body.nationalSpeed || null,
    payment: req.body.payment || "upi",
    paymentDetails: req.body.payment === "cod" ? {
      provider: "cod",
      status: "due_on_delivery",
      method: "cash",
      methodDetails: "Cash on Delivery",
      totalAmount: req.body.total ?? 0,
      advanceDeposit: Math.round((req.body.total ?? 0) * 0.3),
      dueOnDelivery: (req.body.total ?? 0) - Math.round((req.body.total ?? 0) * 0.3),
      collectedAt: null,
      notes: "Cash on delivery parcel",
    } : null,
    address: req.body.address || null,
    status: "received",
    createdAt: Date.now(),
  };
  stampOrderWithCustomer(record, req, res);
  orders.push(record);
  saveOrders();

  const visitorId = record.visitorId;
  if (!visitors.hasOrderedIds.includes(visitorId)) {
    visitors.hasOrderedIds.push(visitorId);
    saveVisitors();
  }

  // Order confirmation email (best effort — never blocks the order).
  if (record.customerEmail) {
    sendOrderConfirmation(record).catch((err) =>
      console.error("Confirmation email failed:", err.message)
    );
  }

  res.status(201).json(record);
});

async function sendOrderConfirmation(record) {
  if (!record.customerEmail) return;
  const rows = (record.items || [])
    .map(
      (it) =>
        `<tr><td style="padding:4px 0;color:#2B1210;">${it.name} × ${it.qty} <span style="color:#7A5A50;">(${it.shopName})</span></td><td style="padding:4px 0;text-align:right;">₹${((it.price || 0) * (it.qty || 0)).toLocaleString("en-IN")}</td></tr>`
    )
    .join("");
  const htmlContent = `
    <div style="font-family:Georgia,serif;background:#F4E8D0;padding:28px;">
      <div style="max-width:440px;margin:0 auto;background:#FFF9EC;border:1px solid #DFC79B;border-radius:6px;padding:26px;">
        <div style="font-size:20px;font-weight:700;color:#5E1A20;">Kota Swaad</div>
        <p style="color:#2B1210;font-size:14px;">Thanks for your order! We'll email you when it's on its way.</p>
        <div style="font-size:16px;font-weight:700;color:#5E1A20;">Order ${record.id}</div>
        <table style="width:100%;border-collapse:collapse;font-size:13px;">${rows}
          <tr><td style="padding-top:10px;font-weight:700;color:#5E1A20;">Total${record.codAdvance ? " (COD advance " + record.codAdvance + ")" : ""}</td><td style="padding-top:10px;text-align:right;font-weight:700;">₹${(record.total || 0).toLocaleString("en-IN")}</td></tr>
        </table>
        <p style="color:#7A5A50;font-size:12px;">Sign in with your email at Kota Swaad to track this order anytime.</p>
      </div>
    </div>`;

  if (smtpTransporter) {
    await smtpTransporter.sendMail({
      from: SMTP_FROM || `Kota Swaad <${SMTP_USER}>`,
      to: record.customerEmail,
      subject: `Order ${record.id} confirmed — Kota Swaad`,
      html: htmlContent,
    });
    return;
  }
  if (RESEND_API_KEY) {
    await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: OTP_FROM,
        to: [record.customerEmail],
        subject: `Order ${record.id} confirmed — Kota Swaad`,
        html: htmlContent,
      }),
    });
  }
}

app.use((req, res, next) => {
  if (req.path.startsWith("/api/")) {
    return res.status(404).json({ error: "Not found" });
  }
  next();
});

// ---- static frontend (production) ----
const DIST = path.join(ROOT, "dist");
app.use(express.static(DIST));
app.get("*", (_req, res) => res.sendFile(path.join(DIST, "index.html")));

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`Kota Swaad server running at http://localhost:${PORT}`);
  if (!smtpTransporter && !RESEND_API_KEY) {
    console.warn("WARNING: Neither SMTP nor RESEND_API_KEY is configured — OTP and order confirmation emails will fail until set in .env.");
  }
});
