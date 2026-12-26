import React from "react";

/* ==========================================================================
   Kota Swaad — Original Unified Snack SVG Set (Stage 1)
   Every illustration shares:
   - viewBox="0 0 128 128"
   - Stroke: #5E1A20 (Maroon), strokeWidth="4", round caps & joins
   - Flat Rajasthani palette fills (Marigold, Cream, Chilli, Teal, Warm Crust)
   Items: PyazKachori, MawaKachori, Samosa, Sev, Bhujia, Chilli, Coriander
   ========================================================================== */

const S = "#5E1A20";
const SW = 4;

export function PyazKachori({ size = 128, className = "", style, title }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 128 128"
      fill="none"
      className={className}
      style={style}
      role={title ? "img" : undefined}
      aria-label={title || undefined}
      aria-hidden={title ? undefined : true}
    >
      {/* Flaky puffed round kachori body */}
      <ellipse cx="64" cy="70" rx="50" ry="38" fill="#E89B24" stroke={S} strokeWidth={SW} />
      <ellipse cx="64" cy="63" rx="46" ry="31" fill="#FFB31A" stroke={S} strokeWidth={SW} />
      {/* Crispy top ridge & steam blisters */}
      <path d="M36 58c8-10 48-10 56 0" stroke={S} strokeWidth={SW} strokeLinecap="round" />
      <path d="M44 46c3-4 9-4 12 0" stroke={S} strokeWidth={SW} strokeLinecap="round" />
      <path d="M72 44c3-4 10-3 12 2" stroke={S} strokeWidth={SW} strokeLinecap="round" />
      {/* Chutney & spiced onion peeking crack */}
      <path d="M44 74c8 6 32 6 40 0" stroke={S} strokeWidth={SW} strokeLinecap="round" />
      <path d="M52 75c4-4 8-4 12 0s8 4 12 0" fill="#C8321F" stroke={S} strokeWidth={SW} strokeLinejoin="round" />
      {/* Tiny crisp crust flecks */}
      <circle cx="34" cy="66" r="2.5" fill={S} />
      <circle cx="94" cy="68" r="2.5" fill={S} />
      <circle cx="62" cy="54" r="2" fill={S} />
      {/* Leaf garnish */}
      <path d="M84 36c6-12 18-16 26-10-4 12-14 20-26 10Z" fill="#2A7A58" stroke={S} strokeWidth={SW} strokeLinejoin="round" />
      <path d="M86 35l17-6" stroke={S} strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

export function MawaKachori({ size = 128, className = "", style, title }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 128 128"
      fill="none"
      className={className}
      style={style}
      role={title ? "img" : undefined}
      aria-label={title || undefined}
      aria-hidden={title ? undefined : true}
    >
      {/* Syrup pool */}
      <ellipse cx="64" cy="96" rx="52" ry="13" fill="#FFD26A" stroke={S} strokeWidth={SW} />
      {/* Royal puffy shell */}
      <ellipse cx="64" cy="66" rx="46" ry="34" fill="#E89B24" stroke={S} strokeWidth={SW} />
      <ellipse cx="64" cy="59" rx="40" ry="26" fill="#FFB31A" stroke={S} strokeWidth={SW} />
      {/* Crown open split showing creamy mawa filling */}
      <path d="M40 50c4-14 44-14 48 0-8 10-40 10-48 0Z" fill="#FFF6E5" stroke={S} strokeWidth={SW} strokeLinejoin="round" />
      {/* Pistachio slivers */}
      <rect x="50" y="42" width="10" height="5" rx="2.5" transform="rotate(-18 50 42)" fill="#2A7A58" stroke={S} strokeWidth="2.5" />
      <rect x="68" y="40" width="10" height="5" rx="2.5" transform="rotate(14 68 40)" fill="#2A7A58" stroke={S} strokeWidth="2.5" />
      {/* Saffron strands */}
      <path d="M58 50c4-4 8 0 12-4" stroke="#C8321F" strokeWidth="3.5" strokeLinecap="round" />
      <path d="M62 36l2 5" stroke="#C8321F" strokeWidth="3" strokeLinecap="round" />
      {/* Decorative syrup drips */}
      <path d="M36 72c0 8 6 12 6 6" stroke="#FFF6E5" strokeWidth="3.5" strokeLinecap="round" />
      <path d="M90 70c0 10-6 14-6 6" stroke="#FFF6E5" strokeWidth="3.5" strokeLinecap="round" />
    </svg>
  );
}

export function Samosa({ size = 128, className = "", style, title }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 128 128"
      fill="none"
      className={className}
      style={style}
      role={title ? "img" : undefined}
      aria-label={title || undefined}
      aria-hidden={title ? undefined : true}
    >
      {/* Crisp triangle puff */}
      <path
        d="M64 16L114 96C116 100 113 106 108 106H20C15 106 12 100 14 96L64 16Z"
        fill="#E89B24"
        stroke={S}
        strokeWidth={SW}
        strokeLinejoin="round"
      />
      {/* Lit front fold */}
      <path
        d="M64 16L82 106H20C15 106 12 100 14 96L64 16Z"
        fill="#FFB31A"
        stroke={S}
        strokeWidth={SW}
        strokeLinejoin="round"
      />
      {/* Folded bottom crimps */}
      <path d="M24 94h80" stroke={S} strokeWidth={SW} strokeLinecap="round" />
      <path d="M34 94v12M50 94v12M66 94v12M82 94v12M96 94v12" stroke={S} strokeWidth="3.5" strokeLinecap="round" />
      {/* Crispy blisters */}
      <circle cx="52" cy="58" r="3" fill={S} />
      <circle cx="42" cy="76" r="2.5" fill={S} />
      <circle cx="66" cy="72" r="2.5" fill={S} />
      {/* Chilli chutney dip mark */}
      <path d="M64 16c-5 8-12 12-16 18 6 4 14 4 20 0-2-6-3-12-4-18Z" fill="#C8321F" stroke={S} strokeWidth="3.5" strokeLinejoin="round" />
    </svg>
  );
}

export function Sev({ size = 128, className = "", style, title }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 128 128"
      fill="none"
      className={className}
      style={style}
      role={title ? "img" : undefined}
      aria-label={title || undefined}
      aria-hidden={title ? undefined : true}
    >
      {/* Mound of crunchy golden sev */}
      <ellipse cx="64" cy="96" rx="46" ry="12" fill="#E89B24" stroke={S} strokeWidth={SW} />
      {/* Bold interwoven strands */}
      <path d="M26 88c12-22 24 8 36-18s26 12 40-10" stroke="#FFB31A" strokeWidth="14" strokeLinecap="round" />
      <path d="M26 88c12-22 24 8 36-18s26 12 40-10" stroke={S} strokeWidth={SW} strokeLinecap="round" />

      <path d="M24 68c14-24 30 6 44-24s20 8 36-12" stroke="#FFD26A" strokeWidth="13" strokeLinecap="round" />
      <path d="M24 68c14-24 30 6 44-24s20 8 36-12" stroke={S} strokeWidth={SW} strokeLinecap="round" />

      <path d="M38 96c8-20 26 2 34-26s18 6 24-8" stroke="#FFB31A" strokeWidth="12" strokeLinecap="round" />
      <path d="M38 96c8-20 26 2 34-26s18 6 24-8" stroke={S} strokeWidth={SW} strokeLinecap="round" />

      {/* Spice specks */}
      <circle cx="48" cy="48" r="3" fill="#C8321F" />
      <circle cx="76" cy="56" r="3" fill="#C8321F" />
      <circle cx="62" cy="80" r="3" fill="#C8321F" />
      <circle cx="88" cy="76" r="2.5" fill={S} />
    </svg>
  );
}

export function Bhujia({ size = 128, className = "", style, title }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 128 128"
      fill="none"
      className={className}
      style={style}
      role={title ? "img" : undefined}
      aria-label={title || undefined}
      aria-hidden={title ? undefined : true}
    >
      {/* Classic snack bowl */}
      <path d="M20 74h88c-3 26-19 38-44 38S23 100 20 74Z" fill="#1F5C63" stroke={S} strokeWidth={SW} strokeLinejoin="round" />
      <path d="M34 90h60" stroke="#FFF6E5" strokeWidth="4" strokeLinecap="round" />
      {/* Crispy bhujia pile */}
      <path d="M24 74c2-24 22-38 40-38s38 14 40 38H24Z" fill="#FFB31A" stroke={S} strokeWidth={SW} strokeLinejoin="round" />
      {/* Texture squiggles */}
      <path d="M38 66c6-10 12 4 18-8s10 4 16-6 12 6 18-4" stroke={S} strokeWidth={SW} strokeLinecap="round" />
      <path d="M32 54c8-6 14 2 22-4s14 2 22-2" stroke={S} strokeWidth="3.5" strokeLinecap="round" />
      {/* Scattered flying strands */}
      <path d="M40 24c8 2 10 8 18 4" stroke="#E89B24" strokeWidth="6" strokeLinecap="round" />
      <path d="M40 24c8 2 10 8 18 4" stroke={S} strokeWidth="3" strokeLinecap="round" />
      <path d="M76 22c6-4 12 0 16 6" stroke="#C8321F" strokeWidth="4" strokeLinecap="round" />
    </svg>
  );
}

export function Chilli({ size = 128, className = "", style, title }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 128 128"
      fill="none"
      className={className}
      style={style}
      role={title ? "img" : undefined}
      aria-label={title || undefined}
      aria-hidden={title ? undefined : true}
    >
      {/* Green stem */}
      <path d="M84 26c6-8 16-12 24-8" stroke="#2A7A58" strokeWidth="8" strokeLinecap="round" />
      <path d="M84 26c6-8 16-12 24-8" stroke={S} strokeWidth="3.5" strokeLinecap="round" />
      {/* Calyx cap */}
      <path d="M76 34c4-8 14-12 22-6-2 10-8 14-16 14l-6-8Z" fill="#2A7A58" stroke={S} strokeWidth={SW} strokeLinejoin="round" />
      {/* Curved bold red chilli body */}
      <path
        d="M84 40C72 68 50 92 20 104C22 108 32 112 46 106C76 94 98 68 96 42L84 40Z"
        fill="#C8321F"
        stroke={S}
        strokeWidth={SW}
        strokeLinejoin="round"
      />
      {/* Crisp flat highlight */}
      <path d="M78 52c-8 18-24 34-42 42" stroke="#FFF6E5" strokeWidth="4" strokeLinecap="round" opacity="0.85" />
    </svg>
  );
}

export function Coriander({ size = 128, className = "", style, title }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 128 128"
      fill="none"
      className={className}
      style={style}
      role={title ? "img" : undefined}
      aria-label={title || undefined}
      aria-hidden={title ? undefined : true}
    >
      {/* Center stem */}
      <path d="M64 112V40" stroke={S} strokeWidth={SW} strokeLinecap="round" />
      {/* Top scalloped leaf */}
      <path
        d="M64 16c16 0 24 14 14 26-4 5-10 8-14 8s-10-3-14-8C40 30 48 16 64 16Z"
        fill="#2A7A58"
        stroke={S}
        strokeWidth={SW}
        strokeLinejoin="round"
      />
      {/* Left leaf */}
      <path
        d="M64 68c-8-14-26-18-38-6 0 18 14 26 28 20 4-2 8-8 10-14Z"
        fill="#39966D"
        stroke={S}
        strokeWidth={SW}
        strokeLinejoin="round"
      />
      {/* Right leaf */}
      <path
        d="M64 62c8-14 26-18 38-6 0 18-14 26-28 20-4-2-8-8-10-14Z"
        fill="#39966D"
        stroke={S}
        strokeWidth={SW}
        strokeLinejoin="round"
      />
      {/* Veins */}
      <path d="M40 68l16 4M88 62l-16 4M64 26v14" stroke={S} strokeWidth="3" strokeLinecap="round" />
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
