"use client";

import { useEffect } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

/**
 * Site-wide scroll motion, synced to Lenis via GSAP ScrollTrigger.
 * Off entirely under prefers-reduced-motion.
 *
 * Everything here animates *towards* its final state and never away from it.
 * The hidden starting state lives in globals.css under `html.js`, so a block
 * is already invisible the first time it paints. A `gsap.from()` cannot do
 * that: it runs only after hydration, so the content appears at full strength
 * and is then pulled back to nothing — a flicker on every load, worst on the
 * slowest machines, which are the ones least able to spare it.
 *
 * Each tween clears the properties it touched when it finishes, leaving no
 * inline styles behind to fight the stylesheet later.
 */
export function ScrollChoreography() {
  useEffect(() => {
    // The scripts made it, so the blanket reveal in globals.css is not needed.
    const fallback = (window as unknown as { __revealFallback?: number }).__revealFallback;
    if (fallback) window.clearTimeout(fallback);

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gsap.registerPlugin(ScrollTrigger);

    const ctx = gsap.context(() => {
      // 1. Single blocks: headings, copy, list rows.
      gsap.utils.toArray<HTMLElement>(".settle").forEach((el) => {
        gsap.to(el, {
          y: 0,
          opacity: 1,
          duration: 0.8,
          ease: "expo.out",
          onStart: () => el.classList.add("is-in"),
          clearProps: "transform,opacity",
          scrollTrigger: { trigger: el, start: "top 90%", once: true },
        });
      });

      // 2. Groups that arrive in reading order: the lead's kicker, headline,
      // dek and meta line; the row of cards under it.
      gsap.utils.toArray<HTMLElement>("[data-stagger]").forEach((group) => {
        const items = gsap.utils.toArray<HTMLElement>(":scope > *", group);
        if (!items.length) return;
        gsap.to(items, {
          y: 0,
          opacity: 1,
          duration: 0.7,
          ease: "expo.out",
          stagger: 0.07,
          onStart: () => items.forEach((el) => el.classList.add("is-in")),
          clearProps: "transform,opacity",
          scrollTrigger: { trigger: group, start: "top 92%", once: true },
        });
      });

      // 3. Gold baseline rules draw left to right.
      gsap.utils.toArray<HTMLElement>("[data-rule-draw]").forEach((el) => {
        gsap.to(el, {
          scaleX: 1,
          duration: 0.9,
          ease: "expo.out",
          onStart: () => el.classList.add("is-in"),
          clearProps: "transform",
          scrollTrigger: { trigger: el, start: "top 94%", once: true },
        });
      });

      // 4. Pictures drift against their crop as the page moves. The frame
      // stays put and only the image inside it travels, so nothing reflows.
      gsap.utils.toArray<HTMLElement>("[data-parallax]").forEach((frame) => {
        const img = frame.querySelector<HTMLElement>("img");
        if (!img) return;
        gsap.fromTo(
          img,
          { yPercent: -3.5 },
          {
            yPercent: 3.5,
            ease: "none",
            scrollTrigger: { trigger: frame, start: "top bottom", end: "bottom top", scrub: 0.5 },
          },
        );
      });

      // 5. Continuous drift on framed artwork that opted in by class.
      gsap.utils.toArray<HTMLElement>(".settle-tilt").forEach((el, i) => {
        const shift = i % 2 === 0 ? -20 : 20;
        gsap.fromTo(
          el,
          { y: -shift },
          {
            y: shift,
            ease: "none",
            scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: 0.6 },
          },
        );
      });
    });

    // Images arrive after first paint and change how tall the page is, so every
    // trigger measured before that is measuring the wrong document. Re-measure
    // once everything has loaded.
    //
    // Nothing is force-revealed here. An earlier version swept the page after a
    // couple of seconds and showed anything still invisible — which is every
    // block below the fold, waiting its turn. They all appeared at once, in a
    // burst, and the reveals became pointless. The real guard against a page
    // that never reveals is the timer in the layout, cancelled above: it only
    // fires when this component never mounted at all.
    const refresh = () => ScrollTrigger.refresh();
    window.addEventListener("load", refresh);

    return () => {
      window.removeEventListener("load", refresh);
      ctx.revert();
    };
  }, []);

  return null;
}
