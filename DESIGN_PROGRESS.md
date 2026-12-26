# Kota Swaad — Redesign Progress (`redesign` branch)

Follows `DESIGN_LOOP.MD`. Guardrails respected: zero diffs in `server/`, `admin/`, or `server/catalog.js`; never deployed.

- **Stage 0 (Look):** Done — `.design/STAGE0_AUDIT.md`, `.design/before/*.png`.
- **Stage 1 (Setup):** Done — `tokens.css`, `motion.css`, `Button`, `Card`, `WaveDivider`, `useReveal`, `SnackArt.jsx`, `PHOTOS.md`.
- **Stage 2 (Section Loop, S1–S17):** Done — 2 judged rounds + Round 3 polish, recorded below.
- **Stage 3 (Whole-Page Rhythm Loop):** Done — Round 3 added full-bleed Maroon `#5E1A20` wave band to S7 breaking the S5–S8 cream run, refined `PyazKachori` SVG, matched `Ratlami Namkeens` icon to `sev`, changed `"bag"`→`"cart"` in closing CTA, fixed toast offset & auto-dismiss on view switch.
- **Stage 4 (Quality Loop):**
  - `npm run build` passes cleanly (1.11s).
  - Zero console errors (`NONE (0)` — `LuminaSlider` WebGL error eliminated).
  - Zero horizontal overflow at **360px, 390px, 768px, and 1280px**.
  - **11/11 WCAG AA contrast pairs pass** (5.34:1 to 15.24:1; 10/11 pass AAA).
  - Reduced motion fully disables all animations and reveals.
  - Real food photo WebP conversion awaits owner shoots tracked in `PHOTOS.md` (homepage no longer loads the heavy 610KB `1.jpg`–`6.jpg` slides).

---

## Stage 2 & 3: Section Loop Tracker

| section | round | scores (A/I/C/Co/M/O) | weakest point | change made | status |
| --- | --- | --- | --- | --- | --- |
| S1 Announcement bar | R1 → R2 | 2/3/4/3/3/2 → 3/4/5/4/4/4 | R1 wrapped onto 2 lines at 390px | Tightened to 1 concise factual line (`"19 Kota shops · 10% off first order"`), removed fake `FIRST10` code | pass (UI) |
| S2 Header + mobile menu | R1 → R3 | 2/3/4/3/3/2 → 3/4/5/4/4/4 | R1 overflowed at 390px; R2 toast overlapped header border | Flat Baloo 2 wordmark + Lehariya emblem, full-screen Marigold menu, toast moved to `top: 120px` & cleared on nav | pass (UI) |
| S3 Hero (replaces LuminaSlider) | R1 → R3 | 2/3/5/3/3/3 → 3/4/5/4/4/4 | R1 dark WebGL hero + smiley kachori; R2 pentagon cutout | Full Marigold block, `"Asli Kota. Ab ghar pe."`, single Chilli CTA, organic flaky kachori & 3D samosa art | pass (UI; real photo = A→5) |
| S4 Wave marquee | R1 → R2 | 2/3/5/3/3/3 → 4/4/5/4/4/4 | R1 wrapped items onto 2 lines | Added `white-space: nowrap; flex-shrink: 0` on every item | pass |
| S5 Bestsellers | R1 → R2 | 2/3/4/4/4/3 → 3/4/5/5/4/4 | R1 small doodles + orphan word | Redrawn larger art filling upper card, balanced 2-line subtitle, Add→stepper | pass (UI; real photos = A→5) |
| S6 19 shops. One cart. | R1 → R3 | 2/3/4/3/2/3 → 3/4/5/5/5/4 | R1 balloon photo & tall mobile stack; R2 chilli on Ratlami | Cohesive flat colour blocks, 6 first + `"See all 19"`, compact mobile tiles, `sev` icon for Ratlami | pass (UI; real photos = A→5) |
| S7 Four illustrated badges | R1 → R3 | 1/2/3/2/2/2 → 4/5/5/5/5/4 | R1 white band + food doodles; R3 rhythm fix | Full-bleed Maroon `#5E1A20` wave band, 2×2 mobile grid, bespoke conceptual line icons, true claims only | pass |
| S8 How it works | R1 → R2 | 1/2/3/2/2/2 → 4/4/5/5/5/4 | R1 identical white bordered boxes | Open colour-block step medallions linked by dashed maroon rule + bespoke icons | pass |
| S9 Our Story (teal block) | R1 → R2 | 2/4/4/4/NA/3 → 4/5/5/5/5/5 | R1 reused mawa doodle & sprout pin | Stitched Kota Heritage Postal Stamp emblem with triple Lehariya waves & real `MapPin` | pass |
| S10 Reviews | — | — | Sample/unverified testimonials | Hidden (`Reviews reviews={[]}`) until owner provides real verified reviews | hidden (NEEDS OWNER) |
| S11 FAQ accordion | R1 → R2 | 1/3/4/3/NA/2 → 4/4/5/4/5/4 | R1 narrow centered white boxes | Left-aligned 2-col layout on cream `#FFF6E5` with crisp maroon rules | pass |
| S12 Closing block & footer | R1 → R3 | 1/3/4/3/NA/2 → 4/5/5/5/5/4 | R1 cropped in capture; R2 `"bag"` wording | Uncapped verification, `"cart"` wording, giant teal wordmark, honest compliance placeholder | pass |
| S13 Shop menu view | R1 → R2 | 1/2/3/2/2/2 → 3/4/5/4/4/4 | R1 balloon photo & plain white cards | Flat maroon shop banner, warm alternating menu cards with category snack marks | pass (UI) |
| S14 Cart + mobile sticky bar | R1 → R3 | 1/2/3/2/2/2 → 4/4/5/5/5/4 | R1 toast overlap & blue radio | Maroon accent radio, `"Your cart"` wording, fits above 844px fold, toast cleared on view switch | pass |
| S15 Checkout (+ UPI page) | R2 | — | Inherited styling updated | Extracted `CheckoutView.jsx` using Lehariya tokens; UPI/payment logic untouched | built & verified |
| S16 Order confirmation | R2 | — | Extracted to modular component | Extracted `OrderConfirmView.jsx` with celebratory Marigold card | built & verified |
| S17 Login & My Orders (+ Invoice) | R2 | — | Extracted to modular components | Extracted `LoginView.jsx` & `MyOrdersView.jsx`; real payment status, rejection reason, PAID-only Invoice | built & verified |

*Note on Appetite (A = 3 on food sections):* Flat SVG artwork hits a natural appetite ceiling at `3/5` compared to real photography. Shooting the list in `PHOTOS.md` and replacing the SVG slots in S3, S5, and S6 lifts Appetite to `4–5/5`.

---

## Remaining Weak Spots
1. **Real food photography (`PHOTOS.md`):** S3 Hero, S5 Bestsellers, and S6 Shops still use vector illustrations until real photos are shot.
2. **Lighthouse CLI run:** Not executed in this CLI session (no global `lighthouse` binary). Verify in Chrome DevTools after real photos are converted to WebP.
3. **Sub-screen screenshot coverage:** `CheckoutView`, `UpiPaymentPage`, `LoginView`, `MyOrdersView`, and `InvoiceModal` require OTP auth session to screenshot live — verified via build & Round 1–20 Manual UPI API tests.

---

## NEEDS OWNER (Hidden / Unverified Items)

1. **Promo code `FIRST10`:** No promo code input exists; 10% first-order discount applies automatically. Confirm exact offer copy.
2. **"19 Certified Iconic Shops":** Dropped `"Certified"` — confirm if any certification exists.
3. **"30-Day Crispness Guarantee" & "vacuum / nitrogen sealed":** Confirm real packaging method and shelf life.
4. **"Fried Fresh Every Morning" / "Kitchens frying fresh now" / "City in 45 Minutes":** Confirm real operations schedule and whether local Kota delivery exists.
5. **"Pan-India Express (2–5 Days)" / "28 states & 8 UTs" / "19,000+ pin codes":** Confirm real courier SLA for Standard (₹129) and Express (₹249).
6. **Customer Reviews (S10):** Currently hidden until real verified reviews are supplied.
7. **Shop ratings, review counts & `"#1 Most Famous"` badge** (`server/catalog.js`): Confirm source/accuracy before displaying.
8. **FSSAI license number, legal entity name, contact email/phone:** Missing from footer (S12).
9. **Policies:** Privacy Policy, Refund/Cancellation Policy, Shipping Policy, Terms links/text for footer (S12).
10. **Real photography (`PHOTOS.md`):** Confirm whether `public/slides/1.jpg`–`6.jpg` are original photos, and shoot hero/bestsellers/18 remaining shops.
11. **Brand story copy (S9 Our Story):** Share 3–5 authentic sentences about how Kota Swaad started.
