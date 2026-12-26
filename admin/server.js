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

// GET /api/stats
app.get("/api/stats", requireAdmin, (_req, res) => {
  const orders = getOrders();
  const totalOrders = orders.length;
  const totalRevenue = orders.reduce((sum, o) => sum + (o.total || 0), 0);

  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();

  let todayRevenue = 0;
  let todayOrders = 0;
  let onlineRevenue = 0;
  let codTotal = 0;
  let codCollected = 0;
  let onlineTransactions = 0;
  let codTransactions = 0;

  const statusCounts = {
    received: 0,
    preparing: 0,
    dispatched: 0,
    delivered: 0,
    cancelled: 0,
  };

  const paymentCounts = {
    online: 0,
    cod: 0,
  };

  for (const o of orders) {
    if (o.createdAt >= startOfToday) {
      todayRevenue += o.total || 0;
      todayOrders += 1;
    }

    const st = o.status || "received";
    statusCounts[st] = (statusCounts[st] || 0) + 1;

    const pd = o.paymentDetails || {};
    const isCod = o.payment === "cod" || pd.provider === "cod";

    if (isCod) {
      paymentCounts.cod += 1;
      codTransactions += 1;
      codTotal += o.total || 0;
      if (pd.status === "collected" || o.status === "delivered") {
        codCollected += o.total || 0;
      } else {
        codCollected += o.codAdvance || pd.advanceDeposit || 0;
      }
    } else {
      paymentCounts.online += 1;
      onlineTransactions += 1;
      onlineRevenue += pd.amount || o.total || 0;
    }
  }

  const aov = totalOrders > 0 ? Math.round(totalRevenue / totalOrders) : 0;

  res.json({
    totalOrders,
    totalRevenue,
    todayRevenue,
    todayOrders,
    onlineRevenue,
    codTotal,
    codCollected,
    onlineTransactions,
    codTransactions,
    averageOrderValue: aov,
    statusCounts,
    paymentCounts,
  });
});

// GET /api/payments
app.get("/api/payments", requireAdmin, (req, res) => {
  const orders = getOrders();
  const { provider, status, search } = req.query;

  let payments = orders.map((o) => {
    const pd = o.paymentDetails || {};
    const isCod = o.payment === "cod" || pd.provider === "cod";
    const paymentId = pd.razorpayPaymentId || `COD_${o.id}`;
    const paidAmount = isCod
      ? (pd.status === "collected" || o.status === "delivered" ? (o.total || 0) : (o.codAdvance || pd.advanceDeposit || 0))
      : (pd.amount || o.total || 0);

    const balanceDue = isCod
      ? (pd.status === "collected" || o.status === "delivered" ? 0 : (o.codDueOnDelivery || pd.dueOnDelivery || (o.total || 0) - paidAmount))
      : 0;

    let pStatus = "captured";
    if (isCod) {
      pStatus = pd.status === "collected" || o.status === "delivered" ? "collected" : "due_on_delivery";
    } else if (pd.status) {
      pStatus = pd.status;
    }

    return {
      paymentId,
      orderId: o.id,
      provider: isCod ? "cod" : "razorpay",
      providerLabel: isCod ? "Cash on Delivery" : "Razorpay Online",
      method: pd.method || (isCod ? "cash" : "online"),
      methodDetails: pd.methodDetails || (isCod ? "Cash on Delivery (30% Adv)" : "Online Gateway (Razorpay)"),
      amount: o.total || 0,
      paidAmount,
      balanceDue,
      status: pStatus,
      date: pd.paidAt || o.createdAt,
      collectedAt: pd.collectedAt || (o.status === "delivered" ? o.updatedAt : null),
      razorpayOrderId: pd.razorpayOrderId || null,
      fee: pd.fee || 0,
      tax: pd.tax || 0,
      netSettlement: (pd.amount || o.total || 0) - (pd.fee || 0) - (pd.tax || 0),
      customerName: o.address?.fullName || "Guest Customer",
      customerMobile: o.address?.mobile || "",
      customerEmail: o.customerEmail || o.address?.email || "",
      notes: pd.notes || o.adminNotes || "",
      referenceId: pd.referenceId || null,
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
      String(p.customerName || "").toLowerCase().includes(q) ||
      String(p.customerMobile || "").toLowerCase().includes(q) ||
      String(p.customerEmail || "").toLowerCase().includes(q) ||
      String(p.methodDetails || "").toLowerCase().includes(q)
    );
  }

  // Newest first
  payments.sort((a, b) => (b.date || 0) - (a.date || 0));

  res.json({ payments });
});

// PATCH /api/orders/:id/payment { status, notes, referenceId }
app.patch("/api/orders/:id/payment", requireAdmin, (req, res) => {
  const orders = getOrders();
  const order = orders.find((o) => o.id === req.params.id);
  if (!order) return res.status(404).json({ error: "Order not found" });

  if (!order.paymentDetails) {
    order.paymentDetails = { provider: order.payment || "cod" };
  }

  if (req.body.status) order.paymentDetails.status = req.body.status;
  if (req.body.status === "collected") order.paymentDetails.collectedAt = Date.now();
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
    "Provider", "Payment Method", "Method Details", "Total Amount (INR)",
    "Paid Amount (INR)", "Balance Due (INR)", "Payment Status",
    "Gateway Fee (INR)", "Net Settlement (INR)", "Reference / Notes"
  ];

  const escapeCsv = (val) => `"${String(val ?? "").replace(/"/g, '""')}"`;
  const rows = [headers.join(",")];

  for (const o of orders) {
    const pd = o.paymentDetails || {};
    const isCod = o.payment === "cod" || pd.provider === "cod";
    const paymentId = pd.razorpayPaymentId || `COD_${o.id}`;
    const paidAmount = isCod
      ? (pd.status === "collected" || o.status === "delivered" ? (o.total || 0) : (o.codAdvance || pd.advanceDeposit || 0))
      : (pd.amount || o.total || 0);

    const balanceDue = isCod
      ? (pd.status === "collected" || o.status === "delivered" ? 0 : (o.codDueOnDelivery || pd.dueOnDelivery || (o.total || 0) - paidAmount))
      : 0;

    const pStatus = isCod
      ? (pd.status === "collected" || o.status === "delivered" ? "Collected" : "Due on Delivery")
      : (pd.status || "Captured");

    const dateStr = pd.paidAt || o.createdAt ? new Date(pd.paidAt || o.createdAt).toISOString().replace("T", " ").slice(0, 19) : "";

    rows.push([
      escapeCsv(paymentId),
      escapeCsv(o.id),
      escapeCsv(dateStr),
      escapeCsv(o.address?.fullName || "Guest Customer"),
      escapeCsv(o.address?.mobile || ""),
      escapeCsv(o.customerEmail || o.address?.email || ""),
      escapeCsv(isCod ? "Cash on Delivery" : "Razorpay"),
      escapeCsv(pd.method || (isCod ? "cash" : "online")),
      escapeCsv(pd.methodDetails || (isCod ? "Cash on Delivery" : "Online Gateway")),
      o.total || 0,
      paidAmount,
      balanceDue,
      escapeCsv(pStatus),
      pd.fee || 0,
      (pd.amount || o.total || 0) - (pd.fee || 0),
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

  // Filter by status
  if (status && status !== "all") {
    list = list.filter((o) => (o.status || "received") === status);
  }

  // Filter by payment method
  if (payment && payment !== "all") {
    if (payment === "cod") {
      list = list.filter((o) => o.payment === "cod");
    } else if (payment === "online") {
      list = list.filter((o) => o.payment !== "cod");
    }
  }

  // Search filter
  if (search && search.trim()) {
    const q = search.trim().toLowerCase();
    list = list.filter((o) => {
      const idMatch = String(o.id || "").toLowerCase().includes(q);
      const nameMatch = String(o.address?.fullName || "").toLowerCase().includes(q);
      const phoneMatch = String(o.address?.mobile || "").toLowerCase().includes(q);
      const emailMatch = String(o.customerEmail || o.address?.email || "").toLowerCase().includes(q);
      const cityMatch = String(o.address?.city || "").toLowerCase().includes(q);
      const pinMatch = String(o.address?.pincode || "").toLowerCase().includes(q);
      const itemMatch = (o.items || []).some((it) =>
        String(it.name || "").toLowerCase().includes(q) ||
        String(it.shopName || "").toLowerCase().includes(q)
      );
      return idMatch || nameMatch || phoneMatch || emailMatch || cityMatch || pinMatch || itemMatch;
    });
  }

  // Sorting
  if (sort === "oldest") {
    list.sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0));
  } else if (sort === "amount_high") {
    list.sort((a, b) => (b.total || 0) - (a.total || 0));
  } else if (sort === "amount_low") {
    list.sort((a, b) => (a.total || 0) - (b.total || 0));
  } else {
    // Default newest first
    list.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
  }

  res.json({ orders: list });
});

// PATCH /api/orders/:id/status { status }
app.patch("/api/orders/:id/status", requireAdmin, (req, res) => {
  const allowed = ["received", "preparing", "dispatched", "delivered", "cancelled"];
  const newStatus = String(req.body.status || "").toLowerCase();

  if (!allowed.includes(newStatus)) {
    return res.status(400).json({ error: `Invalid status. Must be one of: ${allowed.join(", ")}` });
  }

  const orders = getOrders();
  const order = orders.find((o) => o.id === req.params.id);
  if (!order) {
    return res.status(404).json({ error: "Order not found" });
  }

  order.status = newStatus;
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
