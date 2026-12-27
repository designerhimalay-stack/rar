"use client";

import Image from "next/image";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import { preload } from "react-dom";
import { motion, useReducedMotion, type Transition } from "framer-motion";
import { cn } from "@/lib/utils";
import { isRemoteImage } from "@/lib/cms/schema";

/* ------------------------------------------------------------------------------------------------
 * BrandMark: the RAR logo.
 *
 * The client's logo (brand.logo; seeded with the one from rarproperties.ae: a gold house with the
 * RR monogram, RAR PROPERTIES in thin white capitals) is shown as-is. Its lettering is white, so it
 * belongs on the dark menu bar. The box is tall enough for that thin lettering to stay legible.
 * If the logo is removed in the admin, a typeset stand-in (a gold R in a dotted ring, then RAR in
 * gold and PROPERTIES in white) takes its place.
 *
 * With `animated` (the menu bar), the seeded logo is drawn rather than shown: see AnimatedLogo.
 * A logo uploaded in the admin is shown as-is, because the animation is cut to this logo's shapes.
 * ---------------------------------------------------------------------------------------------- */

export const DEFAULT_LOGO = "/brand/rar-properties-logo.png";

const BOX = {
  md: "h-12 w-[124px] tablet:h-[58px] tablet:w-[150px]",
  hero: "h-[56px] w-[144px] min-[430px]:h-[66px] min-[430px]:w-[170px] tablet:h-[84px] tablet:w-[216px] desktop:h-[96px] desktop:w-[248px]",
  lg: "h-20 w-[200px]",
  splash: "h-[116px] w-[284px] tablet:h-[156px] tablet:w-[384px]",
} as const;

export function BrandMark({
  logo,
  size = "md",
  animated = false,
  alwaysFromBlank = false,
  speedScale = 1,
  onReady,
  className,
}: {
  logo?: string | null;
  size?: keyof typeof BOX;
  animated?: boolean;
  alwaysFromBlank?: boolean;
  speedScale?: number;
  onReady?: () => void;
  className?: string;
}) {
  const large = size === "lg" || size === "hero" || size === "splash";
  if (logo && animated && logo === DEFAULT_LOGO) {
    return (
      <AnimatedLogo
        alwaysFromBlank={alwaysFromBlank}
        speedScale={speedScale}
        onReady={onReady}
        className={cn("transition-[width,height] duration-300", BOX[size], className)}
      />
    );
  }
  if (logo) {
    return (
      <span className={cn("relative block transition-[width,height] duration-300", BOX[size], className)}>
        <Image src={logo} alt="R A R Properties" fill sizes="380px" unoptimized={isRemoteImage(logo)} className="object-contain object-left" priority />
      </span>
    );
  }
  return (
    <span className={cn("flex items-center", large ? "gap-3.5" : "gap-2.5", className)}>
      <span
        aria-hidden="true"
        className={cn("flex shrink-0 items-center justify-center rounded-full border border-dotted font-display font-semibold leading-none", large ? "h-14 w-14 border-2 text-[26px]" : "h-9 w-9 text-[17px] tablet:h-10 tablet:w-10 tablet:text-[19px]")}
        style={{ borderColor: "var(--color-gold)", color: "var(--color-gold)" }}
      >
        R
      </span>
      <span className={cn("whitespace-nowrap font-inter font-medium uppercase leading-none", large ? "text-[20px] tracking-[0.22em]" : "text-[13px] tracking-[0.2em] tablet:text-[14px]")}>
        <span className="font-semibold" style={{ color: "var(--color-gold)" }}>RAR</span> <span className="text-white">Properties</span>
      </span>
    </span>
  );
}

/** The mark alone (brand.mark: the house and RR monogram), for small places such as the service cards. */
export function BrandSymbol({ mark, className }: { mark?: string | null; className?: string }) {
  if (mark) {
    return (
      <span className={cn("relative block h-14 w-14", className)}>
        <Image src={mark} alt="" fill sizes="56px" unoptimized={isRemoteImage(mark)} className="object-contain object-left" />
      </span>
    );
  }
  return (
    <span
      aria-hidden="true"
      className={cn("flex h-10 w-10 items-center justify-center rounded-full border border-dotted font-display text-[19px] font-semibold leading-none", className)}
      style={{ borderColor: "var(--color-gold)", color: "var(--color-gold)" }}
    >
      R
    </span>
  );
}

/* ------------------------------------------------------------------------------------------------
 * AnimatedLogo: the seeded logo, drawn in on the first page load.
 *
 * The logo PNG is split into three layers of the same canvas (public/brand/logo-layers, a third of
 * the 1320 x 540 source, so they stack exactly), shown in an SVG whose viewBox is the source's
 * pixels. Each layer is revealed through its own mask:
 *   1. the house: a stroke along the outline's centre line draws it like a pen, from the foot, up
 *      the wall, over the roof; as the pen passes the peak a small gold glint opens and closes there;
 *   2. the RR monogram: a soft-edged fill rises through it from the bottom;
 *   3. RAR PROPERTIES: a soft-edged wipe from left to right.
 * Then a pale sheen passes over the gold (house and monogram) now and then, and on hover.
 *
 * Drawn from blank on the first page of a visit; on a later page the logo starts drawn. Then, each
 * time the visitor scrolls into another section, the drawing plays again at REPLAY_SPEED (once the
 * new section has settled, and never over a drawing still under way). With reduced motion the finished logo is shown and nothing moves. The drawing waits
 * for the three layers to load (at most LOAD_WAIT_MS), so it is never played to an empty box.
 * ---------------------------------------------------------------------------------------------- */

const LAYERS = {
  house: "/brand/logo-layers/house.png",
  monogram: "/brand/logo-layers/monogram.png",
  wordmark: "/brand/logo-layers/wordmark.png",
} as const;

/** The house outline's centre line in the source's pixels, measured from the PNG, from the foot of the
 * wall to the end of the roof. Each end is carried a little past the outline so the stroke's flat
 * ends never clip it. */
const HOUSE_LINE = "M72 525H18V201L258 14L506 210";
/** The roof peak, where the glint opens. */
const PEAK = { x: 258, y: 14 };
/** A four-pointed glint, centred on the peak, with curved sides. */
const GLINT_SHAPE = `M${PEAK.x} ${PEAK.y - 78}Q${PEAK.x + 9} ${PEAK.y - 9} ${PEAK.x + 78} ${PEAK.y}Q${PEAK.x + 9} ${PEAK.y + 9} ${PEAK.x} ${PEAK.y + 78}Q${PEAK.x - 9} ${PEAK.y + 9} ${PEAK.x - 78} ${PEAK.y}Q${PEAK.x - 9} ${PEAK.y - 9} ${PEAK.x} ${PEAK.y - 78}Z`;

/** Timeline, in seconds from when the layers have loaded. */
const DRAW = { at: 0.15, duration: 1.6, ease: [0.65, 0, 0.35, 1] } as const;
/** The peak is 68% along the line, which with DRAW's easing the pen reaches 56.9% of the way through. */
const PEN_AT_PEAK = DRAW.at + DRAW.duration * 0.569;
/** The glint opens to its brightest (GLINT.bright of its duration) just as the pen turns over the peak. */
const GLINT = { duration: 0.9, bright: 0.4 } as const;
const GLINT_AT = PEN_AT_PEAK + 0.04 - GLINT.duration * GLINT.bright;
const RISE = { at: 0.55, duration: 1.25, ease: [0.45, 0, 0.2, 1] } as const;
const WIPE = { at: 1.15, duration: 1.05, ease: [0.22, 1, 0.36, 1] } as const;
/** The sheen: first pass once the logo is drawn, then every SHINE_EVERY_MS while the tab is visible. */
const FIRST_SHINE_MS = 2600;
const SHINE_EVERY_MS = 7000;
const LOAD_WAIT_MS = 1500;
/** When the whole drawing has finished, in seconds at full speed. */
const DRAWN_BY = Math.max(DRAW.at + DRAW.duration, RISE.at + RISE.duration, WIPE.at + WIPE.duration);

/** On a change of section the drawing plays again, quicker (this fraction of the first timeline). */
const REPLAY_SPEED = 0.6;
/** The section under this point (a fraction of the viewport's height, below the menu bar) is "current". */
const PROBE_AT = 0.4;
/** A new section must stay current this long before the logo replays, so a fast scroll past several
 * sections plays it once, where the visitor stops. */
const SETTLE_MS = 160;

/** The outermost section (or footer) of the page at a point on screen, i.e. the one on top there. */
function sectionAt(x: number, y: number): Element | null {
  let found: Element | null = null;
  for (let el = document.elementFromPoint(x, y); el && el !== document.body; el = el.parentElement) {
    if (el.closest("nav")) return null; // the open menu covers the page
    if (el.matches("section, footer")) found = el;
  }
  return found;
}

/** False until the logo has been drawn once in this visit (module state, so it survives page changes). */
let introPlayed = false;

function loadImage(src: string) {
  return new Promise<void>((resolve) => {
    const img = new window.Image();
    img.onload = img.onerror = () => resolve();
    img.src = src;
  });
}

function AnimatedLogo({
  className,
  alwaysFromBlank = false,
  speedScale = 1,
  onReady,
}: {
  className?: string;
  alwaysFromBlank?: boolean;
  speedScale?: number;
  onReady?: () => void;
}) {
  for (const src of Object.values(LAYERS)) preload(src, { as: "image", fetchPriority: "high" });

  const reduced = useReducedMotion();
  const [intro] = useState(() => alwaysFromBlank || !introPlayed);
  const [loaded, setLoaded] = useState(!intro);
  const onReadyRef = useRef(onReady);
  onReadyRef.current = onReady;
  const [sheens, setSheens] = useState(0);
  /** How many times the drawing has been replayed (on section changes); it keys the SVG, so each
   * replay remounts it from blank. */
  const [replays, setReplays] = useState(0);
  const sheenRunning = useRef(false);
  /** Until this time (performance.now) the logo is being drawn and the sheen holds off, since it is
   * masked by the whole gold and would light parts not yet drawn. */
  const drawingUntil = useRef(intro ? Infinity : 0);
  const uid = useId().replace(/[^\w-]/g, "");
  const ref = (name: string) => `logo-${uid}-${name}`;
  const url = (name: string) => `url(#${ref(name)})`;

  const shine = useCallback(() => {
    if (reduced || sheenRunning.current || performance.now() < drawingUntil.current) return;
    sheenRunning.current = true;
    setSheens((n) => n + 1);
  }, [reduced]);

  useEffect(() => {
    if (loaded && intro) drawingUntil.current = performance.now() + DRAWN_BY * 1000;
  }, [loaded, intro]);

  // Replay the drawing when the section on screen changes.
  useEffect(() => {
    if (!loaded || reduced) return;
    let current = sectionAt(window.innerWidth / 2, window.innerHeight * PROBE_AT);
    /** The section the logo was last drawn for; a section the visitor scrolls past and back to is new. */
    let drawnFor = current;
    let frame = 0;
    let settle = 0;
    const replay = () => {
      if (document.hidden || current === drawnFor) return;
      // A drawing under way finishes first; then the logo is drawn for wherever the visitor is.
      const busy = drawingUntil.current - performance.now();
      if (busy > 0) {
        settle = window.setTimeout(replay, busy + SETTLE_MS);
        return;
      }
      drawnFor = current;
      drawingUntil.current = performance.now() + DRAWN_BY * REPLAY_SPEED * 1000;
      sheenRunning.current = false; // a sheen under way is dropped with the old SVG
      setSheens(0);
      setReplays((n) => n + 1);
    };
    const check = () => {
      frame = 0;
      const now = sectionAt(window.innerWidth / 2, window.innerHeight * PROBE_AT);
      if (!now || now === current) return;
      current = now;
      window.clearTimeout(settle);
      settle = window.setTimeout(replay, SETTLE_MS);
    };
    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(check);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.cancelAnimationFrame(frame);
      window.clearTimeout(settle);
    };
  }, [loaded, reduced]);

  useEffect(() => {
    introPlayed = true;
    if (loaded) {
      onReadyRef.current?.();
      return;
    }
    let cancelled = false;
    const wait = new Promise<void>((resolve) => window.setTimeout(resolve, LOAD_WAIT_MS));
    Promise.race([Promise.all(Object.values(LAYERS).map(loadImage)), wait]).then(() => {
      if (!cancelled) {
        setLoaded(true);
        onReadyRef.current?.();
      }
    });
    return () => {
      cancelled = true;
    };
  }, [loaded]);

  // A sheen on hover and on keyboard focus. Listened for on the link around the logo, not on the logo:
  // the link's `hit-slop` layer sits over it and takes the pointer.
  const box = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const host = box.current?.closest<HTMLElement>("a, button") ?? box.current;
    if (!host) return;
    host.addEventListener("pointerenter", shine);
    host.addEventListener("focus", shine);
    return () => {
      host.removeEventListener("pointerenter", shine);
      host.removeEventListener("focus", shine);
    };
  }, [shine]);

  useEffect(() => {
    if (!loaded || reduced) return;
    const first = window.setTimeout(shine, intro ? FIRST_SHINE_MS : 1200);
    const every = window.setInterval(() => {
      if (!document.hidden) shine();
    }, SHINE_EVERY_MS);
    return () => {
      window.clearTimeout(first);
      window.clearInterval(every);
    };
  }, [loaded, reduced, intro, shine]);

  // Drawn once the layers are in, or at once with reduced motion.
  const on = loaded || reduced === true;
  // The first visit draws from blank, and so does every replay; a later page shows the logo drawn.
  const fromBlank = intro || replays > 0;
  const speed = (replays > 0 ? REPLAY_SPEED : 1) * speedScale;
  const step = (s: { at: number; duration: number; ease: readonly number[] }): Transition =>
    reduced ? { duration: 0 } : { delay: s.at * speed, duration: s.duration * speed, ease: s.ease as Transition["ease"] };

  return (
    <span ref={box} className={cn("relative block", className)}>
      <svg key={replays} viewBox="0 0 1320 540" preserveAspectRatio="xMinYMid meet" className="absolute inset-0 h-full w-full overflow-visible" aria-hidden="true" focusable="false">
        <defs>
          <mask id={ref("house")} maskUnits="userSpaceOnUse" x="-40" y="-40" width="1400" height="620">
            <motion.path
              d={HOUSE_LINE}
              fill="none"
              stroke="#fff"
              strokeWidth={34}
              strokeLinejoin="miter"
              initial={fromBlank ? { pathLength: 0 } : false}
              animate={{ pathLength: on ? 1 : 0 }}
              transition={step(DRAW)}
            />
          </mask>

          <linearGradient id={ref("rise-edge")} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#000" />
            <stop offset="0.16" stopColor="#fff" />
          </linearGradient>
          <mask id={ref("monogram")} maskUnits="userSpaceOnUse" x="0" y="0" width="1320" height="540">
            <motion.rect x="0" width="1320" height="760" fill={url("rise-edge")} initial={fromBlank ? { attrY: 540 } : false} animate={{ attrY: on ? -10 : 540 }} transition={step(RISE)} />
          </mask>

          <linearGradient id={ref("wipe-edge")} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#fff" />
            <stop offset="0.8" stopColor="#fff" />
            <stop offset="1" stopColor="#000" />
          </linearGradient>
          <mask id={ref("wordmark")} maskUnits="userSpaceOnUse" x="0" y="0" width="1320" height="540">
            <motion.rect y="0" width="1000" height="540" fill={url("wipe-edge")} initial={fromBlank ? { attrX: -492 } : false} animate={{ attrX: on ? 520 : -492 }} transition={step(WIPE)} />
          </mask>

          {/* The gold of the logo (house and monogram), as an alpha mask for the sheen. */}
          <mask id={ref("gold")} maskUnits="userSpaceOnUse" x="0" y="0" width="1320" height="540" style={{ maskType: "alpha" }}>
            <image href={LAYERS.house} width="1320" height="540" preserveAspectRatio="none" />
            <image href={LAYERS.monogram} width="1320" height="540" preserveAspectRatio="none" />
          </mask>
          <linearGradient id={ref("sheen")} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#fff6dc" stopOpacity="0" />
            <stop offset="0.5" stopColor="#fffaf0" stopOpacity="0.92" />
            <stop offset="1" stopColor="#fff6dc" stopOpacity="0" />
          </linearGradient>
          <radialGradient id={ref("glint-glow")}>
            <stop offset="0" stopColor="#f3e2b3" stopOpacity="0.7" />
            <stop offset="1" stopColor="#c9a962" stopOpacity="0" />
          </radialGradient>
        </defs>

        <image href={LAYERS.house} width="1320" height="540" preserveAspectRatio="none" mask={url("house")} />
        <image href={LAYERS.monogram} width="1320" height="540" preserveAspectRatio="none" mask={url("monogram")} />
        <image href={LAYERS.wordmark} width="1320" height="540" preserveAspectRatio="none" mask={url("wordmark")} />

        <g mask={url("gold")}>
          {sheens > 0 && (
            <motion.rect
              key={sheens}
              x="0"
              y="-60"
              width="190"
              height="660"
              fill={url("sheen")}
              initial={{ x: -320, skewX: -22 }}
              animate={{ x: 720 }}
              transition={{ duration: 1.4, ease: [0.45, 0, 0.25, 1] }}
              onAnimationComplete={() => {
                sheenRunning.current = false;
              }}
            />
          )}
        </g>

        {/* Rendered the same on the server and in the browser (reduced motion is only known in the
            browser); with reduced motion it simply never opens. */}
        {fromBlank && (
          <motion.g
            initial={{ opacity: 0, scale: 0, rotate: -60 }}
            animate={on && !reduced ? { opacity: [0, 1, 0], scale: [0, 1, 0.2], rotate: [-60, 0, 30] } : undefined}
            transition={{ delay: GLINT_AT * speed, duration: GLINT.duration * speed, times: [0, GLINT.bright, 1], ease: "easeInOut" }}
          >
            <circle cx={PEAK.x} cy={PEAK.y} r="96" fill={url("glint-glow")} />
            <path d={GLINT_SHAPE} fill="#fff7e2" />
          </motion.g>
        )}
      </svg>
    </span>
  );
}

export default BrandMark;
