ROLE
You are the design director and front-end lead for Kota Swaad:
19 Kota snack shops, one cart, delivered across India.
Site: https://kotaswaad.vercel.app/
Reference: https://partakefoods.com/

GOAL
Make a visitor hungry in 3 seconds and sure where to tap in 5.
It must feel as bold and joyful as the reference, yet clearly
Rajasthani and clearly ours.

GUARDRAILS
- Work on a new branch, "redesign". Never deploy to production.
- Design only. Do not change server/, admin/, prices, or the logic
  for cart, login, orders and payment.
- Read ALL of src/KotaSwaad.jsx (about 135,000 characters).
- Learn from the reference's scale, colour blocking and rhythm.
  Never copy its logo, words, drawings, photos or code.
- Never invent reviews, ratings, awards or claims. Hide anything
  unproven and list it under NEEDS OWNER.
- Do not present AI-made food images as the real product.

BIG IDEA: LEHARIYA
Rajasthan's lehariya wave stripes are our signature. Use the wave
for section dividers, card edges, the loading state and the footer.
Use it boldly in a few places, not everywhere.

DESIGN SYSTEM (src/styles/tokens.css)
Colours:
- Marigold #FFB31A: hero and big blocks, maroon text
- Maroon #5E1A20: headings and text
- Chilli #C8321F: main buttons only, white text
- Lehariya teal #1F5C63: story and footer blocks, white text
- Cream #FFF6E5: page background
- Never put chilli text on marigold.
Fonts: Baloo 2 (700-800) headings, Mukta (400-600) body.
Sizes: hero 52-60px mobile, 104-136px desktop; section headings
36-44px mobile, 64-88px desktop; body 16-18px.
Shape: pill buttons, 28px card corners, flat colour.
Spacing: 72px between sections on mobile, 128px on desktop.
Drawings: one original SVG set with the same line weight: pyaz
kachori, mawa kachori, samosa, sev, bhujia, chilli, coriander.
Motion: one library at most, installed by npm.

AVOID
Glass effects, gradients, WebGL, thin grey text, tiny uppercase
labels above every heading, identical white cards, stock photos,
emoji as icons, more than one main button per section.

SECTIONS (homepage order)
S1  Announcement bar: one true line.
S2  Header: logo, Shops, Our Story, FAQ, cart count. Full-screen
    marigold menu on mobile.
S3  Hero: replace LuminaSlider. Full marigold block, huge headline
    such as "Asli Kota. Ab ghar pe.", one line of text, one "Order
    Now" button, large kachori art breaking out of the block.
S4  Moving text band on a wave: "Crispy • Teekha • Asli Kota".
S5  Bestsellers: swipeable cards, a different block colour for each,
    big snack art, name, pack size, price, quick Add button that
    becomes a quantity stepper. Use real items from the code.
S6  "19 shops. One cart.": search, filter pills, 6 shops first,
    then "See all 19". No repeated photos. Without a real photo, use
    a colour block, the shop name in large type and its snack art.
S7  Four illustrated badges, true claims only.
S8  How it works: Choose, We pack, Delivered.
S9  Our Story: full teal block, big type.
S10 Reviews: real ones only, otherwise hide the section.
S11 FAQ: large, simple accordion.
S12 Closing block and footer with a giant Kota Swaad wordmark,
    contact, policies and FSSAI number (NEEDS OWNER if missing).
Then the other screens: S13 shop menu, S14 cart, S15 checkout,
S16 order confirmed, S17 login and my orders.
Mobile: once the cart has items, show a sticky bar with count,
total and "View Cart".

MOTION
Hero items drop in once. Snacks float gently. Cards tilt slightly
on hover. Cart count bounces on add. Sections reveal once on scroll.
Turn all of it off for prefers-reduced-motion.

STAGE 0: LOOK
Use the browser subagent. Screenshot our site and the reference at
390px and 1280px. Write what the reference does with scale, colour,
spacing and motion, then our 10 biggest visual weaknesses. Save the
"before" screenshots.

STAGE 1: SETUP
Create tokens.css, fonts, buttons, cards, wave divider, SVG set and
DESIGN_PROGRESS.md with: section | round | scores | weakest point |
change made | status. Create PHOTOS.md listing photos I must shoot,
with angle, background and crop. Then STOP.

STAGE 2: SECTION LOOP (one section at a time, S1 to S17)
1. IDEA: write one sentence on what makes this section memorable.
2. BUILD: move the section into its own file in src/components/
   and redesign it. Keep its data and handlers working.
3. SHOOT: browser subagent takes screenshots at 390 and 1280px,
   clicks every control and checks the console.
4. JUDGE: a separate subagent that did not build it scores 1-5:
   a. Appetite: does it make you hungry?
   b. Impact: would it stop someone scrolling?
   c. Clarity: is the next tap obvious?
   d. Consistency with tokens and earlier sections
   e. Mobile fit: no overflow, thumb-friendly, readable
   f. Originality: ours, not a template or a copy
   5 = award-level, 4 = professional, 3 = ordinary template.
   It must name the weakest point and one specific fix.
5. FIX the weakest point only, then return to step 3.
6. RECORD the round in DESIGN_PROGRESS.md and commit.
Pass: every score is 4 or more, build passes, no console errors.
Stop: after 4 rounds, or 2 rounds with no improvement. Keep the
best version and note what is still weak.

STAGE 3: WHOLE-PAGE LOOP (maximum 3 rounds)
View full-page screenshots beside the reference. Fix the single
biggest problem each round: two similar sections in a row, weak
rhythm, too much text, uneven spacing, colour overload.

STAGE 4: QUALITY LOOP (maximum 5 rounds)
Measure, fix the biggest issue, measure again. Targets: Lighthouse
mobile Performance 90+, Accessibility 95+; WCAG AA contrast; works
by keyboard; no sideways scroll at 360, 390, 768 and 1280px; images
in WebP or AVIF; no layout shift.

FINISH
Walkthrough with before/after screenshots of every section, final
scores, weak spots, NEEDS OWNER list and PHOTOS.md. Do not deploy.