# Kota Swaad — Redesign Progress (`redesign` branch)

Follows `DESIGN_LOOP.MD`.
- **Stage 0 (Look):** Done — see `.design/STAGE0_AUDIT.md` and `.design/before/*.png`.
- **Stage 1 (Setup):** Done — created `src/styles/tokens.css`, `src/styles/motion.css`, `src/components/ui/Button.jsx`, `src/components/ui/Card.jsx`, `src/components/ui/WaveDivider.jsx`, `src/components/ui/useReveal.js`, `src/components/icons/SnackArt.jsx`, `DESIGN_PROGRESS.md`, `PHOTOS.md`. **STOPPED before Stage 2.**

---

## Stage 2: Section Loop Tracker

| section | round | scores (A/I/C/Co/M/O) | weakest point | change made | status |
| --- | --- | --- | --- | --- | --- |
| S1 Announcement bar | 0 | — | — | Not started | pending |
| S2 Header + mobile menu | 0 | — | — | Not started | pending |
| S3 Hero (replace LuminaSlider) | 0 | — | — | Not started | pending |
| S4 Wave marquee | 0 | — | — | Not started | pending |
| S5 Bestsellers | 0 | — | — | Not started | pending |
| S6 19 shops. One cart. | 0 | — | — | Not started | pending |
| S7 Four illustrated badges | 0 | — | — | Not started | pending |
| S8 How it works | 0 | — | — | Not started | pending |
| S9 Our Story (teal block) | 0 | — | — | Not started | pending |
| S10 Reviews (real only / hide) | 0 | — | — | Not started | pending |
| S11 FAQ accordion | 0 | — | — | Not started | pending |
| S12 Closing block & footer | 0 | — | — | Not started | pending |
| S13 Shop menu view | 0 | — | — | Not started | pending |
| S14 Cart view + mobile sticky bar | 0 | — | — | Not started | pending |
| S15 Checkout view (+ UPI page style) | 0 | — | — | Not started | pending |
| S16 Order confirmation view | 0 | — | — | Not started | pending |
| S17 Login & My Orders (+ Invoice style) | 0 | — | — | Not started | pending |

*Score axes (1–5): A = Appetite, I = Impact, C = Clarity, Co = Consistency, M = Mobile fit, O = Originality. Pass = all ≥ 4, build passes, zero console errors. Stop = max 4 rounds or 2 flat rounds.*

---

## NEEDS OWNER (Hidden / Unverified Items — Never Invented)

1. **Promo code `FIRST10`** (`src/KotaSwaad.jsx` announcement bar): No promo code input exists; the 10% first-order discount applies automatically. Confirm exact headline offer wording.
2. **"19 Certified Iconic Shops"** (`TrustSection`): What certification exists? Until confirmed, drop `"Certified"` and use factual `"19 Kota shops in one cart"`.
3. **"30-Day Crispness Guarantee" & "Food-grade nitrogen / vacuum sealed"** (`TrustSection`, `FAQSection`, `CartView`, footer): Confirm actual packaging method and real shelf life for both dry namkeen and fresh kachori.
4. **"Fried Fresh Every Morning" / "Kitchens frying fresh now" / "City in 45 Minutes"** (`TrustSection`, `LuminaSlider`): Confirm real preparation/dispatch schedule and whether local 45-min Kota delivery actually operates.
5. **"Pan-India Express (2–5 Days)" / "all 28 states & 8 UTs" / "19,000+ pin codes"** (`TrustSection`, `FAQSection`, footer): Confirm exact courier partners, serviceability, and delivery SLA matching Standard (₹129) and Express (₹249).
6. **Customer Reviews (`CustomerReviews`):** Aman Singhal, Pooja Sharma, and Vikram Rathore appear to be sample testimonials. Provide real verified customer reviews (with permission) or S10 stays **hidden**.
7. **Shop ratings, review counts & `"#1 Most Famous"` badge** (`server/catalog.js`): Confirm source/accuracy of star ratings, review counts, and any ranking claim before featuring them prominently.
8. **FSSAI license number, legal business name, contact email/phone, address:** Missing from footer (S12). Required before public launch.
9. **Policies:** Privacy Policy, Refund / Cancellation Policy, Shipping Policy, Terms of Service URLs or text for footer (S12).
10. **Real photography (`PHOTOS.md`):** Confirm whether `public/slides/1.jpg`–`6.jpg` are original photos or placeholders, and schedule shoots for hero snacks + 18 remaining shops.
11. **Brand story copy (S9 Our Story):** Share 3–5 authentic sentences about how Kota Swaad started so S9 stays completely truthful.
