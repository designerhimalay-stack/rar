"use client";

import { useRef, useSyncExternalStore } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, useScroll, useTransform, type MotionValue } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { useSiteContent } from "@/lib/cms/context";
import { areaHref, isRemoteImage, type Area } from "@/lib/cms/schema";
import { LABEL } from "@/lib/design";
import { RollButton } from "@/components/sections/ScatterCtaSection";

/* ------------------------------------------------------------------------------------------------
 * AreasSection: "Areas and Communities".
 *
 * Added on 2026-12-19 from the client's feedback (docs/client-feedback/2026-12-19-plan.md, §7). The
 * client's layout reference is the page's own scatter section (ScatterCtaSection), so this keeps
 * its mechanics: a stage pins for TRAVEL px while the area photos, stacked in the centre, spread out
 * to three on each side and the heading appears between them. Each photo carries its area's name
 * and opens the listings page filtered to that area (/properties?area=...).
 *
 * Below 810px a scatter would bury the heading, so the areas are a plain two-column grid of photo
 * cards under the heading instead.
 * ---------------------------------------------------------------------------------------------- */

const TRAVEL = 900;
/** The heading and the names appear over the last part of the travel. */
const TEXT_FROM = 0.7;
const BOX = 420;
const PHONE_QUERY = "(max-width: 809px)";

/** Final scale and offset from the centre for each position: three down the left, three down the right. */
const SPOTS = [
  { s: 0.44, x: -520, y: -250 },
  { s: 0.5, x: -560, y: 40 },
  { s: 0.42, x: -470, y: 310 },
  { s: 0.44, x: 520, y: -250 },
  { s: 0.5, x: 560, y: 40 },
  { s: 0.42, x: 470, y: 310 },
];
/** Narrow desktops (810-1199px): the same pattern pulled in. */
const SPOTS_NARROW = SPOTS.map((t) => ({ s: t.s * 0.82, x: Math.round(t.x * 0.62), y: t.y }));

const INK = "var(--color-ink)";
const INK_SOFT = "var(--color-ink-2)";
const LINE = "rgba(79, 71, 66, 0.18)";

function subscribe(query: string) {
  return (onChange: () => void) => {
    const mq = window.matchMedia(query);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  };
}
const subscribePhone = subscribe(PHONE_QUERY);
const NARROW_QUERY = "(max-width: 1199px)";
const subscribeNarrow = subscribe(NARROW_QUERY);

/** "covering" + "Dubai Marina, Downtown Dubai and JVC." */
function covering(lead: string, areas: Area[]) {
  const names = areas.map((a) => a.name).filter(Boolean);
  if (!names.length) return lead;
  const list = names.length === 1 ? names[0] : `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`;
  return lead ? `${lead} ${list}.` : `${list}.`;
}

function ScatterArea({ index, area, progress, narrow, reveal, events }: { index: number; area: Area; progress: MotionValue<number>; narrow: boolean; reveal: MotionValue<number>; events: MotionValue<"auto" | "none"> }) {
  const spot = (narrow ? SPOTS_NARROW : SPOTS)[index % SPOTS.length];
  const x = useTransform(progress, [0, 1], [0, spot.x]);
  const y = useTransform(progress, [0, 1], [0, spot.y]);
  const scale = useTransform(progress, [0, 1], [1, spot.s]);
  const size = BOX * spot.s;
  const left = index % SPOTS.length < 3;
  return (
    <motion.div className="pointer-events-none absolute inset-0" style={{ x, y }}>
      {/* scaled as a whole, so the link's hit area is the photo as drawn */}
      <motion.div className="absolute inset-0" style={{ scale, pointerEvents: events }}>
        <Link
          href={areaHref(area)}
          aria-label={`${area.name}: see properties`}
          className="group absolute inset-0 block overflow-hidden outline-none focus-visible:outline focus-visible:outline-[6px] focus-visible:outline-offset-[10px] focus-visible:outline-[color:var(--color-gold-ink)]"
        >
          <Image src={area.image} alt="" fill sizes={`${BOX}px`} unoptimized={isRemoteImage(area.image)} className="object-cover transition-transform duration-700 group-hover:scale-[1.06]" draggable={false} />
        </Link>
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
  const isPhone = useSyncExternalStore(subscribePhone, () => window.matchMedia(PHONE_QUERY).matches, () => false);
  const narrow = useSyncExternalStore(subscribeNarrow, () => window.matchMedia(NARROW_QUERY).matches, () => false);
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const textOpacity = useTransform(scrollYProgress, [TEXT_FROM, 1], [0, 1]);
  const textScale = useTransform(scrollYProgress, [TEXT_FROM, 1], [0.92, 1]);
  const textEvents = useTransform(scrollYProgress, (p) => (p > TEXT_FROM + 0.1 ? "auto" : "none"));

  if (!areas.enabled || !areas.items.length) return null;
  const items = areas.items.slice(0, SPOTS.length);

  if (isPhone) {
    return (
      <section id="areas" aria-label={areas.heading} className="w-full bg-cream px-5 py-20">
        <Heading className="mx-auto mb-10 flex max-w-[520px] flex-col items-center gap-4 text-center" />
        <ul className="grid grid-cols-2 gap-3">
          {areas.items.map((area, i) => (
            <li key={`${area.name}-${i}`}>
              <Link href={areaHref(area)} className="group block outline-none">
                <span className="relative block aspect-square overflow-hidden">
                  <Image src={area.image} alt="" fill sizes="50vw" unoptimized={isRemoteImage(area.image)} className="object-cover transition-transform duration-700 group-hover:scale-[1.06]" />
                </span>
                <span className="mt-2 flex items-center gap-1">
                  <span className={`${LABEL} tracking-[0.12em] text-ink group-focus-visible:underline`}>{area.name}</span>
                  <ArrowUpRight className="h-3.5 w-3.5" style={{ color: "var(--color-gold-ink)" }} aria-hidden="true" />
                </span>
              </Link>
            </li>
          ))}
        </ul>
        {areas.cta.label && (
          <div className="mt-10 flex justify-center">
            <RollButton href={areas.cta.href}>{areas.cta.label}</RollButton>
          </div>
        )}
        <Credits areas={areas.items} className="mt-8 text-center" />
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
            <ScatterArea key={`${area.name}-${i}`} index={i} area={area} progress={scrollYProgress} narrow={narrow} reveal={textOpacity} events={textEvents} />
          ))}
        </div>
      </div>
    </section>
  );
}

export default AreasSection;
