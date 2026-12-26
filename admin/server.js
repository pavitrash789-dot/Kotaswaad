import express from "express";
import crypto from "crypto";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Load .env from project root if present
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
const ADMIN_SESSIONS_FILE = path.join(DATA_DIR, "admin-sessions.json");

// Credentials configuration
const ADMIN_USERNAME = process.env.ADMIN_USERNAME || "admin";
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "";
const ADMIN_PORT = parseInt(process.env.ADMIN_PORT || "4001", 10);
const SESSION_TTL_MS = 12 * 60 * 60 * 1000; // 12 hours

if (!ADMIN_PASSWORD) {
  console.error("ERROR: ADMIN_PASSWORD is not set. Add ADMIN_PASSWORD to your .env file or environment variables.");
  process.exit(1);
}

// ---- Tiny JSON storage ----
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

function getOrders() {
  return readJson(ORDERS_FILE, []);
}

function saveOrders(orders) {
  writeJson(ORDERS_FILE, orders);
}

function getAdminSessions() {
  return readJson(ADMIN_SESSIONS_FILE, []);
}

function saveAdminSessions(sessions) {
  writeJson(ADMIN_SESSIONS_FILE, sessions);
}

// Rate-limiting for brute force protection
const loginAttempts = new Map(); // ip -> { count, lockedUntil }

function checkRateLimit(ip) {
  const now = Date.now();
  const attempt = loginAttempts.get(ip);
  if (attempt && attempt.lockedUntil > now) {
    const minutesLeft = Math.ceil((attempt.lockedUntil - now) / 60000);
    return `Too many failed attempts. Account locked for this IP. Try again in ${minutesLeft} minute${minutesLeft > 1 ? "s" : ""}.`;
  }
  return null;
}

function recordFailedLogin(ip) {
  const now = Date.now();
  const attempt = loginAttempts.get(ip) || { count: 0, lockedUntil: 0 };
  attempt.count += 1;
  if (attempt.count >= 5) {
    attempt.lockedUntil = now + 15 * 60 * 1000; // 15-minute lock
    attempt.count = 0;
  }
  loginAttempts.set(ip, attempt);
}

function resetFailedLogin(ip) {
  loginAttempts.delete(ip);
}

// Timing-safe string comparison
function timingSafeCompare(a, b) {
  const bufA = Buffer.from(String(a || ""));
  const bufB = Buffer.from(String(b || ""));
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function readCookie(req, name) {
  const cookie = req.headers.cookie || "";
  const match = cookie.match(new RegExp(`${name}=([^;]+)`));
  return match ? match[1] : null;
}

// Auth verification helper
function getAdminSession(req) {
  const token = readCookie(req, "ks_admin_token") ||
    (req.headers.authorization && req.headers.authorization.startsWith("Bearer ")
      ? req.headers.authorization.slice(7)
      : null);

  if (!token) return null;

  const sessions = getAdminSessions();
  const session = sessions.find((s) => s.token === token);
  if (!session) return null;

  if (Date.now() - session.createdAt > SESSION_TTL_MS) {
    const idx = sessions.indexOf(session);
    if (idx !== -1) sessions.splice(idx, 1);
    saveAdminSessions(sessions);
    return null;
  }

  return session;
}

function requireAdmin(req, res, next) {
  const session = getAdminSession(req);
  if (!session) {
    return res.status(401).json({ error: "Unauthorized. Admin credentials required." });
  }
  req.admin = session;
  next();
}

const app = express();
app.use(express.json());

// Security headers
app.use((_req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("Referrer-Policy", "same-origin");
  next();
});

// ---- Auth Endpoints ----

// POST /api/login { username, password }
app.post("/api/login", (req, res) => {
  const clientIp = req.headers["x-forwarded-for"] || req.socket.remoteAddress || "unknown";
  const rateLimitError = checkRateLimit(clientIp);
  if (rateLimitError) {
    return res.status(429).json({ error: rateLimitError });
  }

  const username = String(req.body.username || req.body.id || "").trim();
  const password = String(req.body.password || "").trim();

  if (!username || !password) {
    return res.status(400).json({ error: "Both Admin ID and Password are required." });
  }

  const userMatch = timingSafeCompare(username, ADMIN_USERNAME);
  const passMatch = timingSafeCompare(password, ADMIN_PASSWORD);

  if (!userMatch || !passMatch) {
    recordFailedLogin(clientIp);
    return res.status(401).json({ error: "Invalid Admin ID or Password." });
  }

  resetFailedLogin(clientIp);

  const token = crypto.randomBytes(32).toString("hex");
  const sessions = getAdminSessions();
  sessions.push({
    token,
    username: ADMIN_USERNAME,
    createdAt: Date.now(),
    ip: clientIp,
  });

  // Limit stored sessions
  if (sessions.length > 500) sessions.splice(0, sessions.length - 500);
  saveAdminSessions(sessions);

  res.setHeader(
    "Set-Cookie",
    `ks_admin_token=${token}; Path=/; Max-Age=${Math.floor(SESSION_TTL_MS / 1000)}; SameSite=Lax; HttpOnly`
  );

  res.json({
    ok: true,
    user: { username: ADMIN_USERNAME },
    token,
  });
});

// POST /api/logout
app.post("/api/logout", (req, res) => {
  const token = readCookie(req, "ks_admin_token") ||
    (req.headers.authorization && req.headers.authorization.startsWith("Bearer ")
      ? req.headers.authorization.slice(7)
      : null);

  if (token) {
    const sessions = getAdminSessions();
    const idx = sessions.findIndex((s) => s.token === token);
    if (idx !== -1) {
      sessions.splice(idx, 1);
      saveAdminSessions(sessions);
    }
  }

  res.setHeader("Set-Cookie", "ks_admin_token=; Path=/; Max-Age=0; SameSite=Lax; HttpOnly");
  res.json({ ok: true });
});

// GET /api/me
app.get("/api/me", (req, res) => {
  const session = getAdminSession(req);
  if (!session) {
    return res.json({ authenticated: false });
  }
  res.json({
    authenticated: true,
    username: session.username || ADMIN_USERNAME,
  });
});

// ---- Orders Management Endpoints ----

function getOrderPaymentStatus(o) {
  if (o.paymentStatus) return o.paymentStatus;
  const pd = o.paymentDetails || {};
  if (o.payment === "upi_manual" || pd.provider === "upi_manual") return pd.status || "PENDING_PAYMENT";
  if (o.payment === "cod" || pd.provider === "cod") {
    return pd.status === "collected" || o.status === "delivered" ? "collected" : "due_on_delivery";
  }
  return pd.status || "captured";
}

function getProvider(o) {
  const pd = o.paymentDetails || {};
  if (o.payment === "upi_manual" || pd.provider === "upi_manual") return "upi_manual";
  if (o.payment === "cod" || pd.provider === "cod") return "cod";
  return "razorpay";
}

// GET /api/stats
app.get("/api/stats", requireAdmin, (_req, res) => {
  const orders = getOrders();
  const totalOrders = orders.length;
  let totalRevenue = 0;

  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();

  let todayRevenue = 0;
  let todayOrders = 0;
  let onlineRevenue = 0;
  let upiManualRevenue = 0;
  let upiPendingCount = 0;
  let upiPendingAmount = 0;
  let upiTransactions = 0;
  let codTotal = 0;
  let codCollected = 0;
  let onlineTransactions = 0;
  let codTransactions = 0;

  const statusCounts = {
    PENDING_PAYMENT: 0,
    VERIFICATION_PENDING: 0,
    PAYMENT_REJECTED: 0,
    PAID: 0,
    received: 0,
    preparing: 0,
    dispatched: 0,
    delivered: 0,
    cancelled: 0,
  };

  const paymentCounts = {
    online: 0,
    upi_manual: 0,
    cod: 0,
  };

  for (const o of orders) {
    const st = o.status || "received";
    statusCounts[st] = (statusCounts[st] || 0) + 1;

    const provider = getProvider(o);
    const pStatus = getOrderPaymentStatus(o);
    const pd = o.paymentDetails || {};

    if (o.createdAt >= startOfToday) {
      todayOrders += 1;
    }

    if (provider === "upi_manual") {
      paymentCounts.upi_manual += 1;
      if (pStatus === "PAID") {
        upiTransactions += 1;
        upiManualRevenue += o.total || 0;
        totalRevenue += o.total || 0;
        if (o.createdAt >= startOfToday) todayRevenue += o.total || 0;
      } else if (pStatus === "VERIFICATION_PENDING") {
        upiPendingCount += 1;
        upiPendingAmount += o.total || 0;
      }
    } else if (provider === "cod") {
      paymentCounts.cod += 1;
      codTransactions += 1;
      codTotal += o.total || 0;
      totalRevenue += o.total || 0;
      if (o.createdAt >= startOfToday) todayRevenue += o.total || 0;
      if (pd.status === "collected" || o.status === "delivered") {
        codCollected += o.total || 0;
      } else {
        codCollected += o.codAdvance || pd.advanceDeposit || 0;
      }
    } else {
      paymentCounts.online += 1;
      onlineTransactions += 1;
      const amt = pd.amount || o.total || 0;
      onlineRevenue += amt;
      totalRevenue += amt;
      if (o.createdAt >= startOfToday) todayRevenue += amt;
    }
  }

  const aov = totalOrders > 0 ? Math.round(totalRevenue / totalOrders) : 0;

  res.json({
    totalOrders,
    totalRevenue,
    todayRevenue,
    todayOrders,
    onlineRevenue,
    upiManualRevenue,
    upiPendingCount,
    upiPendingAmount,
    upiTransactions,
    codTotal,
    codCollected,
    onlineTransactions,
    codTransactions,
    averageOrderValue: aov,
    statusCounts,
    paymentCounts,
  });
});

// GET /api/payments/pending-upi — queue of manual UPI payments awaiting verification
app.get("/api/payments/pending-upi", requireAdmin, (_req, res) => {
  const orders = getOrders();
  const pending = orders
    .filter((o) => getProvider(o) === "upi_manual" && getOrderPaymentStatus(o) === "VERIFICATION_PENDING")
    .sort((a, b) => (a.paymentDetails?.submittedAt || a.createdAt || 0) - (b.paymentDetails?.submittedAt || b.createdAt || 0))
    .map((o) => {
      const pd = o.paymentDetails || {};
      return {
        orderId: o.id,
        amount: o.total || 0,
        status: getOrderPaymentStatus(o),
        utr: pd.utr || "",
        submittedAt: pd.submittedAt || o.paymentSubmittedAt || o.updatedAt || o.createdAt,
        createdAt: o.createdAt,
        upiId: pd.upiId || process.env.UPI_ID || "",
        hasProof: Boolean(pd.proof && pd.proof.filename),
        proofUrl: pd.proof && pd.proof.filename ? `/api/payments/proof/${encodeURIComponent(o.id)}` : null,
        proofMime: pd.proof?.mime || null,
        proofSize: pd.proof?.size || null,
        customerName: o.address?.fullName || "Customer",
        customerMobile: o.address?.mobile || "",
        customerEmail: o.customerEmail || o.address?.email || "",
        itemsCount: (o.items || []).reduce((sum, it) => sum + (it.qty || 1), 0),
        items: o.items || [],
        attemptCount: Array.isArray(pd.utrHistory) ? pd.utrHistory.length : 1,
      };
    });

  res.json({ pending, count: pending.length });
});

// GET /api/payments/proof/:orderId — private admin-only screenshot download/preview
app.get("/api/payments/proof/:orderId", requireAdmin, (req, res) => {
  const orders = getOrders();
  const order = orders.find((o) => o.id === req.params.orderId);
  if (!order) return res.status(404).json({ error: "Order not found." });

  const proof = order.paymentDetails?.proof;
  if (!proof || !proof.filename) {
    return res.status(404).json({ error: "No screenshot uploaded for this order." });
  }

  const resolved = path.resolve(PROOFS_DIR, path.basename(proof.filename));
  if (!resolved.startsWith(PROOFS_DIR + path.sep) || !fs.existsSync(resolved)) {
    return res.status(404).json({ error: "Screenshot file not found." });
  }

  res.setHeader("Content-Type", proof.mime === "image/png" ? "image/png" : "image/jpeg");
  res.setHeader("Cache-Control", "private, no-store");
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.sendFile(resolved);
});

// POST /api/orders/:id/upi/approve — admin approves manual UPI payment -> PAID
app.post("/api/orders/:id/upi/approve", requireAdmin, (req, res) => {
  const orders = getOrders();
  const order = orders.find((o) => o.id === req.params.id);
  if (!order) return res.status(404).json({ error: "Order not found." });
  if (getProvider(order) !== "upi_manual") {
    return res.status(400).json({ error: "This order does not use manual UPI payment." });
  }
  const currentStatus = getOrderPaymentStatus(order);
  if (currentStatus !== "VERIFICATION_PENDING") {
    return res.status(409).json({
      error: `Cannot approve order while payment status is ${currentStatus}. Only VERIFICATION_PENDING orders can be approved.`,
    });
  }

  const now = Date.now();
  const verifier = req.admin.username || ADMIN_USERNAME;
  order.status = "PAID";
  order.paymentStatus = "PAID";
  order.verifiedBy = verifier;
  order.verifiedAt = now;
  order.rejectionReason = null;
  order.updatedAt = now;

  if (!order.paymentDetails) order.paymentDetails = { provider: "upi_manual" };
  order.paymentDetails.status = "PAID";
  order.paymentDetails.verifiedBy = verifier;
  order.paymentDetails.verifiedAt = now;
  order.paymentDetails.paidAt = now;
  order.paymentDetails.rejectionReason = null;
  if (req.body.notes !== undefined) {
    order.paymentDetails.notes = String(req.body.notes).trim().slice(0, 300);
  }

  saveOrders(orders);
  res.json({ ok: true, order });
});

// POST /api/orders/:id/upi/reject — admin rejects manual UPI payment with required reason
app.post("/api/orders/:id/upi/reject", requireAdmin, (req, res) => {
  const reason = String(req.body.reason || "").trim();
  if (reason.length < 3) {
    return res.status(400).json({ error: "Please provide a clear rejection reason (at least 3 characters)." });
  }
  if (reason.length > 400) {
    return res.status(400).json({ error: "Rejection reason must be 400 characters or less." });
  }

  const orders = getOrders();
  const order = orders.find((o) => o.id === req.params.id);
  if (!order) return res.status(404).json({ error: "Order not found." });
  if (getProvider(order) !== "upi_manual") {
    return res.status(400).json({ error: "This order does not use manual UPI payment." });
  }
  const currentStatus = getOrderPaymentStatus(order);
  if (currentStatus !== "VERIFICATION_PENDING") {
    return res.status(409).json({
      error: `Cannot reject order while payment status is ${currentStatus}. Only VERIFICATION_PENDING orders can be rejected.`,
    });
  }

  const now = Date.now();
  const verifier = req.admin.username || ADMIN_USERNAME;
  order.status = "PAYMENT_REJECTED";
  order.paymentStatus = "PAYMENT_REJECTED";
  order.rejectionReason = reason;
  order.verifiedBy = verifier;
  order.verifiedAt = now;
  order.updatedAt = now;

  if (!order.paymentDetails) order.paymentDetails = { provider: "upi_manual" };
  order.paymentDetails.status = "PAYMENT_REJECTED";
  order.paymentDetails.rejectionReason = reason;
  order.paymentDetails.verifiedBy = verifier;
  order.paymentDetails.verifiedAt = now;

  saveOrders(orders);
  res.json({ ok: true, order });
});

// GET /api/payments
app.get("/api/payments", requireAdmin, (req, res) => {
  const orders = getOrders();
  const { provider, status, search } = req.query;

  let payments = orders.map((o) => {
    const pd = o.paymentDetails || {};
    const prov = getProvider(o);
    const pStatus = getOrderPaymentStatus(o);
    const isCod = prov === "cod";
    const isUpi = prov === "upi_manual";

    const paymentId = isUpi
      ? (pd.utr ? `UTR_${pd.utr}` : `UPI_${o.id}`)
      : pd.razorpayPaymentId || `COD_${o.id}`;

    const paidAmount = isUpi
      ? (pStatus === "PAID" ? (o.total || 0) : 0)
      : isCod
      ? (pStatus === "collected" ? (o.total || 0) : (o.codAdvance || pd.advanceDeposit || 0))
      : (pd.amount || o.total || 0);

    const balanceDue = isUpi
      ? (pStatus === "PAID" ? 0 : (o.total || 0))
      : isCod
      ? (pStatus === "collected" ? 0 : (o.codDueOnDelivery || pd.dueOnDelivery || (o.total || 0) - paidAmount))
      : 0;

    return {
      paymentId,
      orderId: o.id,
      provider: prov,
      providerLabel: isUpi ? "Manual UPI" : isCod ? "Cash on Delivery" : "Razorpay Online",
      method: pd.method || (isCod ? "cash" : isUpi ? "upi" : "online"),
      methodDetails: isUpi
        ? (pd.utr ? `UPI · UTR ${pd.utr}` : "Manual UPI (Awaiting UTR)")
        : pd.methodDetails || (isCod ? "Cash on Delivery (30% Adv)" : "Online Gateway (Razorpay)"),
      amount: o.total || 0,
      paidAmount,
      balanceDue,
      status: pStatus,
      utr: pd.utr || null,
      hasProof: Boolean(pd.proof && pd.proof.filename),
      proofUrl: pd.proof && pd.proof.filename ? `/api/payments/proof/${encodeURIComponent(o.id)}` : null,
      rejectionReason: pd.rejectionReason || o.rejectionReason || null,
      verifiedBy: pd.verifiedBy || o.verifiedBy || null,
      verifiedAt: pd.verifiedAt || o.verifiedAt || null,
      submittedAt: pd.submittedAt || o.paymentSubmittedAt || null,
      date: pd.submittedAt || pd.paidAt || o.createdAt,
      collectedAt: pd.collectedAt || (o.status === "delivered" ? o.updatedAt : null),
      razorpayOrderId: pd.razorpayOrderId || null,
      fee: pd.fee || 0,
      tax: pd.tax || 0,
      netSettlement: paidAmount - (pd.fee || 0) - (pd.tax || 0),
      customerName: o.address?.fullName || "Guest Customer",
      customerMobile: o.address?.mobile || "",
      customerEmail: o.customerEmail || o.address?.email || "",
      notes: pd.notes || o.adminNotes || "",
      referenceId: pd.referenceId || pd.utr || null,
      deliveryStatus: o.status || "received",
    };
  });

  if (provider && provider !== "all") {
    payments = payments.filter((p) => p.provider === provider);
  }

  if (status && status !== "all") {
    payments = payments.filter((p) => p.status === status);
  }

  if (search && search.trim()) {
    const q = search.trim().toLowerCase();
    payments = payments.filter((p) =>
      String(p.paymentId || "").toLowerCase().includes(q) ||
      String(p.orderId || "").toLowerCase().includes(q) ||
      String(p.utr || "").toLowerCase().includes(q) ||
      String(p.customerName || "").toLowerCase().includes(q) ||
      String(p.customerMobile || "").toLowerCase().includes(q) ||
      String(p.customerEmail || "").toLowerCase().includes(q) ||
      String(p.methodDetails || "").toLowerCase().includes(q)
    );
  }

  payments.sort((a, b) => (b.date || 0) - (a.date || 0));
  res.json({ payments });
});

// PATCH /api/orders/:id/payment { status, notes, referenceId }
app.patch("/api/orders/:id/payment", requireAdmin, (req, res) => {
  const orders = getOrders();
  const order = orders.find((o) => o.id === req.params.id);
  if (!order) return res.status(404).json({ error: "Order not found" });

  if (getProvider(order) === "upi_manual") {
    return res.status(400).json({
      error: "Use the dedicated UPI approve/reject endpoints to verify manual UPI payments.",
    });
  }

  if (!order.paymentDetails) {
    order.paymentDetails = { provider: order.payment || "cod" };
  }

  if (req.body.status) order.paymentDetails.status = req.body.status;
  if (req.body.status === "collected") {
    order.paymentDetails.collectedAt = Date.now();
    order.paymentStatus = "PAID";
  }
  if (req.body.referenceId !== undefined) order.paymentDetails.referenceId = String(req.body.referenceId).trim();
  if (req.body.notes !== undefined) order.paymentDetails.notes = String(req.body.notes).trim();

  saveOrders(orders);
  res.json({ ok: true, order });
});

// GET /api/payments/export (CSV export of payments ledger)
app.get("/api/payments/export", requireAdmin, (_req, res) => {
  const orders = getOrders().sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));

  const headers = [
    "Payment ID", "Order ID", "Date", "Customer Name", "Mobile", "Email",
    "Provider", "Payment Method", "Method Details", "UTR", "Total Amount (INR)",
    "Paid Amount (INR)", "Balance Due (INR)", "Payment Status", "Verified By",
    "Verified At", "Rejection Reason", "Gateway Fee (INR)", "Net Settlement (INR)", "Reference / Notes"
  ];

  const escapeCsv = (val) => `"${String(val ?? "").replace(/"/g, '""')}"`;
  const rows = [headers.join(",")];

  for (const o of orders) {
    const pd = o.paymentDetails || {};
    const prov = getProvider(o);
    const pStatus = getOrderPaymentStatus(o);
    const isCod = prov === "cod";
    const isUpi = prov === "upi_manual";

    const paymentId = isUpi
      ? (pd.utr ? `UTR_${pd.utr}` : `UPI_${o.id}`)
      : pd.razorpayPaymentId || `COD_${o.id}`;
    const paidAmount = isUpi
      ? (pStatus === "PAID" ? (o.total || 0) : 0)
      : isCod
      ? (pStatus === "collected" ? (o.total || 0) : (o.codAdvance || pd.advanceDeposit || 0))
      : (pd.amount || o.total || 0);
    const balanceDue = isUpi
      ? (pStatus === "PAID" ? 0 : (o.total || 0))
      : isCod
      ? (pStatus === "collected" ? 0 : (o.codDueOnDelivery || pd.dueOnDelivery || (o.total || 0) - paidAmount))
      : 0;

    const dateStr = pd.submittedAt || pd.paidAt || o.createdAt ? new Date(pd.submittedAt || pd.paidAt || o.createdAt).toISOString().replace("T", " ").slice(0, 19) : "";
    const verifiedAtStr = pd.verifiedAt ? new Date(pd.verifiedAt).toISOString().replace("T", " ").slice(0, 19) : "";

    rows.push([
      escapeCsv(paymentId),
      escapeCsv(o.id),
      escapeCsv(dateStr),
      escapeCsv(o.address?.fullName || "Guest Customer"),
      escapeCsv(o.address?.mobile || ""),
      escapeCsv(o.customerEmail || o.address?.email || ""),
      escapeCsv(isUpi ? "Manual UPI" : isCod ? "Cash on Delivery" : "Razorpay"),
      escapeCsv(pd.method || (isCod ? "cash" : isUpi ? "upi" : "online")),
      escapeCsv(pd.methodDetails || (isCod ? "Cash on Delivery" : isUpi ? "Manual UPI Transfer" : "Online Gateway")),
      escapeCsv(pd.utr || ""),
      o.total || 0,
      paidAmount,
      balanceDue,
      escapeCsv(pStatus),
      escapeCsv(pd.verifiedBy || o.verifiedBy || ""),
      escapeCsv(verifiedAtStr),
      escapeCsv(pd.rejectionReason || o.rejectionReason || ""),
      pd.fee || 0,
      paidAmount - (pd.fee || 0),
      escapeCsv(pd.notes || pd.referenceId || "")
    ].join(","));
  }

  const csvContent = rows.join("\r\n");
  const filename = `kota_swaad_payments_ledger_${new Date().toISOString().slice(0, 10)}.csv`;

  res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);
  res.setHeader("Content-Type", "text/csv; charset=utf-8");
  res.send(csvContent);
});

// GET /api/orders?status=...&search=...&payment=...&sort=...
app.get("/api/orders", requireAdmin, (req, res) => {
  let list = getOrders();
  const { status, search, payment, sort } = req.query;

  if (status && status !== "all") {
    list = list.filter((o) => (o.status || "received") === status);
  }

  if (payment && payment !== "all") {
    list = list.filter((o) => getProvider(o) === payment);
  }

  if (search && search.trim()) {
    const q = search.trim().toLowerCase();
    list = list.filter((o) => {
      const idMatch = String(o.id || "").toLowerCase().includes(q);
      const utrMatch = String(o.paymentDetails?.utr || "").toLowerCase().includes(q);
      const nameMatch = String(o.address?.fullName || "").toLowerCase().includes(q);
      const phoneMatch = String(o.address?.mobile || "").toLowerCase().includes(q);
      const emailMatch = String(o.customerEmail || o.address?.email || "").toLowerCase().includes(q);
      const cityMatch = String(o.address?.city || "").toLowerCase().includes(q);
      const pinMatch = String(o.address?.pincode || "").toLowerCase().includes(q);
      const itemMatch = (o.items || []).some((it) =>
        String(it.name || "").toLowerCase().includes(q) ||
        String(it.shopName || "").toLowerCase().includes(q)
      );
      return idMatch || utrMatch || nameMatch || phoneMatch || emailMatch || cityMatch || pinMatch || itemMatch;
    });
  }

  if (sort === "oldest") {
    list.sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0));
  } else if (sort === "amount_high") {
    list.sort((a, b) => (b.total || 0) - (a.total || 0));
  } else if (sort === "amount_low") {
    list.sort((a, b) => (a.total || 0) - (b.total || 0));
  } else {
    list.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
  }

  res.json({ orders: list });
});

// PATCH /api/orders/:id/status { status }
app.patch("/api/orders/:id/status", requireAdmin, (req, res) => {
  const allowedFulfillment = ["received", "preparing", "dispatched", "delivered", "cancelled"];
  const rawStatus = String(req.body.status || "").trim();
  const normalized = allowedFulfillment.includes(rawStatus.toLowerCase()) ? rawStatus.toLowerCase() : rawStatus;

  if (!allowedFulfillment.includes(normalized)) {
    return res.status(400).json({ error: `Invalid status. Must be one of: ${allowedFulfillment.join(", ")}` });
  }

  const orders = getOrders();
  const order = orders.find((o) => o.id === req.params.id);
  if (!order) {
    return res.status(404).json({ error: "Order not found" });
  }

  // Prevent fulfilling an unpaid manual UPI order before admin approves it.
  if (
    getProvider(order) === "upi_manual" &&
    getOrderPaymentStatus(order) !== "PAID" &&
    normalized !== "cancelled"
  ) {
    return res.status(409).json({
      error: "Approve the manual UPI payment before moving this order into preparation or dispatch.",
    });
  }

  order.status = normalized;
  order.updatedAt = Date.now();
  if (req.body.trackingNumber) {
    order.trackingNumber = String(req.body.trackingNumber).trim();
  }
  if (req.body.notes !== undefined) {
    order.adminNotes = String(req.body.notes).trim();
  }

  saveOrders(orders);
  res.json({ ok: true, order });
});

// DELETE /api/orders/:id
app.delete("/api/orders/:id", requireAdmin, (req, res) => {
  const orders = getOrders();
  const idx = orders.findIndex((o) => o.id === req.params.id);
  if (idx === -1) {
    return res.status(404).json({ error: "Order not found" });
  }

  const deleted = orders.splice(idx, 1)[0];
  saveOrders(orders);
  res.json({ ok: true, deletedId: deleted.id });
});

// GET /api/orders/export (CSV export)
app.get("/api/orders/export", requireAdmin, (_req, res) => {
  const orders = getOrders().sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));

  const headers = [
    "Order ID", "Date", "Customer Name", "Mobile", "Email",
    "Address", "City", "State", "Pincode",
    "Items Summary", "Items Count", "Subtotal (INR)", "Delivery Fee (INR)", "Discount (INR)", "Total (INR)",
    "Payment Mode", "Status"
  ];

  const escapeCsv = (val) => {
    const s = String(val ?? "").replace(/"/g, '""');
    return `"${s}"`;
  };

  const rows = [headers.join(",")];

  for (const o of orders) {
    const itemsSummary = (o.items || []).map((it) => `${it.name} x${it.qty} (${it.shopName})`).join("; ");
    const itemsCount = (o.items || []).reduce((sum, it) => sum + (it.qty || 1), 0);
    const fullAddr = [o.address?.flat, o.address?.area, o.address?.landmark].filter(Boolean).join(", ");
    const dateStr = o.createdAt ? new Date(o.createdAt).toISOString().replace("T", " ").slice(0, 19) : "";

    rows.push([
      escapeCsv(o.id),
      escapeCsv(dateStr),
      escapeCsv(o.address?.fullName || "Guest Customer"),
      escapeCsv(o.address?.mobile || ""),
      escapeCsv(o.customerEmail || o.address?.email || ""),
      escapeCsv(fullAddr),
      escapeCsv(o.address?.city || ""),
      escapeCsv(o.address?.state || ""),
      escapeCsv(o.address?.pincode || ""),
      escapeCsv(itemsSummary),
      itemsCount,
      o.subtotal || 0,
      o.deliveryFee || 0,
      o.discount || 0,
      o.total || 0,
      escapeCsv(o.payment || "online"),
      escapeCsv(o.status || "received"),
    ].join(","));
  }

  const csvContent = rows.join("\r\n");
  const filename = `kota_swaad_orders_${new Date().toISOString().slice(0, 10)}.csv`;

  res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);
  res.setHeader("Content-Type", "text/csv; charset=utf-8");
  res.send(csvContent);
});

// ---- Static Admin Frontend ----
const PUBLIC_DIR = path.join(__dirname, "public");
app.use(express.static(PUBLIC_DIR));

app.get("*", (req, res) => {
  if (req.path.startsWith("/api/")) {
    return res.status(404).json({ error: "Endpoint not found" });
  }
  res.sendFile(path.join(PUBLIC_DIR, "index.html"));
});

app.listen(ADMIN_PORT, () => {
  console.log(`====================================================`);
  console.log(`  🛡️  KOTA SWAAD ADMIN BACKEND WEBSITE IS RUNNING`);
  console.log(`  👉  Access URL : http://localhost:${ADMIN_PORT}`);
  console.log(`  🔑  Admin ID   : ${ADMIN_USERNAME}`);
  console.log(`  🔒  Protected with credential hashing & sessions`);
  console.log(`====================================================`);
});
