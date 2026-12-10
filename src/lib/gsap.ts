"use client";

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { DrawSVGPlugin } from "gsap/DrawSVGPlugin";
import { Flip } from "gsap/Flip";
import { CustomEase } from "gsap/CustomEase";
import { useGSAP } from "@gsap/react";

let registered = false;

if (typeof window !== "undefined" && !registered) {
  gsap.registerPlugin(ScrollTrigger, SplitText, DrawSVGPlugin, Flip, CustomEase, useGSAP);
  // The single easing curve of the brand: a long, controlled deceleration.
  CustomEase.create("brand", "0.22, 1, 0.36, 1");
  // A balanced curve for state changes (accordions, menu, morphs).
  CustomEase.create("swift", "0.65, 0, 0.35, 1");
  gsap.defaults({ ease: "brand", duration: 1 });
  registered = true;
}

/** Media queries shared by every animated component (used with gsap.matchMedia). */
export const MQ = {
  motion: "(prefers-reduced-motion: no-preference)",
  reduce: "(prefers-reduced-motion: reduce)",
  desktop: "(min-width: 1024px)",
  mobile: "(max-width: 1023.98px)",
  fine: "(pointer: fine)",
} as const;

export const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia(MQ.reduce).matches;

/** Tells the pre-hydration guard that animated content is now managed by JS. */
export const markMotionReady = () => {
  if (typeof document !== "undefined") document.documentElement.classList.add("motion-ready");
};

export { gsap, ScrollTrigger, SplitText, Flip, useGSAP };
