import React from "react";

/**
 * Flat color-block card primitive (28px corners, zero gradients/glass).
 * tone: "marigold" | "teal" | "maroon" | "cream" | "white"
 */
export default function Card({
  as: Component = "div",
  tone = "cream",
  tilt = false,
  className = "",
  style,
  children,
  ...props
}) {
  const classes = `ks-card ks-card--${tone} ${tilt ? "ks-card-tilt" : ""} ${className}`.trim();
  return (
    <Component className={classes} style={style} {...props}>
      {children}
    </Component>
  );
}
