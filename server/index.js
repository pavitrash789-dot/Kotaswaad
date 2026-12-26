import express from "express";
import crypto from "crypto";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import nodemailer from "nodemailer";
import multer from "multer";
import {
  calculateOrderTotals,
  COD_LIMIT,
  COD_ADVANCE_RATE,
} from "./catalog.js";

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
const PROOFS_DIR = path.join(DATA_DIR, "upi-proofs");
const ORDERS_FILE = path.join(DATA_DIR, "orders.json");
const VISITORS_FILE = path.join(DATA_DIR, "visitors.json");
const USERS_FILE = path.join(DATA_DIR, "users.json");
const SESSIONS_FILE = path.join(DATA_DIR, "sessions.json");
const OTP_FILE = path.join(DATA_DIR, "otps.json");

// ---- tiny JSON file storage (no DB needed) ----
// Always read/write orders & users fresh from disk so updates made by admin/server.js
// (e.g. approving/rejecting UPI payments) are reflected immediately without restart.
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

const readOrders = () => readJson(ORDERS_FILE, []);
const saveOrders = (list) => writeJson(ORDERS_FILE, list);
const readVisitors = () => readJson(VISITORS_FILE, { hasOrderedIds: [] });
const saveVisitors = (v) => writeJson(VISITORS_FILE, v);
const readUsers = () => readJson(USERS_FILE, []);
const saveUsers = (u) => writeJson(USERS_FILE, u);
const readSessions = () => readJson(SESSIONS_FILE, []);
const saveSessions = (s) => writeJson(SESSIONS_FILE, s);
const readOtps = () => readJson(OTP_FILE, {});
const saveOtps = (o) => writeJson(OTP_FILE, o);

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const MOBILE_RE = /^\d{10}$/;
const PINCODE_RE = /^\d{6}$/;
const UTR_RE = /^\d{12}$/;

const PENDING_FILE = path.join(DATA_DIR, "pending-payments.json");
const pendingPayments = new Map(Object.entries(readJson(PENDING_FILE, {})));
function savePendingPayments() {
  const obj = {};
  const cutoff = Date.now() - 24 * 60 * 60 * 1000;
  for (const [k, v] of pendingPayments) {
    if (v.createdAt > cutoff) obj[k] = v;
  }
  writeJson(PENDING_FILE, obj);
}

const OTP_TTL_MS = 10 * 60 * 1000;
const OTP_RESEND_MS = 60 * 1000;
const SESSION_TTL_MS = 30 * 24 * 60 * 60 * 1000;

// ---- Rate limiter for UTR submissions ----
const utrAttemptsByIp = new Map();    // ip -> [timestamps]
const utrAttemptsByOrder = new Map(); // orderId -> [timestamps]
const UTR_RATE_WINDOW_MS = 15 * 60 * 1000; // 15 min
const UTR_MAX_PER_ORDER = 5;
const UTR_MAX_PER_IP = 10;

function checkAndRecordUtrRateLimit(ip, orderId) {
  const now = Date.now();
  const prune = (arr) => arr.filter((t) => now - t < UTR_RATE_WINDOW_MS);

  const ipList = prune(utrAttemptsByIp.get(ip) || []);
  const orderList = prune(utrAttemptsByOrder.get(orderId) || []);

  if (orderList.length >= UTR_MAX_PER_ORDER) {
    return "Too many UTR submission attempts for this order. Please wait 15 minutes and try again.";
  }
  if (ipList.length >= UTR_MAX_PER_IP) {
    return "Too many UTR submission attempts from your device. Please wait 15 minutes and try again.";
  }

  ipList.push(now);
  orderList.push(now);
  utrAttemptsByIp.set(ip, ipList);
  utrAttemptsByOrder.set(orderId, orderList);
  return null;
}

// ---- Private screenshot upload (JPG/PNG, max 2 MB, memory storage + magic-byte check) ----
const MAX_PROOF_BYTES = 2 * 1024 * 1024;
const ALLOWED_PROOF_MIMES = new Set(["image/jpeg", "image/png"]);

const uploadProof = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_PROOF_BYTES, files: 1 },
  fileFilter: (_req, file, cb) => {
    if (!ALLOWED_PROOF_MIMES.has(file.mimetype)) {
      return cb(new Error("Only JPG and PNG screenshots are allowed."));
    }
    cb(null, true);
  },
});

function detectImageType(buffer) {
  if (!buffer || buffer.length < 8) return null;
  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return { mime: "image/jpeg", ext: "jpg" };
  }
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer[0] === 0x89 && buffer[1] === 0x50 && buffer[2] === 0x4e && buffer[3] === 0x47 &&
    buffer[4] === 0x0d && buffer[5] === 0x0a && buffer[6] === 0x1a && buffer[7] === 0x0a
  ) {
    return { mime: "image/png", ext: "png" };
  }
  return null;
}

// ---- Cookies & session helpers ----
function getVisitorId(req, res) {
  const cookie = req.headers.cookie || "";
  const match = cookie.match(/ks_visitor=([^;]+)/);
  if (match) return match[1];
  const id = "v_" + Math.random().toString(36).slice(2) + Date.now().toString(36);
  res.setHeader("Set-Cookie", `ks_visitor=${id}; Path=/; Max-Age=31536000; SameSite=Lax`);
  return id;
}

function readCookie(req, name) {
  const match = (req.headers.cookie || "").match(new RegExp(`(?:^|;\\s*)${name}=([^;]+)`));
  return match ? match[1] : null;
}

function getSessionUser(req) {
  const token = readCookie(req, "ks_session");
  if (!token) return null;
  const sessions = readSessions();
  const idx = sessions.findIndex((s) => s.token === token);
  if (idx === -1) return null;
  const session = sessions[idx];
  if (Date.now() - session.createdAt > SESSION_TTL_MS) {
    sessions.splice(idx, 1);
    saveSessions(sessions);
    return null;
  }
  const users = readUsers();
  return users.find((u) => u.email === session.email) || null;
}

function requireUser(req, res, next) {
  const user = getSessionUser(req);
  if (!user) {
    return res.status(401).json({ error: "Please sign in with your email to continue." });
  }
  req.user = user;
  next();
}

function getClientIp(req) {
  return String(req.headers["x-forwarded-for"] || req.socket.remoteAddress || "unknown")
    .split(",")[0]
    .trim();
}

// ---- Manual UPI configuration (kept in .env) ----
const UPI_ID = String(process.env.UPI_ID || "").trim();
const PAYEE_NAME = String(process.env.PAYEE_NAME || "").trim();
const manualUpiEnabled = () => Boolean(UPI_ID && PAYEE_NAME);

function buildUpiUri(amount, orderId) {
  const am = Number(amount || 0).toFixed(2);
  return `upi://pay?pa=${encodeURIComponent(UPI_ID)}&pn=${encodeURIComponent(PAYEE_NAME)}&am=${encodeURIComponent(am)}&cu=INR&tn=${encodeURIComponent(orderId)}`;
}

// ---- Razorpay (online payments) ----
const RZP_KEY_ID = process.env.RAZORPAY_KEY_ID || "";
const RZP_KEY_SECRET = process.env.RAZORPAY_KEY_SECRET || "";
const rzpEnabled = () => Boolean(RZP_KEY_ID && RZP_KEY_SECRET);

async function rzpApi(method, apiPath, body) {
  const auth = Buffer.from(`${RZP_KEY_ID}:${RZP_KEY_SECRET}`).toString("base64");
  const res = await fetch(`https://api.razorpay.com/v1${apiPath}`, {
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
      auth: { user: SMTP_USER, pass: cleanPass },
    });
  } else {
    smtpTransporter = nodemailer.createTransport({
      host: SMTP_HOST,
      port: SMTP_PORT,
      secure: SMTP_PORT === 465,
      auth: { user: SMTP_USER, pass: cleanPass },
    });
  }
}

const RESEND_API_KEY = process.env.RESEND_API_KEY || "";
const OTP_FROM = process.env.OTP_FROM || "Kota Swaad <onboarding@resend.dev>";
const EMAIL_PROVIDER = String(process.env.EMAIL_PROVIDER || "").trim().toLowerCase();
const ACTIVE_EMAIL_PROVIDER =
  EMAIL_PROVIDER === "resend" && RESEND_API_KEY
    ? "resend"
    : EMAIL_PROVIDER === "smtp" && smtpTransporter
    ? "smtp"
    : RESEND_API_KEY
    ? "resend"
    : smtpTransporter
    ? "smtp"
    : "none";

async function sendViaSmtp({ to, subject, html }) {
  await smtpTransporter.sendMail({
    from: SMTP_FROM || `Kota Swaad <${SMTP_USER}>`,
    to,
    subject,
    html,
  });
  return { provider: "smtp" };
}

async function sendViaResend({ to, subject, html }) {
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${RESEND_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ from: OTP_FROM, to: [to], subject, html }),
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    const raw = body.message || `HTTP ${res.status}`;
    if (raw.includes("testing emails")) {
      throw new Error(
        `Resend free mode only delivers to your verified Resend account email. To send real emails to ${to}, set EMAIL_PROVIDER=smtp in .env (Gmail SMTP) or verify your domain at resend.com/domains.`
      );
    }
    throw new Error(`Email delivery failed: ${raw}`);
  }
  return { provider: "resend" };
}

async function sendEmail({ to, subject, html }) {
  if (ACTIVE_EMAIL_PROVIDER === "resend") {
    return sendViaResend({ to, subject, html });
  }
  if (ACTIVE_EMAIL_PROVIDER === "smtp") {
    return sendViaSmtp({ to, subject, html });
  }
  throw new Error("No email service configured. Please set RESEND_API_KEY or SMTP credentials in .env.");
}

async function sendOtpEmail(email, code) {
  const html = `
    <div style="font-family:Georgia,serif;background:#F4E8D0;padding:28px;">
      <div style="max-width:440px;margin:0 auto;background:#FFF9EC;border:1px solid #DFC79B;border-radius:6px;padding:26px;">
        <div style="font-size:20px;font-weight:700;color:#5E1A20;">Kota Swaad</div>
        <p style="color:#2B1210;font-size:14px;">Use this one-time code to sign in. It expires in 10 minutes.</p>
        <div style="font-size:34px;letter-spacing:10px;font-weight:700;color:#5E1A20;background:#F4E8D0;border-radius:4px;padding:14px 0;text-align:center;">${code}</div>
        <p style="color:#7A5A50;font-size:12px;">If you didn't request this, you can safely ignore this email.</p>
      </div>
    </div>`;
  return sendEmail({ to: email, subject: `${code} is your Kota Swaad login code`, html });
}

// ---- Helpers: Order ID, validation, sanitization ----
function generateOrderId(existingOrders) {
  const existingIds = new Set(existingOrders.map((o) => o.id));
  for (let i = 0; i < 20; i++) {
    const candidate = "KS" + crypto.randomInt(100000, 1000000);
    if (!existingIds.has(candidate)) return candidate;
  }
  return "KS" + Date.now().toString(36).toUpperCase() + crypto.randomBytes(2).toString("hex").toUpperCase();
}

function validateAndSanitizeAddress(raw, fallbackEmail = "") {
  const addr = raw && typeof raw === "object" ? raw : {};
  const fullName = String(addr.fullName || "").trim();
  const mobile = String(addr.mobile || "").replace(/\D/g, "");
  const pincode = String(addr.pincode || "").replace(/\D/g, "");
  const flat = String(addr.flat || "").trim();
  const city = String(addr.city || "").trim();
  const state = String(addr.state || "").trim();
  const email = String(addr.email || fallbackEmail || "").trim().toLowerCase();

  if (!fullName) return { error: "Please enter your full name." };
  if (!MOBILE_RE.test(mobile)) return { error: "Please enter a valid 10-digit mobile number." };
  if (!PINCODE_RE.test(pincode)) return { error: "Please enter a valid 6-digit pincode." };
  if (!flat) return { error: "Please enter house/flat/building details." };
  if (!city) return { error: "Please enter city/town." };
  if (!state) return { error: "Please choose a state." };
  if (email && !EMAIL_RE.test(email)) return { error: "Please enter a valid email address." };

  return {
    address: {
      country: "India",
      fullName: fullName.slice(0, 120),
      email,
      mobile,
      pincode,
      flat: flat.slice(0, 240),
      area: String(addr.area || "").trim().slice(0, 160),
      landmark: String(addr.landmark || "").trim().slice(0, 160),
      city: city.slice(0, 80),
      state: state.slice(0, 80),
      instructions: String(addr.instructions || "").trim().slice(0, 300),
    },
  };
}

function getEffectivePaymentStatus(order) {
  if (order.paymentStatus) return order.paymentStatus;
  const pd = order.paymentDetails || {};
  if (order.payment === "upi_manual" || pd.provider === "upi_manual") {
    return pd.status || "PENDING_PAYMENT";
  }
  if (order.payment === "cod" || pd.provider === "cod") {
    return pd.status === "collected" || order.status === "delivered" ? "PAID" : "DUE_ON_DELIVERY";
  }
  if (pd.status === "captured" || pd.provider === "razorpay") return "PAID";
  return "PENDING_PAYMENT";
}

// Strip private server paths (like proof disk filenames) before sending orders to customers.
function sanitizeOrderForCustomer(order) {
  const pd = order.paymentDetails || null;
  const safePd = pd
    ? {
        provider: pd.provider,
        status: pd.status,
        method: pd.method,
        methodDetails: pd.methodDetails,
        amount: pd.amount,
        paidAt: pd.paidAt || null,
        submittedAt: pd.submittedAt || null,
        upiId: pd.upiId || null,
        payeeName: pd.payeeName || null,
        utr: pd.utr || null,
        rejectionReason: pd.rejectionReason || null,
        verifiedAt: pd.verifiedAt || null,
        hasProof: Boolean(pd.proof && pd.proof.filename),
        proofMeta: pd.proof
          ? { mime: pd.proof.mime, size: pd.proof.size, uploadedAt: pd.proof.uploadedAt }
          : null,
        utrHistory: Array.isArray(pd.utrHistory)
          ? pd.utrHistory.map((h) => ({ utr: h.utr, submittedAt: h.submittedAt, hasProof: Boolean(h.hasProof) }))
          : [],
        razorpayPaymentId: pd.razorpayPaymentId || null,
      }
    : null;

  const paymentStatus = getEffectivePaymentStatus(order);
  const upiDetails =
    order.payment === "upi_manual" && manualUpiEnabled()
      ? {
          upiId: pd?.upiId || UPI_ID,
          payeeName: pd?.payeeName || PAYEE_NAME,
          upiUri: buildUpiUri(order.total, order.id),
        }
      : null;

  return {
    id: order.id,
    items: order.items || [],
    subtotal: order.subtotal ?? 0,
    discount: order.discount ?? 0,
    deliveryFee: order.deliveryFee ?? 0,
    total: order.total ?? 0,
    codAdvance: order.codAdvance ?? 0,
    codDueOnDelivery: order.codDueOnDelivery ?? 0,
    deliveryMode: order.deliveryMode || "national",
    nationalSpeed: order.nationalSpeed || "standard",
    payment: order.payment,
    paymentStatus,
    paymentDetails: safePd,
    upi: upiDetails,
    address: order.address || null,
    status: order.status || "PENDING_PAYMENT",
    customerEmail: order.customerEmail || null,
    trackingNumber: order.trackingNumber || null,
    rejectionReason: order.rejectionReason || pd?.rejectionReason || null,
    verifiedAt: order.verifiedAt || pd?.verifiedAt || null,
    invoiceAvailable: paymentStatus === "PAID",
    createdAt: order.createdAt,
    updatedAt: order.updatedAt || null,
  };
}

function linkOrderToUser(order, userEmail) {
  const users = readUsers();
  const user = users.find((u) => u.email === userEmail);
  if (user) {
    if (!Array.isArray(user.orders)) user.orders = [];
    if (!user.orders.includes(order.id)) {
      user.orders.push(order.id);
      saveUsers(users);
    }
  }
}

const app = express();
app.use(express.json({ limit: "1mb" }));

// ---- Auth API ----

app.post("/api/auth/request-otp", async (req, res) => {
  const email = String(req.body.email || "").trim().toLowerCase();
  if (!EMAIL_RE.test(email)) {
    return res.status(400).json({ error: "Please enter a valid email address." });
  }
  const now = Date.now();
  const otps = readOtps();
  const existing = otps[email];
  if (existing && existing.lastSentAt && now - existing.lastSentAt < OTP_RESEND_MS) {
    return res.status(429).json({ error: "A code was just sent. Please wait a minute and try again." });
  }
  const code = String(crypto.randomInt(0, 1_000_000)).padStart(6, "0");
  otps[email] = { code, expiresAt: now + OTP_TTL_MS, attempts: 0, lastSentAt: now };
  saveOtps(otps);
  try {
    await sendOtpEmail(email, code);
    console.log(`[Email Sent] OTP code successfully sent to ${email}`);
    res.json({ ok: true });
  } catch (err) {
    console.error("Could not send OTP email:", err.message);
    const nextOtps = readOtps();
    delete nextOtps[email];
    saveOtps(nextOtps);
    res.status(502).json({ error: err.message });
  }
});

app.post("/api/auth/verify-otp", async (req, res) => {
  const email = String(req.body.email || "").trim().toLowerCase();
  const code = String(req.body.code || "").trim();
  const otps = readOtps();
  const record = otps[email];
  if (!record || record.expiresAt < Date.now()) {
    delete otps[email];
    saveOtps(otps);
    return res.status(400).json({ error: "That code has expired. Please request a new one." });
  }
  if (record.attempts >= 5) {
    delete otps[email];
    saveOtps(otps);
    return res.status(429).json({ error: "Too many wrong attempts. Please request a new code." });
  }
  if (record.code !== code) {
    record.attempts += 1;
    saveOtps(otps);
    return res.status(400).json({ error: "That code is incorrect. Please check and try again." });
  }
  delete otps[email];
  saveOtps(otps);

  const users = readUsers();
  const orders = readOrders();
  let ordersChanged = false;

  let user = users.find((u) => u.email === email);
  const isNew = !user;
  if (!user) {
    user = { email, name: String(req.body.name || "").trim(), createdAt: Date.now(), lastLoginAt: Date.now(), orders: [] };
    users.push(user);
  } else {
    user.lastLoginAt = Date.now();
    if (!Array.isArray(user.orders)) user.orders = [];
  }

  const visitorId = getVisitorId(req, res);
  orders.forEach((o) => {
    if (!o.customerEmail && o.visitorId === visitorId) {
      o.customerEmail = email;
      ordersChanged = true;
      if (!user.orders.includes(o.id)) user.orders.push(o.id);
    } else if (o.customerEmail === email && !user.orders.includes(o.id)) {
      user.orders.push(o.id);
    }
  });
  if (ordersChanged) saveOrders(orders);
  saveUsers(users);

  const token = crypto.randomBytes(24).toString("hex");
  const sessions = readSessions();
  sessions.push({ token, email, createdAt: Date.now() });
  if (sessions.length > 5000) sessions.splice(0, sessions.length - 5000);
  saveSessions(sessions);
  res.setHeader(
    "Set-Cookie",
    `ks_session=${token}; Path=/; Max-Age=${Math.floor(SESSION_TTL_MS / 1000)}; SameSite=Lax; HttpOnly`
  );
  res.json({ ok: true, user: { email: user.email, name: user.name }, isNew });
});

app.get("/api/auth/me", (req, res) => {
  const user = getSessionUser(req);
  res.json({ user: user ? { email: user.email, name: user.name } : null });
});

app.post("/api/auth/logout", (req, res) => {
  const token = readCookie(req, "ks_session");
  if (token) {
    const sessions = readSessions();
    const idx = sessions.findIndex((s) => s.token === token);
    if (idx !== -1) {
      sessions.splice(idx, 1);
      saveSessions(sessions);
    }
  }
  res.setHeader("Set-Cookie", "ks_session=; Path=/; Max-Age=0; SameSite=Lax; HttpOnly");
  res.json({ ok: true });
});

// ---- Payments API ----

app.get("/api/payments/status", (_req, res) => {
  res.json({
    onlinePaymentEnabled: rzpEnabled(),
    keyId: rzpEnabled() ? RZP_KEY_ID : null,
    manualUpiEnabled: manualUpiEnabled(),
    upiId: manualUpiEnabled() ? UPI_ID : null,
    payeeName: manualUpiEnabled() ? PAYEE_NAME : null,
  });
});

// Create a Razorpay order using server-calculated totals only.
app.post("/api/payments/create-order", async (req, res) => {
  if (!rzpEnabled()) return res.status(503).json({ error: "Online payment is not set up yet." });
  const draft = req.body.draft || {};
  const visitorId = getVisitorId(req, res);
  const visitors = readVisitors();
  const isFirstOrder = !visitors.hasOrderedIds.includes(visitorId);

  let totals;
  try {
    totals = calculateOrderTotals(draft.items, draft.nationalSpeed, isFirstOrder);
  } catch (err) {
    return res.status(400).json({ error: err.message });
  }

  const user = getSessionUser(req);
  const addrCheck = validateAndSanitizeAddress(draft.address, user?.email || "");
  if (addrCheck.error) return res.status(400).json({ error: addrCheck.error });

  const receipt = "rcpt_" + Date.now() + "_" + crypto.randomBytes(3).toString("hex");
  try {
    const rzpOrder = await rzpApi("POST", "/orders", {
      amount: totals.total * 100,
      currency: "INR",
      receipt,
    });
    pendingPayments.set(rzpOrder.id, {
      amount: totals.total,
      receipt,
      customerEmail: user?.email || addrCheck.address.email || null,
      visitorId,
      draft: {
        ...totals,
        deliveryMode: "national",
        address: addrCheck.address,
      },
      createdAt: Date.now(),
    });
    savePendingPayments();
    res.json({ razorpayOrderId: rzpOrder.id, amount: totals.total, keyId: RZP_KEY_ID });
  } catch (err) {
    console.error("Razorpay create-order failed:", err.message);
    res.status(502).json({ error: "Could not start the payment. Please try again." });
  }
});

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

  let rzpInfo = null;
  try {
    rzpInfo = await rzpApi("GET", `/payments/${razorpay_payment_id}`);
  } catch (e) {
    console.warn("Could not fetch extra Razorpay payment info:", e.message);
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

  const orders = readOrders();
  const draft = pending.draft || {};
  const id = generateOrderId(orders);
  const user = getSessionUser(req);
  const customerEmail = user?.email || pending.customerEmail || null;
  const visitorId = pending.visitorId || getVisitorId(req, res);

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
    nationalSpeed: draft.nationalSpeed || "standard",
    payment: "online",
    paymentStatus: "PAID",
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
    visitorId,
    customerEmail,
    createdAt: Date.now(),
  };

  orders.push(record);
  saveOrders(orders);
  if (customerEmail) linkOrderToUser(record, customerEmail);

  const visitors = readVisitors();
  if (!visitors.hasOrderedIds.includes(visitorId)) {
    visitors.hasOrderedIds.push(visitorId);
    saveVisitors(visitors);
  }
  if (record.customerEmail) {
    sendOrderEmail(record).catch((err) => console.error("Confirmation email failed:", err.message));
  }
  res.status(201).json(sanitizeOrderForCustomer(record));
});

// ---- Orders API ----

app.get("/api/visitor", (req, res) => {
  const id = getVisitorId(req, res);
  const visitors = readVisitors();
  res.json({ isFirstOrder: !visitors.hasOrderedIds.includes(id) });
});

app.get("/api/my/orders", requireUser, (req, res) => {
  const orders = readOrders();
  const mine = orders
    .filter((o) => String(o.customerEmail || "").toLowerCase() === req.user.email.toLowerCase())
    .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0))
    .map(sanitizeOrderForCustomer);
  res.json(mine);
});

// Get a single order (owner only — requires login)
app.get("/api/orders/:id", requireUser, (req, res) => {
  const orders = readOrders();
  const order = orders.find((o) => o.id === req.params.id);
  if (!order) return res.status(404).json({ error: "Order not found." });
  if (String(order.customerEmail || "").toLowerCase() !== req.user.email.toLowerCase()) {
    return res.status(403).json({ error: "You do not have permission to view this order." });
  }
  res.json(sanitizeOrderForCustomer(order));
});

// Get invoice data (owner only, strictly PAID only)
app.get("/api/orders/:id/invoice", requireUser, (req, res) => {
  const orders = readOrders();
  const order = orders.find((o) => o.id === req.params.id);
  if (!order) return res.status(404).json({ error: "Order not found." });
  if (String(order.customerEmail || "").toLowerCase() !== req.user.email.toLowerCase()) {
    return res.status(403).json({ error: "You do not have permission to access this invoice." });
  }
  const paymentStatus = getEffectivePaymentStatus(order);
  if (paymentStatus !== "PAID") {
    return res.status(403).json({ error: "Invoice is available only after payment is verified and marked PAID." });
  }
  const pd = order.paymentDetails || {};
  res.json({
    invoiceNumber: `INV-${order.id}`,
    orderId: order.id,
    orderDate: order.createdAt,
    paidAt: pd.verifiedAt || pd.paidAt || pd.collectedAt || order.updatedAt || order.createdAt,
    seller: {
      name: PAYEE_NAME || "Kota Swaad",
      location: "Kota, Rajasthan, 324005",
      upiId: order.payment === "upi_manual" ? (pd.upiId || UPI_ID || null) : null,
    },
    customer: {
      name: order.address?.fullName || "Customer",
      email: order.customerEmail || order.address?.email || "",
      mobile: order.address?.mobile || "",
      address: order.address || null,
    },
    items: order.items || [],
    subtotal: order.subtotal ?? 0,
    discount: order.discount ?? 0,
    deliveryFee: order.deliveryFee ?? 0,
    total: order.total ?? 0,
    payment: {
      channel: order.payment,
      status: "PAID",
      methodDetails: pd.methodDetails || (order.payment === "upi_manual" ? "Manual UPI" : order.payment),
      utr: pd.utr || null,
      razorpayPaymentId: pd.razorpayPaymentId || null,
      verifiedBy: pd.verifiedBy || null,
      verifiedAt: pd.verifiedAt || null,
    },
  });
});

// Place an order (cod or upi_manual). Totals are ALWAYS calculated on the server.
app.post("/api/orders", (req, res) => {
  const payment = String(req.body.payment || "").trim();
  if (payment !== "upi_manual" && payment !== "cod") {
    if (payment === "online") {
      return res.status(400).json({ error: "Use the Razorpay checkout flow for online gateway payments." });
    }
    return res.status(400).json({ error: "Please choose a valid payment method." });
  }

  const user = getSessionUser(req);
  if (payment === "upi_manual") {
    if (!manualUpiEnabled()) {
      return res.status(503).json({ error: "Manual UPI payment is not configured right now." });
    }
    if (!user) {
      return res.status(401).json({ error: "Please sign in with your email to pay via UPI." });
    }
  }

  const visitorId = getVisitorId(req, res);
  const visitors = readVisitors();
  const isFirstOrder = !visitors.hasOrderedIds.includes(visitorId);

  let totals;
  try {
    totals = calculateOrderTotals(req.body.items, req.body.nationalSpeed, isFirstOrder);
  } catch (err) {
    return res.status(400).json({ error: err.message });
  }

  const addrCheck = validateAndSanitizeAddress(req.body.address, user?.email || "");
  if (addrCheck.error) return res.status(400).json({ error: addrCheck.error });

  if (payment === "cod" && totals.total > COD_LIMIT) {
    return res.status(400).json({
      error: `Cash on delivery is not available for orders above ₹${COD_LIMIT}. Please pay via UPI.`,
    });
  }

  const orders = readOrders();
  const id = generateOrderId(orders);
  const now = Date.now();
  const customerEmail = user ? user.email : addrCheck.address.email || null;

  let record;
  if (payment === "upi_manual") {
    record = {
      id,
      items: totals.items,
      subtotal: totals.subtotal,
      discount: totals.discount,
      deliveryFee: totals.deliveryFee,
      total: totals.total,
      codAdvance: 0,
      codDueOnDelivery: 0,
      deliveryMode: "national",
      nationalSpeed: totals.nationalSpeed,
      payment: "upi_manual",
      paymentStatus: "PENDING_PAYMENT",
      paymentDetails: {
        provider: "upi_manual",
        status: "PENDING_PAYMENT",
        method: "upi",
        methodDetails: "Manual UPI Transfer",
        upiId: UPI_ID,
        payeeName: PAYEE_NAME,
        amount: totals.total,
        utr: null,
        proof: null,
        submittedAt: null,
        rejectionReason: null,
        verifiedBy: null,
        verifiedAt: null,
        utrHistory: [],
      },
      address: addrCheck.address,
      status: "PENDING_PAYMENT",
      visitorId,
      customerEmail,
      createdAt: now,
    };
  } else {
    const advance = Math.round(totals.total * COD_ADVANCE_RATE);
    const due = totals.total - advance;
    record = {
      id,
      items: totals.items,
      subtotal: totals.subtotal,
      discount: totals.discount,
      deliveryFee: totals.deliveryFee,
      total: totals.total,
      codAdvance: advance,
      codDueOnDelivery: due,
      deliveryMode: "national",
      nationalSpeed: totals.nationalSpeed,
      payment: "cod",
      paymentStatus: "DUE_ON_DELIVERY",
      paymentDetails: {
        provider: "cod",
        status: "due_on_delivery",
        method: "cash",
        methodDetails: "Cash on Delivery",
        totalAmount: totals.total,
        advanceDeposit: advance,
        dueOnDelivery: due,
        collectedAt: null,
        notes: "Cash on delivery parcel",
      },
      address: addrCheck.address,
      status: "received",
      visitorId,
      customerEmail,
      createdAt: now,
    };
  }

  orders.push(record);
  saveOrders(orders);
  if (user) linkOrderToUser(record, user.email);

  // Only consume the first-order discount after payment for UPI (Wait: or consume once order created so one user can't open 10 discounted orders? Consume on COD/online; for UPI consume on order creation OR on approval. Consuming on order creation prevents abuse.)
  if (!visitors.hasOrderedIds.includes(visitorId)) {
    visitors.hasOrderedIds.push(visitorId);
    saveVisitors(visitors);
  }

  if (record.customerEmail) {
    sendOrderEmail(record).catch((err) =>
      console.error("Order email failed:", err.message)
    );
  }

  res.status(201).json(sanitizeOrderForCustomer(record));
});

// Submit 12-digit UTR and optional screenshot for a manual UPI order.
app.post("/api/orders/:id/upi-proof", requireUser, (req, res) => {
  const ip = getClientIp(req);
  const orderId = String(req.params.id || "").trim();

  const rateError = checkAndRecordUtrRateLimit(ip, orderId);
  if (rateError) {
    return res.status(429).json({ error: rateError });
  }

  uploadProof.single("screenshot")(req, res, (uploadErr) => {
    if (uploadErr) {
      if (uploadErr.code === "LIMIT_FILE_SIZE") {
        return res.status(400).json({ error: "Screenshot must be 2 MB or smaller." });
      }
      return res.status(400).json({ error: uploadErr.message || "Invalid screenshot upload." });
    }

    const orders = readOrders();
    const order = orders.find((o) => o.id === orderId);
    if (!order) {
      return res.status(404).json({ error: "Order not found." });
    }
    if (String(order.customerEmail || "").toLowerCase() !== req.user.email.toLowerCase()) {
      return res.status(403).json({ error: "You do not have permission to submit payment proof for this order." });
    }
    if (order.payment !== "upi_manual") {
      return res.status(400).json({ error: "This order does not use manual UPI payment." });
    }

    const currentPayStatus = getEffectivePaymentStatus(order);
    if (currentPayStatus !== "PENDING_PAYMENT" && currentPayStatus !== "PAYMENT_REJECTED") {
      if (currentPayStatus === "PAID") {
        return res.status(409).json({ error: "This order is already verified as PAID." });
      }
      return res.status(409).json({ error: "Payment proof is already under verification." });
    }

    const utr = String(req.body.utr || "").replace(/\s+/g, "");
    if (!UTR_RE.test(utr)) {
      return res.status(400).json({ error: "Please enter a valid 12-digit UTR number (digits only)." });
    }

    // Global duplicate UTR check across all other orders (active UTR or history)
    const duplicate = orders.find((o) => {
      if (o.id === order.id) return false;
      const pd = o.paymentDetails || {};
      if (pd.utr === utr) return true;
      if (Array.isArray(pd.utrHistory) && pd.utrHistory.some((h) => h.utr === utr)) return true;
      return false;
    });
    if (duplicate) {
      return res.status(409).json({ error: "This UTR number has already been submitted for another order." });
    }

    // Validate optional screenshot magic bytes and save privately
    let proofMeta = order.paymentDetails?.proof || null;
    if (req.file) {
      const detected = detectImageType(req.file.buffer);
      if (!detected) {
        return res.status(400).json({ error: "Invalid image file. Only genuine JPG or PNG screenshots are accepted." });
      }
      fs.mkdirSync(PROOFS_DIR, { recursive: true });
      const safeFilename = `${order.id}-${Date.now()}-${crypto.randomBytes(6).toString("hex")}.${detected.ext}`;
      const targetPath = path.join(PROOFS_DIR, safeFilename);
      fs.writeFileSync(targetPath, req.file.buffer);

      // Remove old proof file for this order if replaced during resubmission
      if (proofMeta && proofMeta.filename) {
        const oldPath = path.resolve(PROOFS_DIR, path.basename(proofMeta.filename));
        if (oldPath.startsWith(PROOFS_DIR + path.sep) && fs.existsSync(oldPath)) {
          try { fs.unlinkSync(oldPath); } catch {}
        }
      }

      proofMeta = {
        filename: safeFilename,
        mime: detected.mime,
        size: req.file.size,
        uploadedAt: Date.now(),
      };
    }

    const now = Date.now();
    if (!order.paymentDetails) {
      order.paymentDetails = {
        provider: "upi_manual",
        method: "upi",
        methodDetails: "Manual UPI Transfer",
        upiId: UPI_ID,
        payeeName: PAYEE_NAME,
        amount: order.total,
        utrHistory: [],
      };
    }
    if (!Array.isArray(order.paymentDetails.utrHistory)) {
      order.paymentDetails.utrHistory = [];
    }

    // Never mark paid automatically — always enter VERIFICATION_PENDING.
    order.status = "VERIFICATION_PENDING";
    order.paymentStatus = "VERIFICATION_PENDING";
    order.paymentSubmittedAt = now;
    order.rejectionReason = null;
    order.updatedAt = now;
    order.paymentDetails.status = "VERIFICATION_PENDING";
    order.paymentDetails.utr = utr;
    order.paymentDetails.proof = proofMeta;
    order.paymentDetails.submittedAt = now;
    order.paymentDetails.rejectionReason = null;
    order.paymentDetails.utrHistory.push({
      utr,
      submittedAt: now,
      hasProof: Boolean(proofMeta && proofMeta.filename),
    });

    saveOrders(orders);
    res.json(sanitizeOrderForCustomer(order));
  });
});

async function sendOrderEmail(record) {
  if (!record.customerEmail) return;
  const rows = (record.items || [])
    .map(
      (it) =>
        `<tr><td style="padding:4px 0;color:#2B1210;">${it.name} × ${it.qty} <span style="color:#7A5A50;">(${it.shopName})</span></td><td style="padding:4px 0;text-align:right;">₹${((it.price || 0) * (it.qty || 0)).toLocaleString("en-IN")}</td></tr>`
    )
    .join("");

  const isPendingUpi = record.payment === "upi_manual" && record.paymentStatus === "PENDING_PAYMENT";
  const intro = isPendingUpi
    ? "We received your order request. Please complete the UPI payment and submit your 12-digit UTR number in your order page so we can verify and start packing."
    : "Thanks for your order! We'll email you when it's on its way.";
  const subject = isPendingUpi
    ? `Order ${record.id} awaiting UPI payment — Kota Swaad`
    : `Order ${record.id} confirmed — Kota Swaad`;

  const html = `
    <div style="font-family:Georgia,serif;background:#F4E8D0;padding:28px;">
      <div style="max-width:440px;margin:0 auto;background:#FFF9EC;border:1px solid #DFC79B;border-radius:6px;padding:26px;">
        <div style="font-size:20px;font-weight:700;color:#5E1A20;">Kota Swaad</div>
        <p style="color:#2B1210;font-size:14px;">${intro}</p>
        <div style="font-size:16px;font-weight:700;color:#5E1A20;">Order ${record.id}</div>
        <table style="width:100%;border-collapse:collapse;font-size:13px;">${rows}
          <tr><td style="padding-top:10px;font-weight:700;color:#5E1A20;">Total${record.codAdvance ? " (COD advance ₹" + record.codAdvance + ")" : ""}</td><td style="padding-top:10px;text-align:right;font-weight:700;">₹${(record.total || 0).toLocaleString("en-IN")}</td></tr>
        </table>
        <p style="color:#7A5A50;font-size:12px;">Sign in with your email at Kota Swaad to track this order anytime.</p>
      </div>
    </div>`;

  await sendEmail({ to: record.customerEmail, subject, html });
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
  if (ACTIVE_EMAIL_PROVIDER === "none") {
    console.warn("WARNING: Neither SMTP nor RESEND_API_KEY is configured — OTP and order confirmation emails will fail until set in .env.");
  } else {
    console.log(`Email provider: ${ACTIVE_EMAIL_PROVIDER === "resend" ? `Resend API (${OTP_FROM})` : `SMTP (${SMTP_USER})`}`);
  }
  if (manualUpiEnabled()) {
    console.log(`Manual UPI enabled (${PAYEE_NAME} · ${UPI_ID})`);
  } else {
    console.warn("Manual UPI disabled — set UPI_ID and PAYEE_NAME in .env to enable.");
  }
});
