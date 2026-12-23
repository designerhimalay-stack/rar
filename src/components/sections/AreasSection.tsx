"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import Image from "next/image";
import { AnimatePresence, motion, useScroll, useTransform, type MotionValue } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { useSiteContent } from "@/lib/cms/context";
import { isRemoteImage, type Area } from "@/lib/cms/schema";
import { LABEL } from "@/lib/design";
import { RollButton } from "@/components/sections/ScatterCtaSection";
import { AreaGuideModal } from "@/components/sections/AreaGuideModal";
import { registerSnapZone } from "@/components/LenisProvider";
import { layoutTop } from "@/lib/motion";

/* ------------------------------------------------------------------------------------------------
 * AreasSection: "Areas and Communities".
 *
 * Added on 2026-12-19 from the client's feedback (docs/client-feedback/2026-12-19-plan.md, §7). The
 * client's layout reference is the page's own scatter section (ScatterCtaSection), so this keeps
 * its mechanics: a stage pins for TRAVEL px while the area photos, stacked in the centre, spread out
 * to three on each side and the heading appears between them. Each photo carries its area's name
 * and opens its guide (AreaGuideModal, added on 2026-12-22 from the client's email of 2026-12-21,
 * §7), which links on to the listings filtered to that area (/properties?area=...).
 *
 * The spread is over by SPREAD_END of the travel, so the finished layout (photos, names, heading)
 * holds on screen for the rest of it rather than only at its last pixel. The whole layout is scaled
 * down to fit windows smaller than the 1440x900 it is drawn for.
 *
 * Below 1200px three photos either side would crowd the heading, so the areas are a plain grid of
 * photo cards under the heading instead (two columns on phones, three on tablets).
 * ---------------------------------------------------------------------------------------------- */

const TRAVEL = 900;
/** Where in the travel the photos reach their places; the rest is held. */
const SPREAD_END = 0.7;
/** The heading and the names fade in from TEXT_FROM to SPREAD_END. */
const TEXT_FROM = 0.45;
/* Every range runs from 0 to 1. framer-motion hands these to the browser's scroll timeline, and
   there a range that stops short of 1 does not hold its last value: it plays back to the first. */
const HOLD = [0, SPREAD_END, 1];
const TEXT_HOLD = [0, TEXT_FROM, SPREAD_END, 1];
const BOX = 420;
const COMPACT_QUERY = "(max-width: 1199px)";

/** Final scale and offset from the centre for each position: three down the left, three down the right. */
const SPOTS = [
  { s: 0.44, x: -520, y: -250 },
  { s: 0.5, x: -560, y: 40 },
  { s: 0.42, x: -470, y: 310 },
  { s: 0.44, x: 520, y: -250 },
  { s: 0.5, x: 560, y: 40 },
  { s: 0.42, x: 470, y: 310 },
];
/** Half the layout's width and height at full size: the outermost photo edge, and the lowest name. */
const HALF_W = Math.max(...SPOTS.map((t) => Math.abs(t.x) + (BOX * t.s) / 2));
const REACH_UP = Math.max(...SPOTS.map((t) => -t.y + (BOX * t.s) / 2));
const REACH_DOWN = Math.max(...SPOTS.map((t) => t.y + (BOX * t.s) / 2 + 30));
/** Space kept clear above the layout for the fixed navbar, and below it. */
const CLEAR_TOP = 96;
const CLEAR_BOTTOM = 24;

/** How much to shrink the layout so it fits a window of this size (1 = drawn size). */
function fitFor(width: number, height: number) {
  const across = (width / 2 - 24) / HALF_W;
  // the layout is centred in the window, so each half has to clear its own edge
  const down = Math.min((height / 2 - CLEAR_TOP) / REACH_UP, (height / 2 - CLEAR_BOTTOM) / REACH_DOWN);
  return Math.max(0.55, Math.min(1, across, down));
}

const INK = "var(--color-ink)";
const INK_SOFT = "var(--color-ink-2)";
const LINE = "rgba(79, 71, 66, 0.18)";

function subscribeCompact(onChange: () => void) {
  const mq = window.matchMedia(COMPACT_QUERY);
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
}
function subscribeResize(onChange: () => void) {
  window.addEventListener("resize", onChange);
  return () => window.removeEventListener("resize", onChange);
}
const windowFit = () => fitFor(window.innerWidth, window.innerHeight);

/** "covering" + "Dubai Marina, Downtown Dubai and JVC." */
function covering(lead: string, areas: Area[]) {
  const names = areas.map((a) => a.name).filter(Boolean);
  if (!names.length) return lead;
  const list = names.length === 1 ? names[0] : `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`;
  return lead ? `${lead} ${list}.` : `${list}.`;
}

function ScatterArea({ index, area, progress, fit, reveal, events, onOpen }: { index: number; area: Area; progress: MotionValue<number>; fit: number; reveal: MotionValue<number>; events: MotionValue<"auto" | "none">; onOpen: (area: Area) => void }) {
  const spot = SPOTS[index % SPOTS.length];
  const x = useTransform(progress, HOLD, [0, spot.x * fit, spot.x * fit]);
  const y = useTransform(progress, HOLD, [0, spot.y * fit, spot.y * fit]);
  const scale = useTransform(progress, HOLD, [1, spot.s * fit, spot.s * fit]);
  const size = BOX * spot.s * fit;
  const left = index % SPOTS.length < 3;
  return (
    <motion.div className="pointer-events-none absolute inset-0" style={{ x, y }}>
      {/* scaled as a whole, so the button's hit area is the photo as drawn */}
      <motion.div className="absolute inset-0" style={{ scale, pointerEvents: events }}>
        <button
          type="button"
          onClick={() => onOpen(area)}
          aria-label={`${area.name}: area guide`}
          aria-haspopup="dialog"
          className="group absolute inset-0 block cursor-pointer overflow-hidden outline-none focus-visible:outline focus-visible:outline-[6px] focus-visible:outline-offset-[10px] focus-visible:outline-[color:var(--color-gold-ink)]"
        >
          <Image src={area.image} alt="" fill sizes={`${BOX}px`} unoptimized={isRemoteImage(area.image)} className="object-cover transition-transform duration-700 group-hover:scale-[1.06]" draggable={false} />
        </button>
      </motion.div>
      {/* the name, beside the photo on the side facing the heading */}
      <motion.span
        className="pointer-events-none absolute flex items-center gap-1.5 whitespace-nowrap"
        style={{
          opacity: reveal,
          top: `calc(50% + ${size / 2 + 10}px)`,
          ...(left ? { left: `calc(50% - ${size / 2}px)` } : { right: `calc(50% - ${size / 2}px)` }),
        }}
      >
        <span className={`${LABEL} text-[12px] tracking-[0.14em]`} style={{ color: INK }}>{area.name}</span>
        <ArrowUpRight className="h-3.5 w-3.5" style={{ color: "var(--color-gold-ink)" }} aria-hidden="true" />
      </motion.span>
    </motion.div>
  );
}

/** Credits the photo licences ask for (CC BY and the like), linked to each photo's source. */
function Credits({ areas, className }: { areas: Area[]; className?: string }) {
  const credits = areas.filter((a) => a.credit?.text);
  if (!credits.length) return null;
  return (
    <p className={`font-inter text-[11px] leading-[16px] ${className ?? ""}`} style={{ color: "rgba(79, 71, 66, 0.6)" }}>
      {credits.map((a, i) => (
        <span key={a.name}>
          {i > 0 && " · "}
          <a href={a.credit!.href} target="_blank" rel="noreferrer" className="underline-offset-2 hover:underline focus-visible:underline">{a.credit!.text}</a>
        </span>
      ))}
    </p>
  );
}

function Heading({ className }: { className?: string }) {
  const { areas } = useSiteContent();
  return (
    <div className={className}>
      {areas.eyebrow && <p className={LABEL} style={{ color: "var(--color-gold-ink)" }}>{areas.eyebrow}</p>}
      <h2 className="font-display text-[34px] font-normal uppercase leading-[1.02] tracking-[-0.03em] tablet:text-[60px] tablet:leading-[60px]" style={{ color: INK }}>
        {areas.heading}
      </h2>
      <p className="font-inter text-[16px] font-normal leading-[22px] tracking-[-0.3px] tablet:text-[18px] tablet:leading-[27px]" style={{ color: INK_SOFT }}>
        {covering(areas.subtitle, areas.items)}
      </p>
    </div>
  );
}

export function AreasSection() {
  const { areas } = useSiteContent();
  const compact = useSyncExternalStore(subscribeCompact, () => window.matchMedia(COMPACT_QUERY).matches, () => false);
  const fit = useSyncExternalStore(subscribeResize, windowFit, () => 1);
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const textOpacity = useTransform(scrollYProgress, TEXT_HOLD, [0, 0, 1, 1]);
  const textScale = useTransform(scrollYProgress, TEXT_HOLD, [0.92, 0.92, 1, 1]);
  const textEvents = useTransform(scrollYProgress, (p) => (p > (TEXT_FROM + SPREAD_END) / 2 ? "auto" : "none"));
  // The spread is a transition the page should never rest halfway through (client, 2026-12-21).
  useEffect(
    () =>
      registerSnapZone(() => {
        const el = ref.current;
        if (!el) return null; // the compact grid has no stage
        const top = layoutTop(el);
        return { start: top, end: top + TRAVEL * SPREAD_END };
      }),
    [],
  );
  const [open, setOpen] = useState<Area | null>(null);
  const close = useCallback(() => setOpen(null), []);
  const guide = <AnimatePresence>{open ? <AreaGuideModal key={open.name} area={open} onClose={close} /> : null}</AnimatePresence>;

  if (!areas.enabled || !areas.items.length) return null;
  const items = areas.items.slice(0, SPOTS.length);

  if (compact) {
    return (
      <section id="areas" aria-label={areas.heading} className="w-full bg-cream px-5 py-20 tablet:px-10 tablet:py-28">
        <Heading className="mx-auto mb-10 flex max-w-[560px] flex-col items-center gap-4 text-center" />
        <ul className="grid grid-cols-2 gap-3 tablet:grid-cols-3 tablet:gap-5">
          {areas.items.map((area, i) => (
            <li key={`${area.name}-${i}`}>
              <button type="button" onClick={() => setOpen(area)} aria-haspopup="dialog" className="group block w-full cursor-pointer text-left outline-none">
                <span className="relative block aspect-square overflow-hidden">
                  <Image src={area.image} alt="" fill sizes="(min-width: 810px) 33vw, 50vw" unoptimized={isRemoteImage(area.image)} className="object-cover transition-transform duration-700 group-hover:scale-[1.06]" />
                </span>
                <span className="mt-2 flex items-center gap-1">
                  <span className={`${LABEL} tracking-[0.12em] text-ink group-focus-visible:underline`}>{area.name}</span>
                  <ArrowUpRight className="h-3.5 w-3.5" style={{ color: "var(--color-gold-ink)" }} aria-hidden="true" />
                </span>
              </button>
            </li>
          ))}
        </ul>
        {areas.cta.label && (
          <div className="mt-10 flex justify-center">
            <RollButton href={areas.cta.href}>{areas.cta.label}</RollButton>
          </div>
        )}
        <Credits areas={areas.items} className="mt-8 text-center" />
        {guide}
      </section>
    );
  }

  return (
    <section ref={ref} id="areas" aria-label={areas.heading} className="relative w-full" style={{ height: `calc(100svh + ${TRAVEL}px)` }}>
      <div className="sticky top-0 flex h-svh w-full flex-col items-center justify-center overflow-hidden bg-cream">
        <span aria-hidden="true" className="absolute inset-y-0 left-4 w-px" style={{ backgroundColor: LINE }} />
        <span aria-hidden="true" className="absolute inset-y-0 right-4 w-px" style={{ backgroundColor: LINE }} />

        {/* heading, sub-line and the button */}
        <motion.div className="relative flex w-full max-w-[560px] flex-col items-center gap-9 px-4 text-center" style={{ opacity: textOpacity, scale: textScale, pointerEvents: textEvents }}>
          <Heading className="flex flex-col items-center gap-4" />
          {areas.cta.label && <RollButton href={areas.cta.href}>{areas.cta.label}</RollButton>}
        </motion.div>

        <motion.div className="absolute inset-x-0 bottom-5 z-[2] px-10 text-center" style={{ opacity: textOpacity, pointerEvents: textEvents }}>
          <Credits areas={items} />
        </motion.div>

        {/* the stack: the area photos on one square, spreading with the scroll; the last paints on top.
            The square itself takes no clicks, so it never covers the button once the photos have gone. */}
        <div className="pointer-events-none absolute left-1/2 top-1/2 z-[1]" style={{ width: BOX, height: BOX, marginLeft: -BOX / 2, marginTop: -BOX / 2 }}>
          {items.map((area, i) => (
            <ScatterArea key={`${area.name}-${i}`} index={i} area={area} progress={scrollYProgress} fit={fit} reveal={textOpacity} events={textEvents} onOpen={setOpen} />
          ))}
        </div>
      </div>
      {guide}
    </section>
  );
}

export default AreasSection;
