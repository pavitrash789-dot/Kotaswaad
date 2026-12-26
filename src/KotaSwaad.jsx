import React, { useState, useMemo, useEffect, useRef } from "react";
import { ShoppingBag, ArrowRight } from "lucide-react";
import {
  ENRICHED_SHOPS,
  COD_LIMIT as CATALOG_COD_LIMIT,
  DELIVERY_FEES,
} from "../server/catalog.js";
import AnnouncementBar from "./components/AnnouncementBar.jsx";
import Header from "./components/Header.jsx";
import Hero from "./components/Hero.jsx";
import WaveMarquee from "./components/WaveMarquee.jsx";
import Bestsellers from "./components/Bestsellers.jsx";
import ShopDirectory from "./components/ShopDirectory.jsx";
import TrustBadges from "./components/TrustBadges.jsx";
import HowItWorks from "./components/HowItWorks.jsx";
import OurStory from "./components/OurStory.jsx";
import Reviews from "./components/Reviews.jsx";
import FaqSection from "./components/FaqSection.jsx";
import Footer from "./components/Footer.jsx";
import ShopMenuView from "./components/ShopMenuView.jsx";
import CartView from "./components/CartView.jsx";
import CheckoutView from "./components/CheckoutView.jsx";
import OrderConfirmView from "./components/OrderConfirmView.jsx";
import LoginView from "./components/LoginView.jsx";
import MyOrdersView from "./components/MyOrdersView.jsx";
import UpiPaymentPage from "./UpiPaymentPage.jsx";
import InvoiceModal from "./InvoiceModal.jsx";

const INDIAN_STATES = [
  "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chhattisgarh", "Goa", "Gujarat",
  "Haryana", "Himachal Pradesh", "Jharkhand", "Karnataka", "Kerala", "Madhya Pradesh",
  "Maharashtra", "Manipur", "Meghalaya", "Mizoram", "Nagaland", "Odisha", "Punjab", "Rajasthan",
  "Sikkim", "Tamil Nadu", "Telangana", "Tripura", "Uttar Pradesh", "Uttarakhand", "West Bengal",
  "Delhi", "Jammu & Kashmir", "Ladakh", "Puducherry", "Chandigarh", "Andaman & Nicobar Islands",
  "Dadra & Nagar Haveli and Daman & Diu", "Lakshadweep",
];

function currency(n) {
  return `₹${(Math.round(n) || 0).toLocaleString("en-IN")}`;
}

export default function KotaSwaad() {
  const [view, setView] = useState("home"); // home | shop | cart | checkout | upi_pay | confirm | login | orders
  const [query, setQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState("all");
  const [activeShopId, setActiveShopId] = useState(null);
  const [cart, setCart] = useState({});
  const [deliveryMode] = useState("national");
  const [nationalSpeed, setNationalSpeed] = useState("standard");
  const [payment, setPayment] = useState("upi_manual");
  const [onlineEnabled, setOnlineEnabled] = useState(null);
  const [manualUpiEnabled, setManualUpiEnabled] = useState(null);
  const [upiConfig, setUpiConfig] = useState({ upiId: "", payeeName: "KotaSwaad" });
  const [activeUpiOrder, setActiveUpiOrder] = useState(null);
  const [invoiceOrderId, setInvoiceOrderId] = useState(null);
  const [paying, setPaying] = useState(false);
  const [orderId, setOrderId] = useState(null);

  const [address, setAddress] = useState({
    country: "India", fullName: "", email: "", mobile: "", pincode: "", flat: "", area: "", landmark: "", city: "", state: "", isDefault: false, instructions: "",
  });
  const [formErrors, setFormErrors] = useState({});
  const [toast, setToast] = useState(null);
  const [cartBump, setCartBump] = useState(false);
  const firstRun = useRef(true);
  const [isFirstOrder, setIsFirstOrder] = useState(null);

  const [user, setUser] = useState(null);
  const [myOrders, setMyOrders] = useState([]);
  const [myOrdersLoading, setMyOrdersLoading] = useState(false);
  const [myOrdersError, setMyOrdersError] = useState(null);
  const [pendingAction, setPendingAction] = useState(null);

  const activeShop = useMemo(
    () => ENRICHED_SHOPS.find((s) => s.id === activeShopId) || null,
    [activeShopId]
  );

  const filteredShops = useMemo(() => {
    let list = [...ENRICHED_SHOPS];
    if (activeCategory !== "all") {
      list = list.filter((s) => s.type === activeCategory);
    }
    if (query.trim()) {
      const q = query.toLowerCase().trim();
      list = list.filter((s) => {
        const inShopName = s.name.toLowerCase().includes(q);
        const inLocation = (s.location || "").toLowerCase().includes(q) || (s.neighborhood || "").toLowerCase().includes(q);
        const inQuote = (s.quote || "").toLowerCase().includes(q);
        const inProducts = (s.products || []).some((p) => p.name.toLowerCase().includes(q));
        return inShopName || inLocation || inQuote || inProducts;
      });
    }
    return list;
  }, [query, activeCategory]);

  const cartItems = useMemo(() => Object.values(cart), [cart]);
  const cartCount = useMemo(() => cartItems.reduce((acc, it) => acc + it.qty, 0), [cartItems]);
  const cartTotal = useMemo(() => cartItems.reduce((acc, it) => acc + it.qty * it.price, 0), [cartItems]);

  const deliveryFee = useMemo(
    () => (nationalSpeed === "express" ? DELIVERY_FEES.express : DELIVERY_FEES.standard),
    [nationalSpeed]
  );
  const firstOrderDiscount = useMemo(
    () => (isFirstOrder && cartTotal > 0 ? Math.round(cartTotal * 0.1) : 0),
    [isFirstOrder, cartTotal]
  );
  const grandTotal = useMemo(
    () => Math.max(0, cartTotal - firstOrderDiscount + deliveryFee),
    [cartTotal, firstOrderDiscount, deliveryFee]
  );

  const COD_LIMIT = CATALOG_COD_LIMIT;
  const codAdvance = useMemo(() => (payment === "cod" ? Math.round(grandTotal * 0.3) : 0), [payment, grandTotal]);
  const codDueOnDelivery = useMemo(() => (payment === "cod" ? grandTotal - codAdvance : 0), [payment, grandTotal, codAdvance]);

  function showToast(msg, ms = 2200) {
    setToast(msg);
    window.clearTimeout(window.__toastTimer);
    window.__toastTimer = window.setTimeout(() => setToast(null), ms);
  }

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch("/api/visitor");
        const data = await res.json();
        setIsFirstOrder(!!data.isFirstOrder);
      } catch {
        setIsFirstOrder(true);
      }
    })();
    (async () => {
      try {
        const res = await fetch("/api/auth/me");
        const data = await res.json();
        setUser(data.user || false);
        if (data.user?.email) setAddress((p) => ({ ...p, email: data.user.email }));
      } catch {
        setUser(false);
      }
    })();
    (async () => {
      try {
        const res = await fetch("/api/payments/status");
        const data = await res.json();
        const isOnline = !!data.onlinePaymentEnabled;
        const isUpi = !!data.manualUpiEnabled;
        setOnlineEnabled(isOnline);
        setManualUpiEnabled(isUpi);
        if (isUpi) {
          setUpiConfig({ upiId: data.upiId || "", payeeName: data.payeeName || "KotaSwaad" });
          setPayment("upi_manual");
        } else if (isOnline) {
          setPayment("online");
        } else {
          setPayment("cod");
        }
      } catch {
        setOnlineEnabled(false);
        setManualUpiEnabled(false);
        setPayment("cod");
      }
    })();
  }, []);

  useEffect(() => {
    if (firstRun.current) { firstRun.current = false; return; }
    setCartBump(true);
    const t = setTimeout(() => setCartBump(false), 380);
    return () => clearTimeout(t);
  }, [cartCount]);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("ks_default_address"));
      if (saved) setAddress((p) => ({ ...p, ...saved, isDefault: true }));
    } catch {}
  }, []);

  useEffect(() => {
    setToast(null);
    if (view === "orders" && user) loadMyOrders();
  }, [view]);

  function addToCart(shop, product) {
    const key = `${shop.id}::${product.name}`;
    setCart((prev) => {
      const existing = prev[key];
      return {
        ...prev,
        [key]: existing
          ? { ...existing, qty: existing.qty + 1 }
          : { shopId: shop.id, shopName: shop.name, name: product.name, unit: product.unit, price: product.price, qty: 1 },
      };
    });
    showToast(`Added ${product.name}`, 1600);
  }

  function changeQty(key, delta) {
    setCart((prev) => {
      const item = prev[key];
      if (!item) return prev;
      const nextQty = item.qty + delta;
      if (nextQty <= 0) {
        const { [key]: _, ...rest } = prev;
        return rest;
      }
      return { ...prev, [key]: { ...item, qty: nextQty } };
    });
  }

  async function requestOtp(email) {
    const res = await fetch("/api/auth/request-otp", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || "Couldn't send the code. Please try again.");
    return data;
  }

  async function verifyOtp(email, code) {
    const res = await fetch("/api/auth/verify-otp", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, code }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || "Couldn't verify the code. Please try again.");
    setUser(data.user || null);
    setAddress((p) => ({ ...p, email: data.user.email }));
    showToast(`Signed in as ${data.user.email}`, 2500);
    return data;
  }

  async function logout() {
    try { await fetch("/api/auth/logout", { method: "POST" }); } catch {}
    setUser(false);
    setMyOrders([]);
    showToast("Logged out", 1800);
  }

  async function loadMyOrders() {
    setMyOrdersLoading(true);
    setMyOrdersError(null);
    try {
      const res = await fetch("/api/my/orders");
      if (res.status === 401) {
        setUser(false);
        setView("login");
        return;
      }
      const data = await res.json();
      setMyOrders(Array.isArray(data) ? data : []);
    } catch {
      setMyOrdersError("Couldn't load your orders right now.");
    } finally {
      setMyOrdersLoading(false);
    }
  }

  function handleReorder(items) {
    if (!items || !items.length) return;
    items.forEach((it) => {
      const key = `${it.shopId || "jai-ambe"}::${it.name}`;
      setCart((prev) => ({
        ...prev,
        [key]: {
          shopId: it.shopId || "jai-ambe",
          shopName: it.shopName || "Kota Shop",
          name: it.name,
          unit: it.unit || "250g",
          price: it.price || 150,
          qty: (prev[key]?.qty || 0) + (it.qty || 1),
        },
      }));
    });
    showToast(`Added ${items.length} items to your bag`);
    setView("cart");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function loadRazorpay() {
    return new Promise((resolve) => {
      if (window.Razorpay) return resolve(true);
      const s = document.createElement("script");
      s.src = "https://checkout.razorpay.com/v1/checkout.js";
      s.onload = () => resolve(true);
      s.onerror = () => resolve(false);
      document.body.appendChild(s);
    });
  }

  function finishOrder(record) {
    setIsFirstOrder(false);
    if (address.isDefault) {
      try { localStorage.setItem("ks_default_address", JSON.stringify({ ...address })); } catch {}
    }
    setOrderId(record.id);
    setCart({});
    setView("confirm");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function buildOrderDraft() {
    return {
      items: cartItems.map((i) => ({ shopId: i.shopId, shopName: i.shopName, name: i.name, unit: i.unit, price: i.price, qty: i.qty })),
      subtotal: cartTotal,
      discount: firstOrderDiscount,
      deliveryFee,
      deliveryMode,
      nationalSpeed,
      address: { ...address },
    };
  }

  function validateAddressForm() {
    const errs = {};
    if (!address.fullName.trim()) errs.fullName = "Please enter your full name";
    if (!address.mobile.trim() || !/^\d{10}$/.test(address.mobile.replace(/\D/g, ""))) {
      errs.mobile = "Please enter a valid 10-digit mobile number";
    }
    if (!address.pincode.trim() || !/^\d{6}$/.test(address.pincode.replace(/\D/g, ""))) {
      errs.pincode = "Please enter a valid 6-digit pincode";
    }
    if (!address.flat.trim()) errs.flat = "Please enter house/flat/building details";
    if (!address.city.trim()) errs.city = "Please enter city/town";
    if (!address.state.trim()) errs.state = "Please choose a state";
    if (address.email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(address.email.trim())) {
      errs.email = "Please enter a valid email address";
    }
    setFormErrors(errs);
    return Object.keys(errs).length === 0;
  }

  async function placeOrder() {
    if (!validateAddressForm()) {
      showToast("Please fill in all required address fields.", 3000);
      return;
    }
    if (payment === "cod" && grandTotal > COD_LIMIT) {
      showToast(`Cash on Delivery is limited to orders up to ₹${COD_LIMIT}.`, 3000);
      return;
    }

    if (payment === "upi_manual") {
      if (!manualUpiEnabled) {
        showToast("Manual UPI payment is not configured right now.", 3000);
        return;
      }
      if (!user) {
        setPendingAction("checkout");
        setView("login");
        showToast("Please sign in with your email to pay via UPI.", 3000);
        return;
      }
      setPaying(true);
      try {
        const res = await fetch("/api/orders", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            items: cartItems.map((i) => ({ shopId: i.shopId, name: i.name, qty: i.qty })),
            nationalSpeed,
            deliveryMode,
            payment: "upi_manual",
            address: { ...address },
          }),
        });
        const data = await res.json().catch(() => ({}));
        if (res.status === 401) {
          setUser(false);
          setPendingAction("checkout");
          setView("login");
          return;
        }
        if (!res.ok) throw new Error(data.error || "Could not create order. Please try again.");
        setIsFirstOrder(false);
        if (address.isDefault) {
          try { localStorage.setItem("ks_default_address", JSON.stringify({ ...address })); } catch {}
        }
        setCart({});
        setActiveUpiOrder(data);
        setOrderId(data.id);
        setView("upi_pay");
        window.scrollTo({ top: 0, behavior: "smooth" });
      } catch (err) {
        showToast(err.message, 3500);
      } finally {
        setPaying(false);
      }
      return;
    }

    if (payment !== "online") {
      setPaying(true);
      try {
        const res = await fetch("/api/orders", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            items: cartItems.map((i) => ({ shopId: i.shopId, name: i.name, qty: i.qty })),
            nationalSpeed,
            deliveryMode,
            payment: "cod",
            address: { ...address },
          }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data.error || "Could not place order. Please try again.");
        finishOrder(data);
      } catch (err) {
        showToast(err.message, 3500);
      } finally {
        setPaying(false);
      }
      return;
    }

    setPaying(true);
    showToast("Opening secure payment…", 2000);
    try {
      const ok = await loadRazorpay();
      if (!ok) throw new Error("Couldn't load payment gateway. Please check connection.");
      const res = await fetch("/api/payments/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          amount: grandTotal,
          customerEmail: user?.email || address.email || null,
          draft: buildOrderDraft(),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Could not initialize payment.");

      const rzp = new window.Razorpay({
        key: data.keyId,
        amount: data.amount * 100,
        currency: "INR",
        name: "Kota Swaad",
        description: "Kota Swaad Order",
        image: "/logo.png",
        order_id: data.razorpayOrderId,
        prefill: {
          name: address.fullName || "",
          email: user?.email || address.email || "",
          contact: address.mobile || "",
        },
        theme: { color: "#5E1A20" },
        handler: async (response) => {
          try {
            const vres = await fetch("/api/payments/verify", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(response),
            });
            const vdata = await vres.json().catch(() => ({}));
            if (!vres.ok) throw new Error(vdata.error || "Payment verification failed.");
            finishOrder(vdata);
          } catch (err) {
            showToast(err.message, 3500);
          } finally {
            setPaying(false);
          }
        },
        modal: {
          ondismiss: () => {
            setPaying(false);
            showToast("Payment cancelled — order was not placed.", 2500);
          },
        },
      });
      rzp.on("payment.failed", () => {
        setPaying(false);
        showToast("Payment was not completed. Please try again.", 3000);
      });
      rzp.open();
    } catch (err) {
      setPaying(false);
      showToast(err.message, 3500);
    }
  }

  function navigateSection(id) {
    if (view !== "home") {
      setView("home");
      setActiveShopId(null);
      setTimeout(() => {
        const el = document.getElementById(id);
        if (el) el.scrollIntoView({ behavior: "smooth" });
      }, 60);
    } else {
      const el = document.getElementById(id);
      if (el) el.scrollIntoView({ behavior: "smooth" });
    }
  }

  function goToCheckout() {
    if (user) {
      setView("checkout");
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else {
      setPendingAction("checkout");
      setView("login");
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  function openMyOrders() {
    if (user) {
      setView("orders");
      loadMyOrders();
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else {
      setPendingAction("orders");
      setView("login");
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  const showMobileCartBar = cartCount > 0 && (view === "home" || view === "shop");

  return (
    <div
      style={{
        fontFamily: "var(--ks-font-body)",
        background: "var(--ks-cream)",
        color: "var(--ks-ink-body)",
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        overflowX: "clip",
      }}
    >
      {/* S1 — Announcement Bar */}
      <AnnouncementBar isFirstOrder={isFirstOrder} />

      {/* S2 — Sticky Header + Full-screen Marigold Mobile Menu */}
      <Header
        user={user}
        cartCount={cartCount}
        cartBump={cartBump}
        onHome={() => { setToast(null); setView("home"); setActiveShopId(null); window.scrollTo({ top: 0, behavior: "smooth" }); }}
        onNavigateSection={(id) => { setToast(null); navigateSection(id); }}
        onOpenOrders={() => { setToast(null); openMyOrders(); }}
        onOpenLogin={() => { setToast(null); setPendingAction(null); setView("login"); window.scrollTo({ top: 0, behavior: "smooth" }); }}
        onLogout={logout}
        onOpenCart={() => { setToast(null); setView("cart"); window.scrollTo({ top: 0, behavior: "smooth" }); }}
        onMenuToggle={(open) => { if (open) setToast(null); }}
      />

      {/* Main Routed Content */}
      <main style={{ flex: 1 }}>
        {view === "home" && (
          <>
            {/* S3 — Hero */}
            <Hero onOrderNow={() => navigateSection("shops-section")} />

            {/* S4 — Moving Text Band on a Wave */}
            <WaveMarquee />

            {/* S5 — Bestsellers */}
            <Bestsellers
              cart={cart}
              onAdd={addToCart}
              onChangeQty={changeQty}
              currency={currency}
            />

            {/* S6 — 19 shops. One cart. */}
            <ShopDirectory
              shops={filteredShops}
              allCount={ENRICHED_SHOPS.length}
              query={query}
              setQuery={setQuery}
              activeCategory={activeCategory}
              setActiveCategory={setActiveCategory}
              onSelectShop={(id) => {
                setActiveShopId(id);
                setView("shop");
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
              onReset={() => { setQuery(""); setActiveCategory("all"); }}
            />

            {/* S7 — Four illustrated badges */}
            <TrustBadges />

            {/* S8 — How it works */}
            <HowItWorks />

            {/* S9 — Our Story (full teal block) */}
            <OurStory />

            {/* S10 — Reviews (hidden until real reviews supplied) */}
            <Reviews reviews={[]} />

            {/* S11 — FAQ accordion */}
            <FaqSection />
          </>
        )}

        {/* S13 — Shop Menu View */}
        {view === "shop" && activeShop && (
          <ShopMenuView
            shop={activeShop}
            cart={cart}
            onBack={() => { setView("home"); window.scrollTo({ top: 0, behavior: "smooth" }); }}
            onAdd={addToCart}
            onChangeQty={changeQty}
            currency={currency}
          />
        )}

        {/* S14 — Cart View */}
        {view === "cart" && (
          <CartView
            cartItems={cartItems}
            cartCount={cartCount}
            cartTotal={cartTotal}
            isFirstOrder={isFirstOrder}
            firstOrderDiscount={firstOrderDiscount}
            nationalSpeed={nationalSpeed}
            setNationalSpeed={setNationalSpeed}
            deliveryFee={deliveryFee}
            grandTotal={grandTotal}
            deliveryFees={DELIVERY_FEES}
            currency={currency}
            onContinue={() => { setView("home"); window.scrollTo({ top: 0, behavior: "smooth" }); }}
            onChangeQty={changeQty}
            onCheckout={goToCheckout}
          />
        )}

        {/* S15 — Checkout View */}
        {view === "checkout" && (
          <CheckoutView
            user={user}
            address={address}
            setAddress={setAddress}
            formErrors={formErrors}
            indianStates={INDIAN_STATES}
            payment={payment}
            setPayment={setPayment}
            manualUpiEnabled={manualUpiEnabled}
            onlineEnabled={onlineEnabled}
            grandTotal={grandTotal}
            codLimit={COD_LIMIT}
            codAdvance={codAdvance}
            codDueOnDelivery={codDueOnDelivery}
            paying={paying}
            currency={currency}
            onBack={() => { setView("cart"); window.scrollTo({ top: 0, behavior: "smooth" }); }}
            onPlaceOrder={placeOrder}
          />
        )}

        {/* S15b — Manual UPI Payment View */}
        {view === "upi_pay" && activeUpiOrder && (
          <UpiPaymentPage
            order={activeUpiOrder}
            upiConfig={upiConfig}
            onOrderUpdated={(updated) => {
              setActiveUpiOrder(updated);
              setMyOrders((prev) => prev.map((o) => (o.id === updated.id ? updated : o)));
            }}
            onBackToOrders={openMyOrders}
            onViewInvoice={(id) => setInvoiceOrderId(id)}
          />
        )}

        {/* S16 — Order Confirmed View */}
        {view === "confirm" && (
          <OrderConfirmView
            orderId={orderId}
            onTrackOrders={openMyOrders}
            onBackHome={() => { setView("home"); window.scrollTo({ top: 0, behavior: "smooth" }); }}
          />
        )}

        {/* S17a — Login View */}
        {view === "login" && (
          <LoginView
            pendingAction={pendingAction}
            onBack={() => { setView("home"); window.scrollTo({ top: 0, behavior: "smooth" }); }}
            onRequestOtp={requestOtp}
            onVerifyOtp={verifyOtp}
            onSignedIn={(asGuest = false) => {
              if (pendingAction === "checkout" || asGuest) setView("checkout");
              else if (pendingAction === "orders") {
                setView("orders");
                loadMyOrders();
              } else {
                setView("home");
              }
              setPendingAction(null);
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
          />
        )}

        {/* S17b — My Orders View */}
        {view === "orders" && (
          <MyOrdersView
            user={user}
            orders={myOrders}
            loading={myOrdersLoading}
            error={myOrdersError}
            currency={currency}
            onRefresh={loadMyOrders}
            onBack={() => { setView("home"); window.scrollTo({ top: 0, behavior: "smooth" }); }}
            onShop={() => { setView("home"); window.scrollTo({ top: 0, behavior: "smooth" }); }}
            onReorder={handleReorder}
            onPayUpi={(order) => {
              setActiveUpiOrder(order);
              setView("upi_pay");
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            onViewInvoice={(id) => setInvoiceOrderId(id)}
          />
        )}
      </main>

      {/* S12 — Closing block & Footer */}
      <Footer
        onOrderNow={() => navigateSection("shops-section")}
        onNavigateSection={navigateSection}
        onOpenOrders={openMyOrders}
        onOpenCart={() => { setView("cart"); window.scrollTo({ top: 0, behavior: "smooth" }); }}
      />

      {/* Mobile Sticky Cart Bar */}
      {showMobileCartBar && (
        <div
          className="ks-mobile-sticky-cart"
          style={{
            position: "fixed",
            bottom: 14,
            left: 14,
            right: 14,
            zIndex: 110,
            background: "var(--ks-maroon)",
            color: "var(--ks-cream)",
            border: "2.5px solid var(--ks-marigold)",
            borderRadius: "9999px",
            padding: "10px 12px 10px 18px",
            display: "none",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 10,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 10, fontFamily: "var(--ks-font-display)", fontWeight: 700, fontSize: "1rem" }}>
            <ShoppingBag size={18} strokeWidth={2.5} color="var(--ks-marigold)" />
            <span className="ks-tabular">{cartCount} · {currency(cartTotal)}</span>
          </div>
          <button
            type="button"
            onClick={() => { setToast(null); setView("cart"); window.scrollTo({ top: 0, behavior: "smooth" }); }}
            className="ks-btn ks-btn-primary ks-btn-sm"
            style={{ minHeight: 40, paddingInline: 16 }}
          >
            View Cart <ArrowRight size={15} strokeWidth={2.8} />
          </button>
        </div>
      )}

      {/* Invoice Modal (PAID only) */}
      {invoiceOrderId && (
        <InvoiceModal orderId={invoiceOrderId} onClose={() => setInvoiceOrderId(null)} />
      )}

      {/* Toast — anchored safely below S1+S2 sticky header so it never overlaps logo or Cart pill */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          style={{
            position: "fixed",
            top: 120,
            left: "50%",
            transform: "translateX(-50%)",
            background: "var(--ks-maroon)",
            color: "var(--ks-cream)",
            border: "2.5px solid var(--ks-marigold)",
            padding: "9px 20px",
            borderRadius: "9999px",
            fontFamily: "var(--ks-font-display)",
            fontSize: "0.95rem",
            fontWeight: 700,
            zIndex: 150,
            pointerEvents: "none",
            whiteSpace: "nowrap",
            maxWidth: "calc(100vw - 32px)",
            overflow: "hidden",
            textOverflow: "ellipsis",
          }}
        >
          {toast}
        </div>
      )}

      <style>{`
        @media (max-width: 768px) {
          .ks-mobile-sticky-cart {
            display: flex !important;
          }
        }
      `}</style>
    </div>
  );
}
