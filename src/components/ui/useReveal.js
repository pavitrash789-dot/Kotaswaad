import { useEffect, useRef, useState } from "react";

/**
 * One-time IntersectionObserver reveal hook.
 * Immediately marks visible when prefers-reduced-motion is enabled.
 */
export function useReveal(options = { threshold: 0.14, rootMargin: "0px 0px -40px 0px" }) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(() => {
    if (typeof window === "undefined") return true;
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  });

  useEffect(() => {
    if (visible) return;
    const node = ref.current;
    if (!node || typeof IntersectionObserver === "undefined") {
      setVisible(true);
      return;
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setVisible(true);
        observer.disconnect();
      }
    }, options);
    observer.observe(node);
    return () => observer.disconnect();
  }, [visible]);

  return { ref, visible, className: `ks-reveal${visible ? " is-visible" : ""}` };
}
