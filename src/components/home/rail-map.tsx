"use client";

import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import { useReducedMotion } from "motion/react";
import { gsap } from "gsap";
import map from "@/data/bd-map.json";
import meta from "@/data/bd-meta.json";
import { MapLayers } from "@/components/map/map-layers";
import type { Incident, Verification } from "@/data/samples";

const useIso = typeof window === "undefined" ? useEffect : useLayoutEffect;

const districts = (meta as { districts: { id: string; cx: number; cy: number }[] }).districts;

const PIN: Record<Verification, string> = {
  verified: "var(--color-teal)",
  awaiting: "var(--color-gold)",
  false: "var(--color-overprint)",
  misleading: "var(--color-orange)",
};

/** One full turn of the sweep, in seconds. */
const PERIOD = 6;
/** Trailing wedge width in degrees, drawn as fading slices behind the leading edge. */
const WEDGE = 58;
const SLICES = 14;

/**
 * The Incident Watch rail map: the same ink map as /incidents — identical district
 * paths, rivers, division lines and grain. It starts as a bare outline, and one
 * turn of the radar paints the country in and drops every pin as the leading edge
 * reaches it. The sweep then retires; nothing loops.
 */
export function RailMap({ pins, label }: { pins: Incident[]; label: string }) {
  const reduce = useReducedMotion();
  const svgRef = useRef<SVGSVGElement>(null);
  const wedgeRef = useRef<SVGPathElement>(null);

  const cx = map.width / 2;
  const cy = map.height / 2;
  const radius = Math.hypot(map.width, map.height) / 2;

  /** Point on the sweep circle at `deg`, measured clockwise from straight up. */
  const point = useMemo(
    () => (deg: number) => {
      const r = ((deg - 90) * Math.PI) / 180;
      return `${cx + radius * Math.cos(r)} ${cy + radius * Math.sin(r)}`;
    },
    [cx, cy, radius],
  );

  /** Pie slice from 0deg round to `deg`: the area the radar has already revealed. */
  const pie = useMemo(
    () => (deg: number) => {
      if (deg <= 0) return "";
      if (deg >= 360) return `M ${cx} ${cy - radius} A ${radius} ${radius} 0 1 1 ${cx - 0.01} ${cy - radius} Z`;
      return `M ${cx} ${cy} L ${point(0)} A ${radius} ${radius} 0 ${deg > 180 ? 1 : 0} 1 ${point(deg)} Z`;
    },
    [cx, cy, radius, point],
  );

  // Pins, each with the sweep angle at which it should appear.
  const placed = useMemo(
    () =>
      pins
        .map((inc) => {
          const d = districts.find((x) => x.id === inc.district);
          if (!d) return null;
          const deg = (Math.atan2(d.cx - cx, cy - d.cy) * 180) / Math.PI;
          return { inc, x: d.cx, y: d.cy, at: ((deg % 360) + 360) % 360 };
        })
        .filter((p): p is { inc: Incident; x: number; y: number; at: number } => p !== null),
    [pins, cx, cy],
  );

  const slices = useMemo(
    () =>
      Array.from({ length: SLICES }, (_, i) => ({
        d: `M ${cx} ${cy} L ${point((-WEDGE * (i + 1)) / SLICES)} A ${radius} ${radius} 0 0 1 ${point((-WEDGE * i) / SLICES)} Z`,
        o: 0.1 * (1 - i / SLICES),
      })),
    [cx, cy, radius, point],
  );

  useIso(() => {
    const svg = svgRef.current;
    const wedge = wedgeRef.current;
    if (!svg || !wedge) return;
    if (reduce) {
      // no sweep: show the finished map at once
      wedge.setAttribute("d", pie(360));
      svg.dataset.drawn = "1";
      return;
    }

    let io: IntersectionObserver | undefined;
    const ctx = gsap.context(() => {
      const angle = { v: 0 };
      wedge.setAttribute("d", "");

      const tl = gsap.timeline({ paused: true });
      tl.set(svg, { opacity: 1 })
        .set(".rm-sweep", { opacity: 1 })
        // the revealed pie and the sweep arm turn together, exactly one revolution
        .to(
          angle,
          { v: 360, duration: PERIOD, ease: "none", onUpdate: () => wedge.setAttribute("d", pie(angle.v)) },
          0,
        )
        .to(".rm-sweep", { rotation: 360, duration: PERIOD, ease: "none", svgOrigin: `${cx} ${cy}` }, 0)
        .to(".rm-sweep", { opacity: 0, duration: 0.5, ease: "power1.out" }, PERIOD - 0.25);

      placed.forEach((p, i) => {
        const at = (p.at / 360) * PERIOD;
        // immediateRender:false, or GSAP paints every "from" state at build time
        // and the rings show up before the sweep has reached them
        tl.fromTo(
          `.rm-ring-${i}`,
          { attr: { r: 15 }, opacity: 0.65 },
          { attr: { r: 42 }, opacity: 0, duration: 1.1, ease: "power2.out", immediateRender: false },
          at,
        ).fromTo(
          `.rm-dot-${i}`,
          { scale: 0.2, opacity: 0 },
          { scale: 1, opacity: 1, duration: 0.5, ease: "back.out(2.4)", immediateRender: false },
          at,
        );
      });

      let started = false;
      io = new IntersectionObserver(
        ([e]) => {
          if (!e.isIntersecting || started) return;
          started = true;
          tl.play();
          io?.disconnect();
        },
        { threshold: 0.3 },
      );
      io.observe(svg);
    }, svg);

    svg.dataset.drawn = "1";
    return () => {
      io?.disconnect();
      ctx.revert();
    };
  }, [reduce, placed, cx, cy, pie]);

  return (
    <svg
      ref={svgRef}
      viewBox={map.viewBox}
      className="ink-map rail-map block h-auto w-full"
      role="img"
      aria-label={label}
      style={{ aspectRatio: `${map.width}/${map.height}` }}
    >
      <defs>
        {/* what is inside this mask shows only where the radar has already passed */}
        <mask id="rm-reveal" maskUnits="userSpaceOnUse">
          <path ref={wedgeRef} fill="#fff" d="" />
        </mask>
      </defs>

      {/* the country before the sweep reaches it: outline only, no colour */}
      <g aria-hidden>
        {map.divisions.map((dv: { id: string; d: string }) => (
          <path key={dv.id} d={dv.d} fill="none" stroke="var(--color-navy)" strokeWidth={1.6} strokeLinejoin="round" opacity={0.22} />
        ))}
      </g>

      {/* the painted map, revealed behind the leading edge */}
      <g mask="url(#rm-reveal)">
        <MapLayers />
      </g>

      {/* the sweep arm, clipped to the country; the clip sits on a static parent
          because a clip-path on the rotating group would turn with it */}
      <g clipPath="url(#bd-clip)" aria-hidden>
        <g className="rm-sweep" opacity={0}>
          {slices.map((s, i) => (
            <path key={i} d={s.d} fill="var(--color-navy)" opacity={s.o} />
          ))}
          <line x1={cx} y1={cy} x2={cx} y2={cy - radius} stroke="var(--color-teal)" strokeWidth={3} opacity={0.45} />
        </g>
      </g>

      {placed.map((p, i) => {
        const colour = PIN[p.inc.verification];
        return (
          <g key={p.inc.slug}>
            <circle className={`rm-ring-${i}`} cx={p.x} cy={p.y} r={15} fill="none" stroke={colour} strokeWidth={4} opacity={0} />
            <g className={`rm-dot-${i}`} opacity={reduce ? 1 : 0} style={{ transformBox: "fill-box", transformOrigin: "center" }}>
              {/* white disc so a pin reads against the teal wash, then its status ring */}
              <circle cx={p.x} cy={p.y} r={15} fill="var(--color-sheet)" />
              <circle cx={p.x} cy={p.y} r={15} fill="none" stroke={colour} strokeWidth={6} />
              <circle cx={p.x} cy={p.y} r={5} fill={colour} />
            </g>
          </g>
        );
      })}
    </svg>
  );
}
