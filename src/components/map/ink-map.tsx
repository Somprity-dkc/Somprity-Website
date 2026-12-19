"use client";

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion, MotionConfig, useReducedMotion } from "motion/react";
import { gsap } from "gsap";
import { DrawSVGPlugin } from "gsap/DrawSVGPlugin";
import { Archive, ChevronLeft, ChevronRight, ExternalLink, Flame, Landmark, List, Map as MapIcon, MapPin, MessageSquare, Mic, Newspaper, Pause, Play, RotateCcw, Route, ScanSearch, Share2, SkipBack, SkipForward, Square } from "lucide-react";
import meta from "@/data/bd-meta.json";
import type { Incident, SourceKind, Verification } from "@/data/samples";
import type { Locale } from "@/lib/i18n";
import { monthFmt, numberFmt, shortMonthFmt } from "@/lib/i18n";
import type { Dict } from "@/i18n/dict";
import { Stamp } from "@/components/stamp";

type District = (typeof meta.districts)[number];
const byId = new Map(meta.districts.map((x) => [x.id, x]));
const divById = new Map(meta.divisions.map((x) => [x.id, x]));
const DIV_CENTER = new Map(
  meta.divisions.map((div) => {
    const ds = meta.districts.filter((x) => x.division === div.id);
    return [div.id, { x: ds.reduce((s, d) => s + d.cx, 0) / ds.length, y: ds.reduce((s, d) => s + d.cy, 0) / ds.length }];
  }),
);
const STATUS_ORDER: Verification[] = ["verified", "awaiting", "misleading", "false"];
const FULL = `0 0 ${meta.width} ${meta.height}`;

const PIN: Record<Verification, string> = {
  awaiting: "var(--color-orange)",
  verified: "var(--color-navy)",
  misleading: "var(--color-orange-ink)",
  false: "var(--color-overprint)",
};

const SOURCE_ICON: Record<SourceKind, typeof Newspaper> = {
  news: Newspaper, social: MessageSquare, archive: Archive, interview: Mic, official: Landmark, reverse: ScanSearch,
};
const TOUR_MS = 4800;

const useIso = typeof window === "undefined" ? useEffect : useLayoutEffect;

function monthRange(items: Incident[]) {
  const sorted = [...new Set(items.map((i) => i.month))].sort();
  const [y0, m0] = sorted[0].split("-").map(Number);
  const [y1, m1] = sorted[sorted.length - 1].split("-").map(Number);
  const out: string[] = [];
  for (let y = y0, m = m0; y < y1 || (y === y1 && m <= m1); m === 12 ? (y++, (m = 1)) : m++) out.push(`${y}-${String(m).padStart(2, "0")}`);
  return out;
}
const asDate = (ym: string) => new Date(`${ym}-01T00:00:00Z`);

/** Cartographic geometric marker per verification status (distinct shape + color, no numbers). */
function GeoNode({
  status,
  x,
  y,
  r,
  fill,
  stroke,
  strokeWidth,
}: {
  status: Verification;
  x: number;
  y: number;
  r: number;
  fill: string;
  stroke: string;
  strokeWidth: number;
}) {
  if (status === "verified") {
    // Diamond
    const p = `${x},${y - r} ${x + r},${y} ${x},${y + r} ${x - r},${y}`;
    return <polygon points={p} fill={fill} stroke={stroke} strokeWidth={strokeWidth} strokeLinejoin="round" />;
  }
  if (status === "misleading") {
    // Upward triangle
    const h = r * 1.15;
    const p = `${x},${y - h} ${x + h},${y + r * 0.8} ${x - h},${y + r * 0.8}`;
    return <polygon points={p} fill={fill} stroke={stroke} strokeWidth={strokeWidth} strokeLinejoin="round" />;
  }
  if (status === "false") {
    // Hexagon
    const pts = Array.from({ length: 6 }, (_, i) => {
      const a = (i * Math.PI) / 3 - Math.PI / 6;
      return `${(x + Math.cos(a) * r).toFixed(1)},${(y + Math.sin(a) * r).toFixed(1)}`;
    }).join(" ");
    return <polygon points={pts} fill={fill} stroke={stroke} strokeWidth={strokeWidth} strokeLinejoin="round" />;
  }
  // awaiting: rotated square / rounded dot
  return <circle cx={x} cy={y} r={r * 0.9} fill={fill} stroke={stroke} strokeWidth={strokeWidth} />;
}

export function InkMap({
  lang,
  d,
  incidents,
  initial,
  tone = "incidents",
  children,
}: {
  lang: Locale;
  d: Dict["map"];
  incidents: Incident[];
  initial: string;
  tone?: "incidents" | "harmony";
  children: ReactNode;
}) {
  const isHarmony = tone === "harmony";
  const reduce = useReducedMotion();
  const months = useMemo(() => monthRange(incidents), [incidents]);
  const [monthIdx, setMonthIdx] = useState(months.length - 1);
  const [playing, setPlaying] = useState(false);
  const [status, setStatus] = useState<Verification | "all">("all");
  const [selected, setSelected] = useState<string | null>(initial);
  const [hover, setHover] = useState<string | null>(null);
  const [division, setDivision] = useState<string | null>(null);
  const [districtFocus, setDistrictFocus] = useState<string | null>(null);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const dragRef = useRef<{ x: number; y: number; px: number; py: number; moved: boolean } | null>(null);
  const draggedRef = useRef(false);
  const [listView, setListView] = useState(false);
  const [mapMode, setMapMode] = useState<"pins" | "heat">("pins");
  const [drawn, setDrawn] = useState(false);
  const [tour, setTour] = useState(false);
  const [tourIdx, setTourIdx] = useState(0);

  const nf = numberFmt(lang);
  const mf = monthFmt(lang);
  const smf = shortMonthFmt(lang);
  const name = (x: { bn: string; en: string }) => (lang === "bn" ? x.bn : x.en);

  const visible = useMemo(
    () => incidents.filter((i) => i.month <= months[monthIdx] && (status === "all" || i.verification === status)),
    [incidents, months, monthIdx, status],
  );
  const byDistrict = useMemo(() => {
    const m = new Map<string, Incident[]>();
    for (const i of visible) m.set(i.district, [...(m.get(i.district) ?? []), i]);
    for (const list of m.values()) list.sort((a, b) => b.month.localeCompare(a.month));
    return m;
  }, [visible]);

  const byDivision = useMemo(() => {
    const m = new Map<string, Incident[]>();
    for (const i of visible) {
      const divId = byId.get(i.district)?.division;
      if (!divId) continue;
      m.set(divId, [...(m.get(divId) ?? []), i]);
    }
    return m;
  }, [visible]);

  const monthCounts = useMemo(
    () => months.map((m) => incidents.filter((i) => i.month === m && (status === "all" || i.verification === status)).length),
    [months, incidents, status],
  );
  const maxMonthCount = Math.max(1, ...monthCounts);
  const maxDistrictCount = Math.max(1, ...[...byDistrict.values()].map((l) => l.length));

  const current = visible.find((i) => i.slug === selected) ?? null;
  const distList = current ? (byDistrict.get(current.district) ?? [current]) : [];
  const distIdx = current ? Math.max(0, distList.findIndex((i) => i.slug === current.slug)) : 0;

  // ---- tour: fly through up to 10 incidents spread across the timeline ----
  const tourList = useMemo(() => {
    const filtered = incidents
      .filter((i) => status === "all" || i.verification === status)
      .sort((a, b) => a.month.localeCompare(b.month));
    if (filtered.length <= 10) return filtered;
    const out: Incident[] = [];
    for (let k = 0; k < 10; k++) {
      out.push(filtered[Math.floor((k * (filtered.length - 1)) / 9)]);
    }
    return out;
  }, [incidents, status]);
  useEffect(() => {
    if (!tour) return;
    const inc = tourList[tourIdx];
    if (!inc) {
      setTour(false);
      setDistrictFocus(null);
      setDivision(null);
      setMonthIdx(months.length - 1);
      return;
    }
    const mIdx = months.indexOf(inc.month);
    if (mIdx >= 0) setMonthIdx(mIdx);
    setDistrictFocus(null);
    setDivision(byId.get(inc.district)!.division);
    setPan({ x: 0, y: 0 });
    setSelected(inc.slug);
    const id = setTimeout(() => setTourIdx((i) => i + 1), TOUR_MS);
    return () => clearTimeout(id);
  }, [tour, tourIdx, tourList, months]);
  const startTour = () => {
    if (!tourList.length) return;
    const top = wrapRef.current?.getBoundingClientRect().top;
    if (top !== undefined) window.scrollTo({ top: top + window.scrollY - 140, behavior: reduce ? "auto" : "smooth" });
    const first = tourList[0];
    setPlaying(false);
    setListView(false);
    setMapMode("pins");
    setDrawn(true);
    setDistrictFocus(null);
    setDivision(byId.get(first.district)!.division);
    setPan({ x: 0, y: 0 });
    const mIdx = months.indexOf(first.month);
    if (mIdx >= 0) setMonthIdx(mIdx);
    setSelected(first.slug);
    setTourIdx(0);
    setTour(true);
  };
  const stepTour = (delta: number) => setTourIdx((i) => Math.min(Math.max(i + delta, 0), tourList.length - 1));

  // ---- zoom: division or zilla bbox -> viewBox (+ drag pan) ----
  const viewBox = useMemo(() => {
    if (!division && !districtFocus) return FULL;
    const [x0, y0, x1, y1] = districtFocus ? byId.get(districtFocus)!.bbox : divById.get(division!)!.bbox;
    const pad = districtFocus ? 28 : 50;
    let w = x1 - x0 + pad * 2;
    let h = y1 - y0 + pad * 2;
    const ratio = meta.width / meta.height;
    if (w / h > ratio) h = w / ratio;
    else w = h * ratio;
    const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
    return `${Math.round(cx - w / 2 + pan.x)} ${Math.round(cy - h / 2 + pan.y)} ${Math.round(w)} ${Math.round(h)}`;
  }, [division, districtFocus, pan]);
  const scale = meta.width / Number(viewBox.split(" ")[2]);

  // ---- draw-in (GSAP DrawSVG), once ----
  const svgRef = useRef<SVGSVGElement>(null);
  useIso(() => {
    const svg = svgRef.current;
    if (!svg) return;
    if (reduce) {
      svg.dataset.drawn = "1";
      setDrawn(true);
      return;
    }
    gsap.registerPlugin(DrawSVGPlugin);
    let io: IntersectionObserver | undefined;
    let onIntroDone: (() => void) | undefined;
    const ctx = gsap.context(() => {
      // Built paused: `.from` renders the hidden start state now, playback waits until the map is on screen.
      const tl = gsap.timeline({ paused: true, defaults: { ease: "expo.out" } });
      tl.set(svg, { opacity: 1 })
        .from(".division-line", { drawSVG: "0%", duration: 1.8, ease: "power2.inOut", stagger: 0.12, clearProps: "strokeDasharray,strokeDashoffset" })
        .from(".district", { fillOpacity: 0, duration: 1.2, clearProps: "fillOpacity", stagger: { each: 0.02, from: "random" } }, 0.55)
        .from(".map-shadow", { opacity: 0, duration: 1.0 }, 0.85)
        .from(".river", { drawSVG: "0%", duration: 1.5, ease: "power1.inOut", stagger: 0.04, clearProps: "strokeDasharray,strokeDashoffset" }, 1.1)
        // pins start dropping once the wash has mostly settled
        .call(() => setDrawn(true), [], 1.9);
      let inView = false;
      let started = false;
      const tryPlay = () => {
        if (started || !inView || document.documentElement.dataset.intro === "playing") return;
        started = true;
        tl.play();
        io?.disconnect();
        window.removeEventListener("somprity:intro-done", tryPlay);
      };
      onIntroDone = tryPlay;
      io = new IntersectionObserver(
        ([e]) => {
          if (e.isIntersecting) {
            inView = true;
            tryPlay();
          }
        },
        { threshold: 0.35 },
      );
      window.addEventListener("somprity:intro-done", tryPlay);
      io.observe(svg);
    }, svg);
    svg.dataset.drawn = "1";
    return () => {
      io?.disconnect();
      if (onIntroDone) window.removeEventListener("somprity:intro-done", onIntroDone);
      ctx.revert();
    };
  }, [reduce]);

  // ---- timeline playback ----
  useEffect(() => {
    if (!playing) return;
    const id = setInterval(() => {
      setMonthIdx((i) => {
        if (i >= months.length - 1) {
          setPlaying(false);
          return i;
        }
        return i + 1;
      });
    }, 750);
    return () => clearInterval(id);
  }, [playing, months.length]);

  // ---- thread from selected pin to card (desktop) ----
  const wrapRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const [thread, setThread] = useState<string | null>(null);
  const [zooming, setZooming] = useState(false);

  const measure = useCallback(() => {
    const wrap = wrapRef.current, svg = svgRef.current, card = cardRef.current;
    if (!wrap || !svg || !card || !current || !window.matchMedia("(min-width: 1024px)").matches) return setThread(null);
    const dist = byId.get(current.district);
    const ctm = svg.getScreenCTM();
    if (!dist || !ctm) return setThread(null);
    const useCluster = !division && mapMode === "pins";
    const anchor = useCluster ? DIV_CENTER.get(dist.division)! : { x: dist.cx, y: dist.cy - 34 / scale };
    const pt = new DOMPoint(anchor.x, anchor.y).matrixTransform(ctm);
    const s = svg.getBoundingClientRect();
    if (pt.x < s.left || pt.x > s.right || pt.y < s.top || pt.y > s.bottom) return setThread(null);
    const w = wrap.getBoundingClientRect();
    const c = card.getBoundingClientRect();
    const x0 = pt.x - w.left, y0 = pt.y - w.top;
    const x1 = c.left - w.left, y1 = c.top - w.top + 54;
    const mx = (x0 + x1) / 2;
    setThread(`M${x0.toFixed(1)},${y0.toFixed(1)} C${mx.toFixed(1)},${(y0 - 70).toFixed(1)} ${(x1 - 60).toFixed(1)},${(y1 - 20).toFixed(1)} ${x1.toFixed(1)},${y1.toFixed(1)}`);
  }, [current, scale, viewBox, division, mapMode]);

  useEffect(() => {
    if (zooming || !drawn || listView) return setThread(null);
    const id = requestAnimationFrame(measure);
    window.addEventListener("resize", measure);
    return () => {
      cancelAnimationFrame(id);
      window.removeEventListener("resize", measure);
    };
  }, [measure, zooming, drawn, listView]);

  // ---- interactions ----
  const pickDistrict = (id: string) => {
    setTour(false);
    const dist = byId.get(id);
    if (!dist) return;
    setPan({ x: 0, y: 0 });
    // First click on full map zooms into division; clicking a district inside a zoomed division zooms into that zilla.
    if (division !== dist.division) {
      setDivision(dist.division);
      setDistrictFocus(null);
    } else {
      setDistrictFocus(id);
    }
    const list = byDistrict.get(id);
    if (list?.length) {
      setSelected(list[0].slug);
    } else if (!current || byId.get(current.district)?.division !== dist.division) {
      const inDiv = visible.find((i) => byId.get(i.district)?.division === dist.division);
      if (inDiv) setSelected(inDiv.slug);
    }
  };
  const pickPin = (id: string) => {
    setTour(false);
    const dist = byId.get(id)!;
    setPan({ x: 0, y: 0 });
    setDivision(dist.division);
    setDistrictFocus(id);
    const list = byDistrict.get(id)!;
    if (current?.district === id && list.length > 1) {
      const idx = list.findIndex((i) => i.slug === selected);
      setSelected(list[(idx + 1) % list.length].slug);
    } else {
      setSelected(list[0].slug);
    }
  };
  const onMapPointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!division) return;
    dragRef.current = { x: e.clientX, y: e.clientY, px: pan.x, py: pan.y, moved: false };
    draggedRef.current = false;
  };
  const onMapPointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    const drag = dragRef.current;
    const svg = svgRef.current;
    if (!drag || !svg) return;
    const dx = e.clientX - drag.x;
    const dy = e.clientY - drag.y;
    if (!drag.moved) {
      if (Math.hypot(dx, dy) < 5) return;
      drag.moved = true;
      setDragging(true);
      svg.setPointerCapture(e.pointerId);
    }
    const rect = svg.getBoundingClientRect();
    const vbW = Number(viewBox.split(" ")[2]);
    const vbH = Number(viewBox.split(" ")[3]);
    const k = Math.max(vbW / rect.width, vbH / rect.height);
    setPan({
      x: Math.max(-vbW * 0.6, Math.min(vbW * 0.6, drag.px - dx * k)),
      y: Math.max(-vbH * 0.6, Math.min(vbH * 0.6, drag.py - dy * k)),
    });
  };
  const onMapPointerUp = (e: React.PointerEvent<SVGSVGElement>) => {
    const drag = dragRef.current;
    if (!drag) return;
    if (drag.moved) {
      draggedRef.current = true;
      e.currentTarget.releasePointerCapture?.(e.pointerId);
      setDragging(false);
    }
    dragRef.current = null;
  };

  const heatCss =
    mapMode === "heat"
      ? meta.districts
          .map((dist) => {
            const c = byDistrict.get(dist.id)?.length ?? 0;
            if (!c) return `.district[data-d="${dist.id}"]{fill:var(--color-teal-wash);fill-opacity:0.8}`;
            const ratio = c / maxDistrictCount;
            const fill = ratio > 0.66 ? "var(--color-navy)" : ratio > 0.33 ? "var(--color-teal-deep)" : "var(--color-teal)";
            return `.district[data-d="${dist.id}"]{fill:${fill};fill-opacity:${(0.78 + ratio * 0.22).toFixed(2)}}`;
          })
          .join("")
      : "";

  const districtCss = [
    heatCss,
    hover && `.district[data-d="${hover}"]{fill:var(--color-orange);fill-opacity:0.92}`,
    current && `.district[data-d="${current.district}"]{fill:var(--color-teal-deep);fill-opacity:1}`,
    division && `.district:not([data-div="${division}"]){fill-opacity:calc(var(--tone)*.4)}`,
    districtFocus && `.district:not([data-d="${districtFocus}"]){fill-opacity:calc(var(--tone)*.55)}`,
  ]
    .filter(Boolean)
    .join("");

  const statuses: (Verification | "all")[] = ["all", "verified", "awaiting", "misleading", "false"];
  const hovered = hover ? byId.get(hover) : null;

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative">
        {/* controls row: status filter + view toggle */}
        <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
          <div role="group" aria-label={d.statusFilter} className="flex flex-wrap gap-1.5">
            {statuses.map((s) => {
              const on = status === s;
              return (
                <button
                  key={s}
                  type="button"
                  aria-pressed={on}
                  onClick={() => { setTour(false); setStatus(s); }}
                  className={`rounded-full px-3 py-1 text-[0.92rem] font-semibold transition-colors ${
                    on ? "bg-navy text-sheet" : "text-navy-soft shadow-[inset_0_0_0_1.5px_rgb(28_47_90/0.25)] hover:text-navy hover:shadow-[inset_0_0_0_1.5px_rgb(28_47_90/0.6)]"
                  }`}
                >
                  {s !== "all" && (
                    <svg viewBox="0 0 12 12" className="mr-1.5 inline-block size-2.5 align-[-0.08em]" aria-hidden>
                      <GeoNode status={s} x={6} y={6} r={4.8} fill={on ? "var(--color-sheet)" : PIN[s]} stroke="none" strokeWidth={0} />
                    </svg>
                  )}
                  {s === "all" ? d.all : d.status[s]}
                </button>
              );
            })}
          </div>
          <div className="flex w-full items-center justify-between gap-2 sm:ml-auto sm:w-auto sm:justify-start">
            {!listView && (
              <div role="group" aria-label={lang === "bn" ? "মানচিত্রের ধরন" : "Map display mode"} className="inline-flex rounded-full border border-rule bg-sheet p-0.5 text-[0.84rem]">
                <button
                  type="button"
                  aria-pressed={mapMode === "pins"}
                  onClick={() => setMapMode("pins")}
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 font-semibold transition-colors ${mapMode === "pins" ? "bg-navy text-sheet" : "text-navy-soft hover:text-navy"}`}
                >
                  <MapPin size={13} aria-hidden /> {lang === "bn" ? "পিন" : "Pins"}
                </button>
                <button
                  type="button"
                  aria-pressed={mapMode === "heat"}
                  onClick={() => setMapMode("heat")}
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 font-semibold transition-colors ${mapMode === "heat" ? "bg-teal text-sheet" : "text-navy-soft hover:text-navy"}`}
                >
                  <Flame size={13} aria-hidden /> {lang === "bn" ? "ঘনত্ব" : "Density"}
                </button>
              </div>
            )}
            <button type="button" onClick={() => { setTour(false); setListView((v) => !v); }} className="inline-flex items-center gap-1.5 rounded px-2 py-1 text-[0.95rem] font-semibold text-teal underline decoration-teal/40 hover:decoration-teal">
              {listView ? <MapIcon size={17} aria-hidden /> : <List size={17} aria-hidden />}
              {listView ? d.mapView : d.list}
            </button>
          </div>
        </div>

        {/* quiet context cue: zoom hint or density scale + total visible count */}
        {!listView && (
          <div className="mt-2.5 flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-[0.8rem] text-navy-soft">
            {mapMode === "heat" ? (
              <span className="inline-flex items-center gap-2">
                <span>{lang === "bn" ? "কম" : "Low"}</span>
                <span className="inline-flex gap-0.5" aria-hidden>
                  <span className="h-2.5 w-5 rounded-l-[2px] bg-teal-wash" />
                  <span className="h-2.5 w-5 bg-teal" />
                  <span className="h-2.5 w-5 bg-teal-deep" />
                  <span className="h-2.5 w-5 rounded-r-[2px] bg-navy" />
                </span>
                <span>{lang === "bn" ? "বেশি" : "High"}</span>
              </span>
            ) : (
              <span>{division ? (districtFocus ? (lang === "bn" ? "একটি চিহ্নে ক্লিক করে ঘটনা দেখুন" : "Click any marker to inspect") : d.zoomHint) : (lang === "bn" ? "যেকোনো বিভাগে ক্লিক করে জেলায় যান" : "Click any division to zoom in")}</span>
            )}
            <span className="tabular-nums">
              {lang === "bn" ? `মোট ${nf.format(visible.length)}${d.incidents}` : `${nf.format(visible.length)} ${d.incidents}`}
            </span>
          </div>
        )}

        <div ref={wrapRef} className="relative mt-4 grid gap-6 lg:block">
          {listView && (
            <ol className="divide-y divide-rule border-y border-rule">
              {visible.length === 0 && <li className="py-6 text-navy-soft">{d.none}</li>}
              {visible
                .slice()
                .sort((a, b) => b.month.localeCompare(a.month))
                .map((i) => {
                  const dist = byId.get(i.district)!;
                  return (
                    <li key={i.slug} className="grid gap-1 py-4 sm:grid-cols-[9rem_1fr_auto] sm:items-baseline sm:gap-5">
                      <span className="text-[0.95rem] text-navy-soft">
                        {name(dist)} · {mf.format(asDate(i.month))}
                      </span>
                      <button type="button" className="text-left font-display text-[1.15rem] font-[700] leading-snug text-navy hover:text-teal" onClick={() => { setSelected(i.slug); setListView(false); }}>
                        {lang === "bn" ? i.title_bn : i.title_en}
                      </button>
                      <Stamp status={i.verification} label={d.status[i.verification]} small />
                    </li>
                  );
                })}
            </ol>
          )}
          {/* map stays mounted in list view so it never has to redraw */}
          <div className={listView ? "hidden" : "contents"}>
              <div className="relative lg:w-[64%] lg:max-w-[62svh]">
                <style>{districtCss}</style>
                <motion.svg
                  ref={svgRef}
                  role="group"
                  aria-label={d.title}
                  viewBox={FULL}
                  animate={{ viewBox }}
                  transition={dragging ? { duration: 0 } : { type: "spring", stiffness: 70, damping: 18, mass: 0.9 }}
                  onAnimationStart={() => { if (!dragging) setZooming(true); }}
                  onAnimationComplete={() => setZooming(false)}
                  className={`ink-map ${isHarmony ? "harmony-map" : ""} block h-auto w-full select-none ${division ? "cursor-grab touch-pan-y active:cursor-grabbing lg:touch-none" : "touch-manipulation"}`}
                  data-zooming={zooming ? "1" : undefined}
                  data-zoomed={division ? "1" : undefined}
                  onPointerDown={onMapPointerDown}
                  onPointerMove={onMapPointerMove}
                  onPointerUp={onMapPointerUp}
                  onPointerCancel={onMapPointerUp}
                  onPointerOver={(e) => {
                    const id = (e.target as Element).closest?.("[data-d]")?.getAttribute("data-d") ?? null;
                    setHover((cur) => (cur === id ? cur : id));
                  }}
                  onPointerLeave={() => setHover(null)}
                  onClick={(e) => {
                    if (draggedRef.current) {
                      draggedRef.current = false;
                      return;
                    }
                    const id = (e.target as Element).closest?.("[data-d]")?.getAttribute("data-d");
                    if (id) pickDistrict(id);
                  }}
                >
                  {children}

                  {/* dotted constellation lines connecting incident zillas when zoomed into a division */}
                  {drawn && division && mapMode === "pins" && (() => {
                    const pts = [...byDistrict.keys()]
                      .map((id) => byId.get(id)!)
                      .filter((x) => x && x.division === division);
                    if (pts.length < 2) return null;
                    const hub = (current && pts.find((x) => x.id === current.district)) ?? pts[0];
                    return (
                      <g className="pointer-events-none" aria-hidden>
                        {pts
                          .filter((x) => x.id !== hub.id)
                          .map((x) => {
                            const mx = (hub.cx + x.cx) / 2;
                            const my = (hub.cy + x.cy) / 2;
                            const dx = x.cx - hub.cx;
                            const dy = x.cy - hub.cy;
                            const curve = 0.14;
                            const cx = mx - dy * curve;
                            const cy = my + dx * curve;
                            return (
                              <motion.path
                                key={`${hub.id}-${x.id}`}
                                d={`M${hub.cx},${hub.cy} Q${cx},${cy} ${x.cx},${x.cy}`}
                                fill="none"
                                stroke="rgb(252 250 245 / 0.65)"
                                strokeWidth={1.8 / scale}
                                strokeLinecap="round"
                                strokeDasharray={`${2.5 / scale} ${6 / scale}`}
                                initial={{ pathLength: 0, opacity: 0 }}
                                animate={{ pathLength: 1, opacity: 1 }}
                                transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
                              />
                            );
                          })}
                      </g>
                    );
                  })()}

                  {/* clusters (full map) or district pins (zoomed in); hidden in density heat mode */}
                  <g>
                    <AnimatePresence>
                      {drawn && mapMode === "pins" && !division &&
                        meta.divisions.map((div, n) => {
                          const list = byDivision.get(div.id) ?? [];
                          if (!list.length) return null;
                          const center = DIV_CENTER.get(div.id)!;
                          const active = current ? byId.get(current.district)?.division === div.id : false;
                          const hasAwaiting = list.some((i) => i.verification === "awaiting");
                          const r = Math.min(28, 17 + Math.sqrt(list.length) * 3.2);
                          const circ = 2 * Math.PI * r;
                          const counts = STATUS_ORDER.map((st) => ({ st, c: list.filter((i) => i.verification === st).length })).filter((x) => x.c > 0);
                          let offset = 0;
                          return (
                            <motion.g
                              key={`cluster-${div.id}`}
                              role="button"
                              tabIndex={0}
                              aria-label={`${name(div)}: ${nf.format(list.length)} ${d.incidents}`}
                              className="cursor-pointer outline-none"
                              initial={{ opacity: 0, scale: 0.4 }}
                              animate={{ opacity: 1, scale: active ? 1.1 : 1 }}
                              exit={{ opacity: 0, scale: 0.4 }}
                              transition={{ type: "spring", stiffness: 260, damping: 20, delay: reduce ? 0 : 0.08 * n }}
                              style={{ transformOrigin: `${center.x}px ${center.y}px` }}
                              onClick={(e) => {
                                e.stopPropagation();
                                setTour(false);
                                setDivision(div.id);
                                setDistrictFocus(null);
                                setPan({ x: 0, y: 0 });
                                if (!current || byId.get(current.district)?.division !== div.id) setSelected(list[0].slug);
                              }}
                              onKeyDown={(e) => {
                                if (e.key === "Enter" || e.key === " ") {
                                  e.preventDefault();
                                  setTour(false);
                                  setDivision(div.id);
                                  setDistrictFocus(null);
                                  setPan({ x: 0, y: 0 });
                                  if (!current || byId.get(current.district)?.division !== div.id) setSelected(list[0].slug);
                                }
                              }}
                            >
                              {/* soft ink ripple when awaiting check or active */}
                              {(active || hasAwaiting) && !reduce && (
                                <motion.circle
                                  cx={center.x}
                                  cy={center.y}
                                  r={r + 4}
                                  fill="none"
                                  stroke={active ? "var(--color-navy)" : "var(--color-orange)"}
                                  strokeWidth="2.5"
                                  initial={{ scale: 0.9, opacity: 0.65 }}
                                  animate={{ scale: 1.45, opacity: 0 }}
                                  transition={{ duration: 2.2, repeat: Infinity, ease: "easeOut" }}
                                  style={{ transformOrigin: `${center.x}px ${center.y}px` }}
                                />
                              )}
                              {/* translucent watercolor halo */}
                              <circle cx={center.x} cy={center.y} r={r + 4} fill="rgb(20 33 61 / 0.16)" />
                              {/* warm paper center */}
                              <circle cx={center.x} cy={center.y} r={r} fill="var(--color-sheet)" stroke="rgb(20 33 61 / 0.16)" strokeWidth="1.5" />
                              {/* status-split donut arc */}
                              <g transform={`rotate(-90 ${center.x} ${center.y})`}>
                                {counts.map(({ st, c }) => {
                                  const seg = (c / list.length) * circ;
                                  const dashOff = -offset;
                                  offset += seg;
                                  return (
                                    <circle
                                      key={st}
                                      cx={center.x}
                                      cy={center.y}
                                      r={r}
                                      fill="none"
                                      stroke={PIN[st]}
                                      strokeWidth={active ? 5.5 : 4}
                                      strokeDasharray={`${Math.max(0, seg - (counts.length > 1 ? 2.5 : 0))} ${circ}`}
                                      strokeDashoffset={dashOff}
                                    />
                                  );
                                })}
                              </g>
                              <text
                                x={center.x}
                                y={center.y}
                                textAnchor="middle"
                                dominantBaseline="central"
                                className="fill-navy font-sans font-bold tabular-nums"
                                style={{ fontSize: Math.max(18, r * 0.92) }}
                              >
                                {nf.format(list.length)}
                              </text>
                            </motion.g>
                          );
                        })}

                      {drawn && mapMode === "pins" && division &&
                        [...byDistrict.entries()].map(([id, list], n) => {
                          const dist = byId.get(id)!;
                          const top = list.find((i) => i.slug === selected) ?? list[0];
                          const active = current?.district === id;
                          const label = `${name(dist)}: ${list.length} ${d.incidents}. ${lang === "bn" ? top.title_bn : top.title_en}`;
                          return (
                            <motion.g
                              key={id}
                              initial={{ opacity: 0, scale: 0.4 }}
                              animate={{ opacity: 1, scale: 1 }}
                              exit={{ opacity: 0, scale: 0.4 }}
                              transition={{ type: "spring", stiffness: 260, damping: 20, delay: reduce ? 0 : 0.06 * n }}
                              style={{ transformOrigin: `${dist.cx}px ${dist.cy}px` }}
                            >
                              <g transform={`translate(${dist.cx} ${dist.cy}) scale(${1 / scale})`}>
                                {list.length === 1 ? (
                                  <g
                                    role="button"
                                    tabIndex={0}
                                    aria-label={label}
                                    aria-pressed={active}
                                    className="cursor-pointer outline-none [&:focus-visible_.pin-ring]:opacity-100"
                                    style={{ transform: active ? "scale(1.22)" : "scale(1)", transition: "transform .3s var(--ease-ink)" }}
                                    onClick={(e) => { e.stopPropagation(); pickPin(id); }}
                                    onKeyDown={(e) => {
                                      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pickPin(id); }
                                    }}
                                    onPointerOver={(e) => { e.stopPropagation(); setHover(id); }}
                                  >
                                    <circle className="pin-ring opacity-0 transition-opacity" r="30" cy="-22" fill="none" stroke="var(--color-orange)" strokeWidth="3" />
                                    {active && !reduce && (
                                      <motion.circle
                                        r="10"
                                        fill="none"
                                        stroke={PIN[top.verification]}
                                        strokeWidth="2.5"
                                        initial={{ scale: 0.6, opacity: 0.9 }}
                                        animate={{ scale: 3.2, opacity: 0 }}
                                        transition={{ duration: 1.6, repeat: Infinity, ease: "easeOut" }}
                                      />
                                    )}
                                    <ellipse cx="0" cy="1" rx="9" ry="3.5" fill="rgb(28 47 90 / .28)" />
                                    <path d="M0 0C-3-9-16-17-16-29a16 16 0 0 1 32 0C16-17 3-9 0 0Z" fill={PIN[top.verification]} stroke="var(--color-sheet)" strokeWidth="2.2" />
                                    <circle cy="-29" r="5.5" fill="var(--color-sheet)" />
                                  </g>
                                ) : (
                                  /* Clean geometric phyllotaxis cluster (golden angle, no numbers, no harsh lines). Each dot = 1 incident. */
                                  <g
                                    aria-label={label}
                                    onPointerOver={(e) => { e.stopPropagation(); setHover(id); }}
                                  >
                                    {(() => {
                                      const dotR = 7.8;
                                      const step = 14.5;
                                      const outerR = step * Math.sqrt(list.length + 0.4) + dotR + 8;
                                      // Subtle hexagonal outer boundary instead of a plain circle.
                                      const hex = Array.from({ length: 6 }, (_, i) => {
                                        const a = (i * Math.PI) / 3 - Math.PI / 6;
                                        return `${(Math.cos(a) * outerR).toFixed(1)},${(Math.sin(a) * outerR).toFixed(1)}`;
                                      }).join(" ");
                                      return (
                                        <>
                                          <polygon points={hex} fill="rgb(252 250 245 / 0.16)" stroke="rgb(252 250 245 / 0.5)" strokeWidth="1.2" strokeLinejoin="round" />
                                          {list.map((inc, k) => {
                                            const ang = k * 2.399963; // golden angle in rad
                                            const rad = k === 0 ? 0 : step * Math.sqrt(k + 0.35);
                                            const dx = Math.cos(ang) * rad;
                                            const dy = Math.sin(ang) * rad;
                                            const isSel = selected === inc.slug;
                                            return (
                                              <g
                                                key={inc.slug}
                                                role="button"
                                                tabIndex={0}
                                                aria-label={lang === "bn" ? inc.title_bn : inc.title_en}
                                                aria-pressed={isSel}
                                                className="cursor-pointer outline-none"
                                                onClick={(e) => {
                                                  e.stopPropagation();
                                                  setTour(false);
                                                  setDivision(dist.division);
                                                  setDistrictFocus(id);
                                                  setSelected(inc.slug);
                                                }}
                                                onKeyDown={(e) => {
                                                  if (e.key === "Enter" || e.key === " ") {
                                                    e.preventDefault();
                                                    e.stopPropagation();
                                                    setTour(false);
                                                    setDivision(dist.division);
                                                    setDistrictFocus(id);
                                                    setSelected(inc.slug);
                                                  }
                                                }}
                                              >
                                                <title>{lang === "bn" ? inc.title_bn : inc.title_en}</title>
                                                {isSel && !reduce && (
                                                  <motion.circle
                                                    cx={dx}
                                                    cy={dy}
                                                    r={dotR + 3}
                                                    fill="none"
                                                    stroke={PIN[inc.verification]}
                                                    strokeWidth="2"
                                                    initial={{ scale: 0.9, opacity: 0.9 }}
                                                    animate={{ scale: 1.9, opacity: 0 }}
                                                    transition={{ duration: 1.5, repeat: Infinity, ease: "easeOut" }}
                                                  />
                                                )}
                                                <GeoNode
                                                  status={inc.verification}
                                                  x={dx}
                                                  y={dy}
                                                  r={isSel ? dotR + 2 : dotR}
                                                  fill={PIN[inc.verification]}
                                                  stroke={isSel ? "var(--color-navy)" : "var(--color-sheet)"}
                                                  strokeWidth={isSel ? 2.4 : 1.8}
                                                />
                                              </g>
                                            );
                                          })}
                                        </>
                                      );
                                    })()}
                                  </g>
                                )}
                              </g>
                            </motion.g>
                          );
                        })}
                    </AnimatePresence>
                  </g>

                  {/* division names on full map (tucked below cluster ring when present); district names when zoomed in */}
                  {division ? (
                    meta.districts
                      .filter((x) => x.division === division)
                      .map((x) => {
                        const focused = districtFocus === x.id;
                        return (
                          <text
                            key={x.id}
                            x={x.cx}
                            y={x.cy + (focused ? 44 : 34) / scale}
                            textAnchor="middle"
                            className="pointer-events-none fill-sheet font-sans font-bold"
                            style={{
                              fontSize: (focused ? 34 : 26) / scale,
                              paintOrder: "stroke",
                              stroke: "var(--color-navy)",
                              strokeWidth: (focused ? 8 : 6.5) / scale,
                              strokeLinejoin: "round",
                            }}
                          >
                            {name(x)}
                          </text>
                        );
                      })
                  ) : (
                    <g className="pointer-events-none transition-opacity duration-500" style={{ opacity: drawn ? 1 : 0 }}>
                      {meta.divisions.map((div) => {
                        const center = DIV_CENTER.get(div.id)!;
                        const count = byDivision.get(div.id)?.length ?? 0;
                        const yOff = mapMode === "pins" && count > 0 ? Math.min(28, 17 + Math.sqrt(count) * 3.2) + 20 : 0;
                        return (
                          <text key={div.id} x={center.x} y={center.y + yOff} textAnchor="middle" dominantBaseline="central" className="fill-sheet font-sans font-bold" style={{ fontSize: 22, paintOrder: "stroke", stroke: "var(--color-navy)", strokeWidth: 5, strokeLinejoin: "round" }}>
                            {name(div)}
                          </text>
                        );
                      })}
                    </g>
                  )}
                </motion.svg>

                {/* hover label */}
                <div aria-live="polite" className="pointer-events-none absolute left-1 top-1 min-h-8 max-w-[55%] sm:max-w-[65%] lg:max-w-none">
                  <AnimatePresence mode="wait">
                    {hovered && (
                      <motion.p key={hovered.id} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.18 }} className="hand rounded bg-sheet/90 px-2.5 py-0.5 text-[1.1rem] text-navy shadow-sm">
                        {name(hovered)}
                        <span className="text-navy-soft"> · {name(divById.get(hovered.division)!)}</span>
                        {byDistrict.get(hovered.id) && <span className="text-orange-ink"> · {nf.format(byDistrict.get(hovered.id)!.length)} {d.incidents}</span>}
                      </motion.p>
                    )}
                  </AnimatePresence>
                </div>

                {(division || districtFocus) && (
                  <div className="absolute right-0 top-1 z-10 flex items-center gap-1.5 lg:right-2">
                    {districtFocus && (
                      <button
                        type="button"
                        onClick={() => { setTour(false); setDistrictFocus(null); setPan({ x: 0, y: 0 }); }}
                        className="inline-flex items-center gap-1 rounded bg-sheet px-2.5 py-1.5 text-[0.88rem] font-semibold text-teal shadow-[0_6px_16px_-8px_rgb(28_47_90/.6)] hover:text-navy"
                      >
                        <ChevronLeft size={15} aria-hidden /> {name(divById.get(division!)!)}
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => { setTour(false); setDistrictFocus(null); setDivision(null); setPan({ x: 0, y: 0 }); }}
                      className="inline-flex items-center gap-1.5 rounded bg-sheet px-3 py-1.5 text-[0.88rem] font-semibold text-navy shadow-[0_6px_16px_-8px_rgb(28_47_90/.6)] hover:text-teal"
                    >
                      <RotateCcw size={15} aria-hidden /> {d.reset}
                    </button>
                  </div>
                )}
              </div>

              {/* ink thread pin -> card (desktop only) */}
              <svg className="pointer-events-none absolute inset-0 hidden h-full w-full overflow-visible lg:block" aria-hidden>
                <AnimatePresence>
                  {thread && (
                    <motion.path
                      key={current?.slug}
                      d={thread}
                      fill="none"
                      stroke="var(--color-navy)"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      initial={{ pathLength: 0, opacity: 1 }}
                      animate={{ pathLength: 1, opacity: 1 }}
                      exit={{ opacity: 0, transition: { duration: 0.15 } }}
                      transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
                    />
                  )}
                </AnimatePresence>
              </svg>

              {/* pinned field-dispatch incident slip */}
              <div ref={cardRef} className={`transition-[opacity,translate] duration-700 ${drawn ? "opacity-100" : "translate-y-3 opacity-0"} lg:absolute lg:right-0 lg:top-[12%] lg:w-[34%] lg:max-w-[23.5rem]`}>
                <AnimatePresence mode="wait">
                  {current ? (
                    <motion.div
                      key={current.slug}
                      initial={{ opacity: 0, y: 18, rotate: 0.6 }}
                      animate={{ opacity: 1, y: 0, rotate: 0 }}
                      exit={{ opacity: 0, y: -10, rotate: -0.6, transition: { duration: 0.16 } }}
                      transition={{ type: "spring", stiffness: 220, damping: 22 }}
                      className="relative"
                    >
                      {/* stacked deck backing sheets */}
                      {distList.length > 2 && (
                        <span
                          aria-hidden
                          className="pointer-events-none absolute inset-0 -z-20 translate-y-3 rotate-[2.2deg] rounded-[3px] border border-rule bg-paper shadow-[0_18px_36px_-26px_rgb(20_33_61/0.25)]"
                        />
                      )}
                      <span
                        aria-hidden
                        className="pointer-events-none absolute inset-0 -z-10 translate-y-1.5 -rotate-[1.8deg] rounded-[3px] border border-rule bg-sheet-2/90 shadow-[0_18px_36px_-26px_rgb(20_33_61/0.35)]"
                      />

                      <article
                        className="relative overflow-hidden rounded-[3px] border border-navy/15 bg-gradient-to-b from-sheet via-sheet to-[#f5eee1] px-6 pt-5 pb-5 shadow-[0_1px_2px_rgb(20_33_61/0.06),0_26px_52px_-26px_rgb(20_33_61/0.38)]"
                        aria-live="polite"
                      >
                        {/* giant ghostly district watermark etched into the paper */}
                        <span
                          aria-hidden
                          className="pointer-events-none absolute -right-2 -top-2 select-none font-display text-[3.8rem] leading-none text-navy/[0.045]"
                        >
                          {name(byId.get(current.district)!)}
                        </span>

                        {/* top row: sample tag left, angled rubber ink seal right */}
                        <div className="relative flex items-start justify-between gap-3">
                          <div className="pt-1">
                            <span className="font-sans text-[0.78rem] font-medium tracking-wide text-navy-soft">
                              {d.sampleTag}
                            </span>
                            <p className="mt-0.5 font-sans text-[0.9rem] font-semibold text-teal-deep">
                              {name(byId.get(current.district)!)} · {mf.format(asDate(current.month))}
                            </p>
                          </div>
                          <motion.span
                            key={`seal-${current.slug}`}
                            initial={{ scale: 1.55, opacity: 0, rotate: -14 }}
                            animate={{ scale: 1, opacity: 0.94, rotate: -6 }}
                            transition={{ type: "spring", stiffness: 460, damping: 20, delay: 0.14 }}
                            style={{ color: PIN[current.verification], borderColor: PIN[current.verification] }}
                            className="shrink-0 rounded-[3px] border-[1.5px] px-2.5 py-0.5 font-display text-[0.96rem] leading-snug tracking-wide ring-1 ring-current/20 ring-offset-1 ring-offset-sheet"
                          >
                            {d.status[current.verification]}
                          </motion.span>
                        </div>

                        {/* gold baseline rule */}
                        <div className="mt-3.5 border-b border-guide" />

                        {/* stacked deck pager + status dot-strip when a district has multiple incidents */}
                        {distList.length > 1 && (
                          <div className="relative mt-2.5 flex items-center justify-between gap-2 border-b border-rule/70 pb-2.5">
                            <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label={lang === "bn" ? "এই জেলার ঘটনা" : "Incidents in this district"}>
                              {distList.map((inc, k) => {
                                const isSel = k === distIdx;
                                return (
                                  <button
                                    key={inc.slug}
                                    type="button"
                                    role="tab"
                                    aria-selected={isSel}
                                    aria-label={lang === "bn" ? inc.title_bn : inc.title_en}
                                    title={lang === "bn" ? inc.title_bn : inc.title_en}
                                    onClick={() => setSelected(inc.slug)}
                                    style={{ background: PIN[inc.verification] }}
                                    className={`cursor-pointer rounded-full transition-all duration-200 ${
                                      isSel ? "size-3 ring-2 ring-navy/35 ring-offset-2 ring-offset-sheet" : "size-2.5 opacity-45 hover:scale-125 hover:opacity-100"
                                    }`}
                                  />
                                );
                              })}
                            </div>
                            <div className="flex shrink-0 items-center gap-1">
                              <button
                                type="button"
                                aria-label={d.tourPrev}
                                onClick={() => setSelected(distList[(distIdx - 1 + distList.length) % distList.length].slug)}
                                className="grid size-6 place-items-center rounded-full border border-rule text-navy hover:border-navy"
                              >
                                <ChevronLeft size={13} aria-hidden />
                              </button>
                              <span className="min-w-[2.8rem] text-center font-sans text-[0.8rem] font-semibold tabular-nums text-navy">
                                {nf.format(distIdx + 1)}/{nf.format(distList.length)}
                              </span>
                              <button
                                type="button"
                                aria-label={d.tourNext}
                                onClick={() => setSelected(distList[(distIdx + 1) % distList.length].slug)}
                                className="grid size-6 place-items-center rounded-full border border-rule text-navy hover:border-navy"
                              >
                                <ChevronRight size={13} aria-hidden />
                              </button>
                            </div>
                          </div>
                        )}

                        {/* headline */}
                        <h3 className="relative mt-4 font-display text-[1.5rem] font-normal leading-[1.3] text-navy">
                          {lang === "bn" ? current.title_bn : current.title_en}
                        </h3>

                        {/* summary */}
                        <p className="relative mt-3 text-[0.96rem] leading-[1.7] text-navy-soft">
                          {lang === "bn" ? current.summary_bn : current.summary_en}
                        </p>

                        {/* sources strung along a delicate vertical ink line */}
                        <div className="relative mt-5 border-t border-guide pt-3.5">
                          <p className="flex items-baseline justify-between gap-2 text-[0.78rem] font-semibold tracking-wide text-navy-soft">
                            <span>{d.sources}</span>
                            <span className="font-display text-[0.95rem] font-normal tabular-nums text-teal">
                              {nf.format(current.sources.length)}{d.sourcesCount}
                            </span>
                          </p>
                          <ul className="relative mt-3 space-y-3 pl-5 before:absolute before:bottom-2 before:left-[6.5px] before:top-2 before:w-px before:bg-teal/25">
                            {current.sources.map((src, i) => {
                              const Icon = SOURCE_ICON[src.kind];
                              const title = lang === "bn" ? src.title_bn : src.title_en;
                              return (
                                <motion.li
                                  key={i}
                                  initial={{ opacity: 0, x: -6 }}
                                  animate={{ opacity: 1, x: 0 }}
                                  transition={{ delay: 0.18 + i * 0.07 }}
                                  className="relative text-[0.9rem] leading-snug"
                                >
                                  <span
                                    aria-hidden
                                    className="absolute -left-5 top-[3px] grid size-[14px] place-items-center rounded-full border border-teal/40 bg-sheet"
                                  >
                                    <span className="size-[5px] rounded-full bg-teal" />
                                  </span>
                                  <div className="flex items-start justify-between gap-2">
                                    <span className="min-w-0">
                                      {src.url ? (
                                        <a href={src.url} target="_blank" rel="noopener noreferrer" className="font-semibold text-navy underline decoration-teal/50 hover:text-teal hover:decoration-teal">
                                          {title}
                                        </a>
                                      ) : (
                                        <span className="font-semibold text-navy">{title}</span>
                                      )}
                                      <span className="mt-0.5 flex items-center gap-1.5 text-[0.78rem] text-navy-soft">
                                        <Icon size={12} strokeWidth={2} className="shrink-0 text-teal" aria-hidden />
                                        <span>
                                          {d.sourceKinds[src.kind]}
                                          {!src.url && <> · {d.sampleSource}</>}
                                        </span>
                                      </span>
                                    </span>
                                    {src.url ? (
                                      <a
                                        href={src.url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        aria-label={`${title} (${d.sources})`}
                                        className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-full border border-teal/35 text-teal transition-colors hover:border-teal hover:bg-teal hover:text-sheet"
                                      >
                                        <ExternalLink size={13} aria-hidden />
                                      </a>
                                    ) : (
                                      <span
                                        title={d.sampleSource}
                                        aria-hidden
                                        className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-full border border-rule text-navy-soft/45"
                                      >
                                        <ExternalLink size={13} />
                                      </span>
                                    )}
                                  </div>
                                </motion.li>
                              );
                            })}
                          </ul>
                        </div>

                        {/* share card link generated by /api/og */}
                        <div className="relative mt-4 flex justify-end border-t border-rule/60 pt-3">
                          <a
                            href={`/api/og?status=${isHarmony ? "harmony" : current.verification}&title=${encodeURIComponent(lang === "bn" ? current.title_bn : current.title_en)}&district=${encodeURIComponent(name(byId.get(current.district)!))}&month=${encodeURIComponent(mf.format(asDate(current.month)))}&lang=${lang}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 rounded-full border border-teal/35 px-3 py-1 text-[0.8rem] font-semibold text-teal transition-colors hover:border-teal hover:bg-teal hover:text-sheet"
                          >
                            <Share2 size={13} aria-hidden />
                            {lang === "bn" ? "শেয়ার কার্ড" : "Share card"}
                          </a>
                        </div>
                      </article>

                      {/* physical ring eyelet on left edge where the map's ink thread attaches */}
                      <span
                        aria-hidden
                        style={{ borderColor: PIN[current.verification] }}
                        className="absolute -left-[6px] top-[48px] hidden size-[12px] place-items-center rounded-full border-2 bg-paper shadow-sm lg:grid"
                      >
                        <span className="size-[4px] rounded-full" style={{ background: PIN[current.verification] }} />
                      </span>
                    </motion.div>
                  ) : (
                    <motion.p key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="hand py-6 text-[1.2rem] text-navy-soft">
                      {visible.length ? d.pickHint : d.none}
                    </motion.p>
                  )}
                </AnimatePresence>
              </div>
          </div>
        </div>

        {/* tour: animated walk through every incident */}
        {!listView && (
          <div className="mt-6 lg:w-[64%]">
            {tour ? (
              <div className="rounded-lg bg-navy px-3 py-2.5 text-sheet shadow-[0_10px_24px_-14px_rgb(28_47_90/.9)]">
                <div className="flex items-center gap-2">
                  <button type="button" onClick={() => stepTour(-1)} disabled={tourIdx === 0} aria-label={d.tourPrev} className="grid size-9 place-items-center rounded-full hover:bg-sheet/10 disabled:opacity-35">
                    <SkipBack size={16} fill="currentColor" aria-hidden />
                  </button>
                  <button type="button" onClick={() => setTour(false)} aria-label={d.tourStop} className="grid size-9 place-items-center rounded-full bg-orange text-navy hover:bg-[#ec7a43]">
                    <Square size={13} fill="currentColor" aria-hidden />
                  </button>
                  <button type="button" onClick={() => stepTour(1)} disabled={tourIdx >= tourList.length - 1} aria-label={d.tourNext} className="grid size-9 place-items-center rounded-full hover:bg-sheet/10 disabled:opacity-35">
                    <SkipForward size={16} fill="currentColor" aria-hidden />
                  </button>
                  <p className="ml-1 min-w-0 flex-1 truncate text-[0.95rem]" aria-live="polite">
                    {current && (lang === "bn" ? current.title_bn : current.title_en)}
                  </p>
                  <span className="shrink-0 text-[0.9rem] font-semibold tabular-nums text-orange">
                    {nf.format(Math.min(tourIdx + 1, tourList.length))} / {nf.format(tourList.length)}
                  </span>
                </div>
                <div className="mt-2 flex gap-1" aria-hidden>
                  {tourList.map((inc, i) => (
                    <span key={inc.slug} className="h-1 flex-1 overflow-hidden rounded-full bg-sheet/20">
                      {i < tourIdx && <span className="block h-full w-full bg-orange" />}
                      {i === tourIdx && (
                        <motion.span key={`${inc.slug}-${tourIdx}`} className="block h-full bg-orange" initial={{ width: "0%" }} animate={{ width: "100%" }} transition={{ duration: TOUR_MS / 1000, ease: "linear" }} />
                      )}
                    </span>
                  ))}
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={startTour}
                className="ink-btn w-full justify-center bg-orange text-sheet shadow-[0_10px_22px_-12px_rgb(168_64_43/0.8)] hover:-translate-y-[1px] hover:bg-orange-ink active:translate-y-[1px] sm:w-auto"
              >
                <Route size={19} aria-hidden /> {d.tour}
              </button>
            )}
          </div>
        )}

        {/* timeline scrubber on a ruled strip */}
        <div className="mt-6 lg:w-[64%]">
          <div className="flex items-center gap-3">
            {tour && (
              <button
                type="button"
                onClick={() => {
                  setTour(false);
                  if (!playing && monthIdx >= months.length - 1) setMonthIdx(0);
                  setPlaying((p) => !p);
                }}
                className="grid size-11 shrink-0 place-items-center rounded-full bg-navy text-sheet shadow-[0_6px_14px_-6px_rgb(20_33_61/.8)] transition-transform hover:scale-105 active:scale-95"
                aria-label={playing ? d.pause : d.play}
              >
                {playing ? <Pause size={18} fill="currentColor" /> : <Play size={18} fill="currentColor" className="translate-x-[1px]" />}
              </button>
            )}
            <div className="min-w-0 flex-1">
              <label htmlFor="timeline" className="flex items-baseline justify-between gap-2 text-[0.95rem]">
                <span className="font-semibold">{d.timeline}</span>
                <span className="hand text-[1.08rem] text-orange-ink">
                  {lang === "bn"
                    ? `${mf.format(asDate(months[monthIdx]))} ${d.until}`
                    : `${d.until.charAt(0).toUpperCase()}${d.until.slice(1)} ${mf.format(asDate(months[monthIdx]))}`}
                </span>
              </label>
              {/* monthly incident density spark-bars */}
              <div className="mt-2 flex h-7 items-end gap-1" aria-hidden>
                {months.map((m, i) => {
                  const c = monthCounts[i];
                  const h = c ? Math.max(28, Math.round((c / maxMonthCount) * 100)) : 12;
                  const active = i === monthIdx;
                  const passed = i <= monthIdx;
                  return (
                    <button
                      key={m}
                      type="button"
                      tabIndex={-1}
                      onClick={() => { setTour(false); setPlaying(false); setMonthIdx(i); }}
                      style={{ height: `${h}%` }}
                      className={`flex-1 rounded-t-[2px] transition-colors ${
                        active ? "bg-orange" : passed ? (c ? "bg-teal" : "bg-teal/25") : "bg-navy/15"
                      }`}
                    />
                  );
                })}
              </div>
              <input
                id="timeline"
                type="range"
                min={0}
                max={months.length - 1}
                step={1}
                value={monthIdx}
                onChange={(e) => { setTour(false); setPlaying(false); setMonthIdx(Number(e.target.value)); }}
                aria-valuetext={mf.format(asDate(months[monthIdx]))}
                className="mt-0.5 w-full"
              />
              <div className="flex justify-between text-[0.74rem] text-navy-soft" aria-hidden>
                {months.map((m, i) => (
                  <span key={m} className={i % 2 ? "hidden sm:inline" : ""}>{smf.format(asDate(m))}</span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </MotionConfig>
  );
}
