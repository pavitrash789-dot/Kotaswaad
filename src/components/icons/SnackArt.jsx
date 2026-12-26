import React from "react";

/* ==========================================================================
   Kota Swaad — Original Unified SVG Illustration & Icon Set (Round 2)
   Every illustration shares:
   - viewBox="0 0 160 160" (food art) / "0 0 64 64" (conceptual icons)
   - Uniform Maroon (#5E1A20) linework, round caps & joins, crisp flat fills
   - Zero smiley-face geometry, zero eyeballs, zero loose squiggles.
   ========================================================================== */

const S = "#5E1A20";

/* ---- 1. Pyaz Kachori (3/4 flaky layered dome with spiced filling seam) ---- */
export function PyazKachori({ size = 160, className = "", style, title }) {
  return (
    <svg width={size} height={size} viewBox="0 0 160 160" fill="none" className={className} style={style} role={title ? "img" : undefined} aria-label={title || undefined} aria-hidden={title ? undefined : true}>
      {/* Cream serving plate rim */}
      <ellipse cx="80" cy="120" rx="68" ry="18" fill="#FFF6E5" stroke={S} strokeWidth="4" />
      <ellipse cx="80" cy="117" rx="52" ry="11" fill="#F3E5C8" stroke={S} strokeWidth="2.5" />

      {/* Back toasted golden pastry body */}
      <path d="M26 102C24 62 46 38 80 38C114 38 136 62 134 102C134 114 112 124 80 124C48 124 26 114 26 102Z" fill="#D98216" stroke={S} strokeWidth="4" strokeLinejoin="round" />

      {/* Upper puffed crisp crust */}
      <path d="M30 88C34 52 54 38 80 38C106 38 126 52 130 88C118 98 98 102 80 102C62 102 42 98 30 88Z" fill="#FFB31A" stroke={S} strokeWidth="4" strokeLinejoin="round" />

      {/* Diagonal flaky pastry ridges & soft golden lamination layers */}
      <path d="M44 70C54 54 70 46 88 44" stroke="#C7740E" strokeWidth="4.5" strokeLinecap="round" />
      <path d="M56 80C70 64 90 54 114 54" stroke="#C7740E" strokeWidth="4" strokeLinecap="round" />
      <path d="M38 86C52 78 68 74 84 74" stroke="#E09412" strokeWidth="3.5" strokeLinecap="round" />
      <path d="M48 56C60 46 74 42 86 42" stroke="#FFE082" strokeWidth="3.5" strokeLinecap="round" />

      {/* Organic flaky crust puff layers along bottom seam */}
      <path d="M36 96C48 92 60 98 72 95C84 92 98 98 112 94C120 92 126 95 130 98" stroke="#9E4E0A" strokeWidth="3.5" strokeLinecap="round" />

      {/* Soft torn flaky window with layered golden crumb & warm onion masala */}
      <path d="M88 86C94 76 108 72 118 82C124 88 122 102 112 106C100 109 86 100 88 86Z" fill="#B84B18" stroke={S} strokeWidth="3.5" strokeLinejoin="round" />
      <path d="M92 88C98 81 108 80 116 88" stroke="#F49D37" strokeWidth="3.5" strokeLinecap="round" />
      <path d="M94 96C102 92 110 94 115 98" stroke="#FFD26A" strokeWidth="3" strokeLinecap="round" />
      <circle cx="106" cy="89" r="2.2" fill="#2A7A58" />
      <circle cx="99" cy="100" r="2.2" fill="#C8321F" />

      {/* Small green mint chutney dollop on plate left */}
      <ellipse cx="38" cy="116" rx="14" ry="6" fill="#2A7A58" stroke={S} strokeWidth="3" />
      {/* Tiny crimson tamarind drop on plate right */}
      <ellipse cx="122" cy="119" rx="12" ry="5" fill="#C8321F" stroke={S} strokeWidth="3" />

      {/* Top crispy blister flecks */}
      <circle cx="66" cy="52" r="2.5" fill="#9E4E0A" />
      <circle cx="92" cy="60" r="2" fill="#9E4E0A" />
      <circle cx="52" cy="74" r="2" fill="#9E4E0A" />
    </svg>
  );
}

/* ---- 2. Mawa Kachori (pleated golden sweet pastry with pistachio & saffron) ---- */
export function MawaKachori({ size = 160, className = "", style, title }) {
  return (
    <svg width={size} height={size} viewBox="0 0 160 160" fill="none" className={className} style={style} role={title ? "img" : undefined} aria-label={title || undefined} aria-hidden={title ? undefined : true}>
      {/* Brass/cream dessert plate */}
      <ellipse cx="80" cy="122" rx="64" ry="17" fill="#FFF6E5" stroke={S} strokeWidth="4" />
      {/* Golden syrup sheen */}
      <ellipse cx="80" cy="118" rx="48" ry="11" fill="#FFD26A" stroke="#D98216" strokeWidth="2.5" />

      {/* Pleated scalloped kachori base */}
      <path d="M30 96C30 62 52 44 80 44C108 44 130 62 130 96C130 112 108 120 80 120C52 120 30 112 30 96Z" fill="#D98216" stroke={S} strokeWidth="4" strokeLinejoin="round" />
      {/* Glossy syrup-glazed upper shell */}
      <path d="M34 86C38 56 56 44 80 44C104 44 122 56 126 86C116 98 100 104 80 104C60 104 44 98 34 86Z" fill="#FFB31A" stroke={S} strokeWidth="4" strokeLinejoin="round" />

      {/* Flaky braided rim ticks */}
      <path d="M40 84L44 98M54 90L56 105M68 94L69 109M82 95L82 110M96 93L95 108M110 89L107 104M120 83L116 97" stroke={S} strokeWidth="3" strokeLinecap="round" />

      {/* Sugar-glazed top drizzle lines */}
      <path d="M52 60C62 54 74 52 86 54" stroke="#FFF6E5" strokeWidth="5" strokeLinecap="round" />
      <path d="M48 72C64 66 88 64 110 70" stroke="#FFF6E5" strokeWidth="4" strokeLinecap="round" />

      {/* Pistachio slivers & almond flakes on top */}
      <rect x="64" y="48" width="12" height="5" rx="2.5" transform="rotate(-22 64 48)" fill="#2A7A58" stroke={S} strokeWidth="2.5" />
      <rect x="86" y="47" width="13" height="5" rx="2.5" transform="rotate(16 86 47)" fill="#2A7A58" stroke={S} strokeWidth="2.5" />
      <rect x="74" y="62" width="12" height="5" rx="2.5" transform="rotate(6 74 62)" fill="#FFF6E5" stroke={S} strokeWidth="2.5" />
      <rect x="54" y="67" width="10" height="4.5" rx="2" transform="rotate(-35 54 67)" fill="#2A7A58" stroke={S} strokeWidth="2" />
      {/* Saffron strands */}
      <path d="M98 62C102 58 106 60 110 56" stroke="#C8321F" strokeWidth="3.5" strokeLinecap="round" />
      <path d="M70 57C74 54 78 56 80 52" stroke="#C8321F" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

/* ---- 3. Samosa (3D folded Indian pyramid pastry with crisp seam & chutney) ---- */
export function Samosa({ size = 160, className = "", style, title }) {
  return (
    <svg width={size} height={size} viewBox="0 0 160 160" fill="none" className={className} style={style} role={title ? "img" : undefined} aria-label={title || undefined} aria-hidden={title ? undefined : true}>
      {/* Plate shadow ellipse */}
      <ellipse cx="82" cy="126" rx="64" ry="14" fill="#FFF6E5" stroke={S} strokeWidth="4" />

      {/* Back right dark-golden cone face */}
      <path d="M84 26L134 110C136 114 132 120 124 122L88 126L76 28C78 24 82 24 84 26Z" fill="#C97312" stroke={S} strokeWidth="4" strokeLinejoin="round" />

      {/* Main lit front triangular face */}
      <path d="M80 26L92 126L28 118C22 117 20 111 23 106L74 28C76 24 79 24 80 26Z" fill="#FFB31A" stroke={S} strokeWidth="4" strokeLinejoin="round" />

      {/* Overlapping sealed diagonal fold flap */}
      <path d="M74 34L88 110L34 106" stroke="#E09412" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M80 26L92 126" stroke={S} strokeWidth="4" strokeLinecap="round" />

      {/* Crimped bottom sealed ridge */}
      <path d="M26 112L92 119L132 112" stroke={S} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M36 113L35 120M50 114L49 122M64 116L63 124M78 117L77 125M104 117L105 124M118 114L120 121" stroke={S} strokeWidth="3" strokeLinecap="round" />

      {/* Crispy fried pastry texture blisters */}
      <ellipse cx="62" cy="70" rx="5" ry="3" transform="rotate(-15 62 70)" fill="#E09412" stroke="#9E4E0A" strokeWidth="1.5" />
      <ellipse cx="48" cy="92" rx="4" ry="2.5" transform="rotate(10 48 92)" fill="#E09412" stroke="#9E4E0A" strokeWidth="1.5" />
      <ellipse cx="72" cy="94" rx="4.5" ry="2.5" fill="#E09412" stroke="#9E4E0A" strokeWidth="1.5" />
      <ellipse cx="102" cy="84" rx="4" ry="2.5" transform="rotate(18 102 84)" fill="#A85B0A" />

      {/* Glossy red chilli chutney bowl beside base */}
      <path d="M18 108C22 104 34 106 38 116C34 124 20 124 16 118C14 114 16 110 18 108Z" fill="#C8321F" stroke={S} strokeWidth="3" />
    </svg>
  );
}

/* ---- 4. Sev (Overflowing crispy golden strand mound in teal katori) ---- */
export function Sev({ size = 160, className = "", style, title }) {
  return (
    <svg width={size} height={size} viewBox="0 0 160 160" fill="none" className={className} style={style} role={title ? "img" : undefined} aria-label={title || undefined} aria-hidden={title ? undefined : true}>
      {/* Dense crispy sev mound base */}
      <path d="M26 88C28 50 52 34 80 34C108 34 132 50 134 88H26Z" fill="#FFB31A" stroke={S} strokeWidth="4" strokeLinejoin="round" />
      {/* Secondary dark-fried texture layer */}
      <path d="M36 86C42 58 60 44 82 44C104 44 120 60 124 86" fill="#E89B00" />
      {/* Dense crisp criss-cross sev sticks (looks crunchy, not wormy!) */}
      <g stroke={S} strokeWidth="3" strokeLinecap="round">
        <path d="M44 78L62 56" />
        <path d="M56 80L78 48" />
        <path d="M72 82L96 52" />
        <path d="M88 80L112 58" />
        <path d="M42 62L66 78" />
        <path d="M62 50L92 78" />
        <path d="M84 48L114 74" />
        <path d="M100 56L122 80" />
        <path d="M50 70L82 64" />
        <path d="M76 68L108 64" />
      </g>
      {/* Lighter fried golden highlight sticks on top */}
      <g stroke="#FFE082" strokeWidth="4" strokeLinecap="round">
        <path d="M50 74L70 50" />
        <path d="M68 74L92 48" />
        <path d="M90 72L110 56" />
        <path d="M56 58L84 68" />
      </g>
      {/* Whole clove / chilli masala flecks */}
      <circle cx="64" cy="60" r="3" fill="#C8321F" />
      <circle cx="96" cy="58" r="3" fill="#C8321F" />
      <circle cx="78" cy="76" r="2.8" fill="#C8321F" />
      <circle cx="110" cy="72" r="2.5" fill={S} />
      <circle cx="48" cy="74" r="2.5" fill={S} />

      {/* Teal scalloped katori bowl */}
      <path d="M22 88H138C134 118 112 132 80 132C48 132 26 118 22 88Z" fill="#1F5C63" stroke={S} strokeWidth="4" strokeLinejoin="round" />
      <path d="M28 96H132" stroke="#FFF6E5" strokeWidth="3.5" strokeLinecap="round" />
      <path d="M36 108C50 116 110 116 124 108" stroke="#154247" strokeWidth="4" strokeLinecap="round" />
      {/* Base foot ring */}
      <path d="M58 132H102" stroke={S} strokeWidth="5" strokeLinecap="round" />
    </svg>
  );
}

/* ---- 5. Bhujia / Dal Moth (Tall crunchy bowl with peanuts & mint) ---- */
export function Bhujia({ size = 160, className = "", style, title }) {
  return (
    <svg width={size} height={size} viewBox="0 0 160 160" fill="none" className={className} style={style} role={title ? "img" : undefined} aria-label={title || undefined} aria-hidden={title ? undefined : true}>
      {/* Mound of crispy lentils & mixture */}
      <path d="M28 84C30 48 54 32 80 32C106 32 130 48 132 84H28Z" fill="#E89B00" stroke={S} strokeWidth="4" strokeLinejoin="round" />
      {/* Crunchy dal moth pellets & peanuts */}
      <ellipse cx="64" cy="56" rx="9" ry="5" transform="rotate(-24 64 56)" fill="#FFF6E5" stroke={S} strokeWidth="2.5" />
      <ellipse cx="94" cy="52" rx="9" ry="5" transform="rotate(18 94 52)" fill="#D96B27" stroke={S} strokeWidth="2.5" />
      <ellipse cx="80" cy="68" rx="8" ry="4.5" transform="rotate(-8 80 68)" fill="#FFB31A" stroke={S} strokeWidth="2.5" />
      <ellipse cx="52" cy="72" rx="8" ry="4.5" transform="rotate(28 52 72)" fill="#D96B27" stroke={S} strokeWidth="2.5" />
      <ellipse cx="106" cy="70" rx="8.5" ry="5" transform="rotate(-20 106 70)" fill="#FFF6E5" stroke={S} strokeWidth="2.5" />
      {/* Crisp spice dots */}
      <circle cx="78" cy="46" r="3" fill="#C8321F" />
      <circle cx="48" cy="60" r="2.5" fill={S} />
      <circle cx="114" cy="58" r="2.5" fill="#C8321F" />
      <circle cx="92" cy="76" r="2.5" fill={S} />
      <circle cx="64" cy="76" r="2.5" fill="#2A7A58" />
      {/* Mint garnish leaf */}
      <path d="M98 40C106 26 122 26 126 36C118 46 106 48 98 40Z" fill="#2A7A58" stroke={S} strokeWidth="3.5" strokeLinejoin="round" />

      {/* Maroon heritage bowl */}
      <path d="M22 84H138C133 116 112 132 80 132C48 132 27 116 22 84Z" fill="#5E1A20" stroke={S} strokeWidth="4" strokeLinejoin="round" />
      {/* Lehariya marigold wave stripe on bowl */}
      <path d="M30 102Q46 92 62 102T94 102T130 102" stroke="#FFB31A" strokeWidth="5" strokeLinecap="round" fill="none" />
      <path d="M58 132H102" stroke={S} strokeWidth="5" strokeLinecap="round" />
    </svg>
  );
}

/* ---- 6. Chilli ---- */
export function Chilli({ size = 128, className = "", style, title }) {
  return (
    <svg width={size} height={size} viewBox="0 0 128 128" fill="none" className={className} style={style} role={title ? "img" : undefined} aria-label={title || undefined} aria-hidden={title ? undefined : true}>
      <path d="M84 26c6-8 16-12 24-8" stroke="#2A7A58" strokeWidth="8" strokeLinecap="round" />
      <path d="M84 26c6-8 16-12 24-8" stroke={S} strokeWidth="3.5" strokeLinecap="round" />
      <path d="M76 34c4-8 14-12 22-6-2 10-8 14-16 14l-6-8Z" fill="#2A7A58" stroke={S} strokeWidth="4" strokeLinejoin="round" />
      <path d="M84 40C72 68 50 92 20 104C22 108 32 112 46 106C76 94 98 68 96 42L84 40Z" fill="#C8321F" stroke={S} strokeWidth="4" strokeLinejoin="round" />
      <path d="M78 52c-8 18-24 34-42 42" stroke="#FFF6E5" strokeWidth="4" strokeLinecap="round" opacity="0.9" />
    </svg>
  );
}

/* ---- 7. Coriander ---- */
export function Coriander({ size = 128, className = "", style, title }) {
  return (
    <svg width={size} height={size} viewBox="0 0 128 128" fill="none" className={className} style={style} role={title ? "img" : undefined} aria-label={title || undefined} aria-hidden={title ? undefined : true}>
      <path d="M64 112V40" stroke={S} strokeWidth="4" strokeLinecap="round" />
      <path d="M64 16c16 0 24 14 14 26-4 5-10 8-14 8s-10-3-14-8C40 30 48 16 64 16Z" fill="#2A7A58" stroke={S} strokeWidth="4" strokeLinejoin="round" />
      <path d="M64 68c-8-14-26-18-38-6 0 18 14 26 28 20 4-2 8-8 10-14Z" fill="#39966D" stroke={S} strokeWidth="4" strokeLinejoin="round" />
      <path d="M64 62c8-14 26-18 38-6 0 18-14 26-28 20-4-2-8-8-10-14Z" fill="#39966D" stroke={S} strokeWidth="4" strokeLinejoin="round" />
      <path d="M40 68l16 4M88 62l-16 4M64 26v14" stroke={S} strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

/* ---- Dedicated Conceptual Line Icons (S7 Trust Badges & S8 How It Works) ---- */
export function StorefrontIcon({ size = 56 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <path d="M10 26L14 12H50L54 26" fill="#FFB31A" stroke={S} strokeWidth="3.5" strokeLinejoin="round" />
      <path d="M8 26C8 31 12 34 16 34C20 34 24 31 24 26C24 31 28 34 32 34C36 34 40 31 40 26C40 31 44 34 48 34C52 34 56 31 56 26" fill="#C8321F" stroke={S} strokeWidth="3.5" strokeLinejoin="round" />
      <path d="M14 34V52H50V34" fill="#FFF6E5" stroke={S} strokeWidth="3.5" strokeLinejoin="round" />
      <rect x="25" y="40" width="14" height="12" fill="#1F5C63" stroke={S} strokeWidth="3" />
    </svg>
  );
}

export function SharedBagIcon({ size = 56 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <path d="M22 22V18C22 12.5 26.5 8 32 8C37.5 8 42 12.5 42 18V22" stroke={S} strokeWidth="3.5" strokeLinecap="round" />
      <path d="M14 22H50L54 54H10L14 22Z" fill="#FFB31A" stroke={S} strokeWidth="3.5" strokeLinejoin="round" />
      <path d="M22 36L29 43L43 29" stroke={S} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function PriceShieldIcon({ size = 56 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <path d="M32 8L52 16V30C52 43 43 51 32 56C21 51 12 43 12 30V16L32 8Z" fill="#1F5C63" stroke={S} strokeWidth="3.5" strokeLinejoin="round" />
      <path d="M24 32L30 38L42 24" stroke="#FFB31A" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function UpiCardIcon({ size = 56 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <rect x="8" y="16" width="48" height="32" rx="6" fill="#FFB31A" stroke={S} strokeWidth="3.5" />
      <path d="M8 26H56" stroke={S} strokeWidth="3.5" />
      <path d="M24 34H34M24 39H32M27 34C30 34 31 36 31 38C31 40 29 41 25 41L31 45" stroke={S} strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="45" cy="39" r="4" fill="#C8321F" stroke={S} strokeWidth="2" />
    </svg>
  );
}

export function PackBoxIcon({ size = 56 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <path d="M10 22L32 10L54 22V44L32 56L10 44V22Z" fill="#FFB31A" stroke={S} strokeWidth="3.5" strokeLinejoin="round" />
      <path d="M10 22L32 34L54 22" stroke={S} strokeWidth="3.5" strokeLinejoin="round" />
      <path d="M32 34V56" stroke={S} strokeWidth="3.5" />
      <path d="M22 15.5L44 27.5" stroke="#C8321F" strokeWidth="4" strokeLinecap="round" />
    </svg>
  );
}

export function DeliveryTruckIcon({ size = 56 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <rect x="6" y="18" width="32" height="24" rx="3" fill="#FFF6E5" stroke={S} strokeWidth="3.5" />
      <path d="M38 24H49L56 34V42H38V24Z" fill="#FFB31A" stroke={S} strokeWidth="3.5" strokeLinejoin="round" />
      <path d="M12 30H30" stroke="#1F5C63" strokeWidth="4" strokeLinecap="round" />
      <circle cx="18" cy="46" r="6" fill={S} />
      <circle cx="18" cy="46" r="2.5" fill="#FFF6E5" />
      <circle cx="46" cy="46" r="6" fill={S} />
      <circle cx="46" cy="46" r="2.5" fill="#FFF6E5" />
    </svg>
  );
}

/* ---- Brand Wordmark Emblem (small crisp Lehariya wave circle for Header) ---- */
export function BrandMark({ size = 38 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" aria-hidden="true">
      <circle cx="24" cy="24" r="21" fill="#FFB31A" stroke={S} strokeWidth="3.5" />
      <path d="M6 20Q15 12 24 20T42 20" stroke={S} strokeWidth="3.5" strokeLinecap="round" fill="none" />
      <path d="M8 29Q16 21 24 29T40 29" stroke="#1F5C63" strokeWidth="3.5" strokeLinecap="round" fill="none" />
      <circle cx="24" cy="12" r="3" fill="#C8321F" />
    </svg>
  );
}

export const SNACK_ART = {
  "pyaz-kachori": PyazKachori,
  "mawa-kachori": MawaKachori,
  "samosa": Samosa,
  "sev": Sev,
  "bhujia": Bhujia,
  "chilli": Chilli,
  "coriander": Coriander,
};

export default function SnackIcon({ name = "pyaz-kachori", ...props }) {
  const Component = SNACK_ART[name] || PyazKachori;
  return <Component {...props} />;
}
