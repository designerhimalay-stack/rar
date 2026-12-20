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

const BOX = { md: "h-12 w-[124px] tablet:h-[58px] tablet:w-[150px]", lg: "h-20 w-[200px]" } as const;

export function BrandMark({ logo, size = "md", animated = false, className }: { logo?: string | null; size?: "md" | "lg"; animated?: boolean; className?: string }) {
  const large = size === "lg";
  if (logo && animated && logo === DEFAULT_LOGO) return <AnimatedLogo className={cn(BOX[size], className)} />;
  if (logo) {
    return (
      <span className={cn("relative block", BOX[size], className)}>
        <Image src={logo} alt="RAR Properties" fill sizes="200px" unoptimized={isRemoteImage(logo)} className="object-contain object-left" priority />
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
 * Played once per visit: on a later mount (moving between pages) the logo is already drawn and only
 * the sheen runs. With reduced motion the finished logo is shown and nothing moves. The drawing waits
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

/** False until the logo has been drawn once in this visit (module state, so it survives page changes). */
let introPlayed = false;

function loadImage(src: string) {
  return new Promise<void>((resolve) => {
    const img = new window.Image();
    img.onload = img.onerror = () => resolve();
    img.src = src;
  });
}

function AnimatedLogo({ className }: { className?: string }) {
  for (const src of Object.values(LAYERS)) preload(src, { as: "image", fetchPriority: "high" });

  const reduced = useReducedMotion();
  const [intro] = useState(() => !introPlayed);
  const [loaded, setLoaded] = useState(!intro);
  const [sheens, setSheens] = useState(0);
  const sheenRunning = useRef(false);
  const uid = useId().replace(/[^\w-]/g, "");
  const ref = (name: string) => `logo-${uid}-${name}`;
  const url = (name: string) => `url(#${ref(name)})`;

  const shine = useCallback(() => {
    if (reduced || sheenRunning.current) return;
    sheenRunning.current = true;
    setSheens((n) => n + 1);
  }, [reduced]);

  useEffect(() => {
    introPlayed = true;
    if (loaded) return;
    let cancelled = false;
    const wait = new Promise<void>((resolve) => window.setTimeout(resolve, LOAD_WAIT_MS));
    Promise.race([Promise.all(Object.values(LAYERS).map(loadImage)), wait]).then(() => {
      if (!cancelled) setLoaded(true);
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
  const step = (s: { at: number; duration: number; ease: readonly number[] }): Transition =>
    reduced ? { duration: 0 } : { delay: s.at, duration: s.duration, ease: s.ease as Transition["ease"] };

  return (
    <span ref={box} className={cn("relative block", className)}>
      <svg viewBox="0 0 1320 540" preserveAspectRatio="xMinYMid meet" className="absolute inset-0 h-full w-full overflow-visible" aria-hidden="true" focusable="false">
        <defs>
          <mask id={ref("house")} maskUnits="userSpaceOnUse" x="-40" y="-40" width="1400" height="620">
            <motion.path
              d={HOUSE_LINE}
              fill="none"
              stroke="#fff"
              strokeWidth={34}
              strokeLinejoin="miter"
              initial={intro ? { pathLength: 0 } : false}
              animate={{ pathLength: on ? 1 : 0 }}
              transition={step(DRAW)}
            />
          </mask>

          <linearGradient id={ref("rise-edge")} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#000" />
            <stop offset="0.16" stopColor="#fff" />
          </linearGradient>
          <mask id={ref("monogram")} maskUnits="userSpaceOnUse" x="0" y="0" width="1320" height="540">
            <motion.rect x="0" width="1320" height="760" fill={url("rise-edge")} initial={intro ? { attrY: 540 } : false} animate={{ attrY: on ? -10 : 540 }} transition={step(RISE)} />
          </mask>

          <linearGradient id={ref("wipe-edge")} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#fff" />
            <stop offset="0.8" stopColor="#fff" />
            <stop offset="1" stopColor="#000" />
          </linearGradient>
          <mask id={ref("wordmark")} maskUnits="userSpaceOnUse" x="0" y="0" width="1320" height="540">
            <motion.rect y="0" width="1000" height="540" fill={url("wipe-edge")} initial={intro ? { attrX: -492 } : false} animate={{ attrX: on ? 520 : -492 }} transition={step(WIPE)} />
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
        {intro && (
          <motion.g
            initial={{ opacity: 0, scale: 0, rotate: -60 }}
            animate={on && !reduced ? { opacity: [0, 1, 0], scale: [0, 1, 0.2], rotate: [-60, 0, 30] } : undefined}
            transition={{ delay: GLINT_AT, duration: GLINT.duration, times: [0, GLINT.bright, 1], ease: "easeInOut" }}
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
