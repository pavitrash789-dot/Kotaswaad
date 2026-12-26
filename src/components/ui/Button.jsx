import React from "react";

/**
 * Flat pill button primitive.
 * variant: "primary" (Chilli, 1 per section) | "secondary" (Maroon) |
 *          "teal" | "outline" | "outline-light" | "ghost"
 * size: "sm" | "md" | "lg"
 */
export default function Button({
  as: Component = "button",
  variant = "primary",
  size = "md",
  className = "",
  children,
  ...props
}) {
  const sizeClass = size === "lg" ? "ks-btn-lg" : size === "sm" ? "ks-btn-sm" : "";
  const classes = `ks-btn ks-btn-${variant} ${sizeClass} ${className}`.trim();
  const extra = Component === "button" && !props.type ? { type: "button" } : {};

  return (
    <Component className={classes} {...extra} {...props}>
      {children}
    </Component>
  );
}
