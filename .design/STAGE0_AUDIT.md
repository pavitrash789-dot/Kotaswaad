# Stage 0: Visual Audit & Reference Study

**Captured:** 2026-12-26 (headless Chrome via CDP, DPR 1)
**Local target:** `http://localhost:4000`
**Reference:** `https://partakefoods.com/`

## Before Screenshots
- `.design/before/kotaswaad-1280-hero.png` & `.design/before/kotaswaad-1280-full.png`
- `.design/before/kotaswaad-390-hero.png` & `.design/before/kotaswaad-390-full.png`
- `.design/before/partake-1280-hero.png` & `.design/before/partake-1280-full.png`
- `.design/before/partake-390-hero.png` & `.design/before/partake-390-full.png`

## Console Errors Found on Current Site
- `THREE.WebGLRenderer: Error creating WebGL context.` (on both 1280px and 390px) — caused by `src/LuminaSlider.jsx` loading Three.js/GSAP from CDN. Replacing it in Stage 2 (S3) removes this error completely.

---

## What the Reference (`partakefoods.com`) Does Well *(Principles Only)*
1. **Scale:** Huge, fearless rounded display headlines that dominate the first viewport on both mobile and desktop — zero timid headings.
2. **Colour Blocking:** Full-bleed flat saturated blocks (bright announcement bar, bold rounded hero nav chips, crisp cream ground, full-width blue and magenta story/feature blocks) create instant rhythm as you scroll.
3. **Spacing & Breathing Room:** Generous vertical padding between distinct bands keeps each message focused and calm. One clear call-to-action per section.
4. **Motion & Playfulness:** Marquee ticker strip directly beneath the hero keeps energy high without heavy WebGL. Note: scroll-reveal animations that start at `opacity: 0` can leave sections invisible in instant tall captures — ours should reveal quickly with generous thresholds and disable cleanly for `prefers-reduced-motion`.
5. **Appetite First:** Product food sits bright, sharp, and full-scale in the first screen with zero murky dark overlays.

---

## Our 10 Biggest Visual Weaknesses (Ranked by Impact)

1. **Mobile Header Overflow (Critical, 390px):** On `kotaswaad-390-hero.png`, the header overflows off the right edge — `"Login"` is clipped to `"Log"` and the **Cart button is completely off-screen**.
2. **Gloomy, Wrong-Subject Hero:** `kotaswaad-1280-hero.png` covers a murky, dark cashew tray (`1.jpg`) under a heavy maroon/black overlay. It doesn't show kachori, looks heavy instead of mouth-watering, has near-invisible slide nav text on the bottom-right, and throws a WebGL console error.
3. **Massive Repeated Placeholder Photos:** 18 of 19 shop cards repeat the exact same 3 photos (`1.jpg`, `2.jpg`, `3.jpg`). Only `jai-ambe.jpg` is unique.
4. **Wall of 19 Identical Cards + Orphan Slot:** Showing all 19 shops in one 7-row grid creates visual fatigue and leaves a single orphaned card (`Dev Kadhi Kachori`) on row 7. Showing 6 first + `"See all 19"` fixes pacing immediately.
5. **Wrong Photo-to-Snack Pairing in Featured Shelf:** `Pyaz Kachori` displays cashews (`1.jpg`), while `Mawa Kachori` and `Dal Moth` display pale sev/mixture shots (`2.jpg`/`3.jpg`).
6. **Weak Scale & Monotonous Rhythm:** Almost every band shares the same flat cream ground with small ~24–28px headings and bordered white cards. There is no bold colour-blocking, no dramatic typography scale (`104–136px` desktop hero / `64–88px` section headings), and no Lehariya wave divider.
7. **Tiny Bestseller Cards:** Featured snack cards use short 120px thumbnails inside cramped boxes — nothing stops a visitor scrolling or sparks appetite in 3 seconds.
8. **Tiny Eyebrow Labels + Emoji Icons Everywhere:** Nearly every section uses uppercase mini-kickers (`ICONIC TASTE`, `CITY-WIDE COUNTERS`, `DELIVERED ACROSS INDIA`) and mixed emoji badges (`🔥`, `🥟`, `🥨`, `🍯`, `⭐`) instead of one coherent original SVG illustration set.
9. **Unverified & Misleading Claims:** Announcement bar tells users to enter code `FIRST10` (discount is automatic; no code box exists). Trust, FAQ, footer, and reviews contain unverified claims (`Certified`, `30-Day Crispness Guarantee`, `19,000+ pin codes`, `Kitchens frying fresh now`, sample testimonials).
10. **Header & Button Craft:** Rectangular low-contrast header controls and small boxy maroon buttons lack the joyful, thumb-friendly pill shape, clear single primary CTA (`Chilli #C8321F`), and bold mobile menu required by `DESIGN_LOOP.MD`.
