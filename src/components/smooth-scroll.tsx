"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

/** Lenis smooth scroll driven by GSAP's ticker so ScrollTrigger stays in sync. Off for reduced motion. */
export function SmoothScroll() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gsap.registerPlugin(ScrollTrigger);
    // lerp is the fraction of the remaining distance covered each frame: lower
    // is a longer, more obvious glide. 0.12 settled in about seven tenths of a
    // second, which read as ordinary scrolling; 0.075 is long enough to feel
    // deliberate without the page sliding on after the hand has stopped.
    const lenis = new Lenis({
      lerp: 0.075,
      wheelMultiplier: 0.95,
      anchors: { offset: -80 },
    });
    lenis.on("scroll", ScrollTrigger.update);
    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
    };
  }, []);
  return null;
}
