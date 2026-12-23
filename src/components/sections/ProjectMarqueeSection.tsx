"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { motion, useAnimationFrame, useMotionValue, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { Quote, Star } from "lucide-react";
import { useSiteContent } from "@/lib/cms/context";
import type { Review } from "@/lib/cms/schema";
import { ARRIVAL_INSET, clamp01, layoutTop, takeoverEase } from "@/lib/motion";
import { TextReveal } from "@/components/motion/TextReveal";
import { CountUp } from "@/components/motion/CountUp";
import { LABEL } from "@/lib/design";
import { StatsTicker } from "@/components/sections/StatsTicker";

/* ------------------------------------------------------------------------------------------------
 * ProjectMarqueeSection: the second section, "Client Feedback" (client feedback §3).
 *
 * The full-bleed black band after the hero. The header keeps its eyebrow, its heading (now "Client
 * Feedback"; the subtitle and the "Explore by category" link were removed at the client's request)
 * and the counting figure at the far end. Where the 3D photo strip was, the clients' feedback cards
 * now drift left: a time-driven marquee (40px/s, easing to 12px/s while the pointer is over it so a
 * card can be read), scrubbed 1:1 by dragging, wrapping seamlessly because the cards repeat.
 * The stats ribbon stays underneath.
 *
 * Unchanged from before (see docs/research/components/project-marquee-section.spec.md):
 * - Arrival over the hero on desktop: the band rises on the shared takeover easing as an inset card
 *   whose margins close as it lands.
 * - Takeover by the next section: the band pins and its content fades 1 -> 0 and scales 1 -> 0.9.
 * ---------------------------------------------------------------------------------------------- */

const TAKEOVER_SCALE = 0.9;
const DESKTOP_QUERY = "(min-width: 1200px)";
const PHONE_QUERY = "(max-width: 809px)";

/** Marquee speeds, px/s, and how quickly the speed eases between them (per second). */
const SPEED = 40;
const SPEED_HOVERED = 12;
const SPEED_EASE = 5;
const GAP = 20;
const CARD = { desktop: 400, phone: 300 };

function subscribe(query: string) {
  return (onChange: () => void) => {
    const mq = window.matchMedia(query);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  };
}
const subscribeDesktop = subscribe(DESKTOP_QUERY);
const subscribePhone = subscribe(PHONE_QUERY);

/* ----------------------------------- feedback card ------------------------------------------- */

function FeedbackCard({ review, width, decorative }: { review: Review; width: number; decorative: boolean }) {
  const stars = Math.max(0, Math.min(5, Math.round(review.rating || 5)));
  return (
    <figure
      aria-hidden={decorative || undefined}
      className="relative flex shrink-0 select-none flex-col justify-between gap-8 overflow-hidden border p-7 tablet:p-8"
      style={{ width, minHeight: 300, borderColor: "rgba(201,169,98,0.28)", background: "linear-gradient(160deg, rgba(255,255,255,0.06) 0%, rgba(255,255,255,0.015) 55%, rgba(201,169,98,0.06) 100%)" }}
    >
      <div className="flex items-start justify-between gap-4">
        <Quote aria-hidden className="h-8 w-8" strokeWidth={1.25} style={{ color: "var(--color-gold)" }} />
        <span className="flex gap-1" aria-label={`${stars} out of 5`}>
          {Array.from({ length: 5 }, (_, i) => (
            <Star key={i} aria-hidden className="h-3.5 w-3.5" strokeWidth={1.5} style={{ color: "var(--color-gold)", fill: i < stars ? "var(--color-gold)" : "transparent" }} />
          ))}
        </span>
      </div>
      <blockquote className="font-display text-[18px] font-normal leading-[1.45] tracking-[-0.01em] text-white/90 tablet:text-[19px]">
        &ldquo;{review.quote}&rdquo;
      </blockquote>
      <figcaption className="flex flex-col gap-1.5 border-t border-dashed pt-5" style={{ borderColor: "rgba(255,255,255,0.18)" }}>
        <span className="font-inter text-[15px] font-semibold text-white">{review.name}</span>
        <span className={LABEL} style={{ color: "var(--color-gold)" }}>{review.detail}</span>
      </figcaption>
    </figure>
  );
}

/* ----------------------------------- feedback rail ------------------------------------------- */

function FeedbackRail({ reviews }: { reviews: Review[] }) {
  const reduceMotion = useReducedMotion();
  const isPhone = useSyncExternalStore(subscribePhone, () => window.matchMedia(PHONE_QUERY).matches, () => false);
  const width = isPhone ? CARD.phone : CARD.desktop;
  const period = Math.max(1, reviews.length) * (width + GAP);
  const viewportRef = useRef<HTMLDivElement>(null);
  const [copies, setCopies] = useState(3);
  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return;
    const measure = () => setCopies(Math.max(2, Math.ceil(el.clientWidth / period) + 2));
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [period]);

  const x = useMotionValue(0);
  const hovered = useRef(false);
  const speed = useRef(SPEED);
  const wrap = (v: number) => ((v % period) + period) % period - period;
  useAnimationFrame((_, delta) => {
    if (reduceMotion) return;
    const dt = delta / 1000;
    speed.current += ((hovered.current ? SPEED_HOVERED : SPEED) - speed.current) * Math.min(1, dt * SPEED_EASE);
    x.set(wrap(x.get() - speed.current * dt));
  });

  if (!reviews.length) return null;
  return (
    <motion.div
      ref={viewportRef}
      role="region"
      aria-label="Client feedback"
      className="relative w-full cursor-grab touch-pan-y overflow-hidden active:cursor-grabbing"
      style={{ WebkitMaskImage: "linear-gradient(to right, transparent 0, black 6%, black 94%, transparent 100%)", maskImage: "linear-gradient(to right, transparent 0, black 6%, black 94%, transparent 100%)" }}
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ amount: 0.4, once: false }}
      transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
      onPointerEnter={() => (hovered.current = true)}
      onPointerLeave={() => (hovered.current = false)}
      onPan={(_, info) => x.set(wrap(x.get() + info.delta.x))}
    >
      <motion.div className="flex w-max items-stretch" style={{ x, gap: GAP }}>
        {Array.from({ length: copies }).flatMap((_, c) => reviews.map((r, i) => <FeedbackCard key={`${c}-${i}`} review={r} width={width} decorative={c > 0} />))}
      </motion.div>
    </motion.div>
  );
}

/* ----------------------------------- section ------------------------------------------------- */

/**
 * `standalone`: an ordinary section in the flow, with no arrival over the hero and no pin or takeover.
 * Used since 2026-12-22, when the client's new page order (email of 2026-12-21, §10) moved the
 * testimonials from straight after the hero to after the areas.
 */
export function ProjectMarqueeSection({ className, standalone = false }: { className?: string; standalone?: boolean }) {
  const { work } = useSiteContent();

  // ---- Pin + takeover by the next section ------------------------------------------------------
  const sectionRef = useRef<HTMLElement>(null);
  /** `top` for the sticky pin: 0, or negative when the band is taller than the viewport. */
  const pinTop = useMotionValue("0px");
  const takeoverRange = useRef({ start: 0, length: 1 });
  const arrivalRange = useRef({ start: 0, length: 1 });
  const isDesktop = useSyncExternalStore(subscribeDesktop, () => window.matchMedia(DESKTOP_QUERY).matches, () => true);
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const measure = () => {
      const vh = window.innerHeight;
      const h = el.offsetHeight;
      // Layout position, read sticky-safe (a stuck element's offsetTop follows the scroll).
      const top = layoutTop(el);
      takeoverRange.current = { start: top + Math.max(0, h - vh), length: vh };
      arrivalRange.current = { start: top - vh, length: vh };
      pinTop.set(`${Math.min(0, vh - h)}px`);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    observer.observe(document.body);
    window.addEventListener("resize", measure);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [pinTop]);
  const { scrollY } = useScroll();
  const takeover = useTransform(scrollY, (y) => {
    const { start, length } = takeoverRange.current;
    return Math.min(1, Math.max(0, (y - start) / length));
  });
  const contentOpacity = useTransform(takeover, [0, 1], [1, 0]);
  const contentScale = useTransform(takeover, [0, 1], [1, TAKEOVER_SCALE]);

  // ---- Arrival over the hero (desktop only) ----------------------------------------------------
  const arrival = useTransform(scrollY, (y) => {
    if (!isDesktop) return 0;
    const { start, length } = arrivalRange.current;
    return clamp01((y - start) / length);
  });
  const riseY = useTransform(arrival, (p) => -(takeoverEase(p) - p) * arrivalRange.current.length);
  const sideClip = useTransform(arrival, (p) => {
    const inset = isDesktop ? ARRIVAL_INSET * (1 - takeoverEase(p)) : 0;
    return `inset(0px ${inset}px 0px ${inset}px)`;
  });

  return (
    <motion.section
      ref={sectionRef}
      id="work"
      aria-label={work.heading}
      className={`${standalone ? "relative" : "sticky"} flex w-full items-center justify-center overflow-hidden bg-black py-20 tablet:py-24 desktop:min-h-dvh ${className ?? ""}`}
      style={standalone ? undefined : { top: pinTop, y: riseY, clipPath: sideClip }}
    >
      <motion.div className="flex w-full flex-col items-center justify-center" style={standalone ? undefined : { opacity: contentOpacity, scale: contentScale }}>
        {/* Header: eyebrow and heading on the left, the counting figure at the far end from 1200px. */}
        <div className="mb-12 flex w-full max-w-[1600px] flex-col items-start gap-4 px-5 text-left tablet:px-10 desktop:mb-20 desktop:gap-2">
          <p className={LABEL} style={{ color: "var(--color-gold)" }}>
            {work.eyebrow}
          </p>
          <div className="flex w-full flex-col items-start gap-10 desktop:flex-row desktop:items-baseline desktop:justify-between desktop:gap-16">
            <div className="flex w-full flex-col items-start gap-4 text-left desktop:w-auto desktop:gap-2">
              <TextReveal as="h2" text={work.heading} className="font-display text-[40px] font-normal leading-[1.2] tracking-[-0.04em] text-white tablet:whitespace-nowrap tablet:text-[56px] desktop:text-[80px]" />
              {work.subtitle ? <TextReveal as="p" text={work.subtitle} className="font-inter text-[16px] font-normal leading-[1.6] text-white/60 tablet:text-[18px]" /> : null}
              {work.link.label ? (
                <a href={work.link.href} className="hit-slop mt-1 flex w-fit items-center gap-2 py-1 font-inter text-[11px] font-medium uppercase leading-[14px] tracking-[0.44px] outline-none transition-colors hover:text-[var(--color-gold-light)]" style={{ color: "var(--color-gold)" }}>
                  {work.link.label}
                </a>
              ) : null}
            </div>

            {/* The figure: runs up from zero the first time it is reached. Switched off, and edited, in the admin. */}
            {work.figure?.enabled ? (
              <div className="flex shrink-0 flex-col items-start gap-2 desktop:items-end desktop:text-right">
                <p className="font-display text-[48px] font-normal leading-[0.95] tracking-[-0.04em] text-white tablet:text-[64px] desktop:text-[80px]">
                  <CountUp to={work.figure.value} />
                  <span aria-hidden="true" style={{ color: "var(--color-gold)" }}>{work.figure.suffix}</span>
                </p>
                <p aria-hidden="true" className="max-w-[260px] font-inter text-[11px] font-medium uppercase leading-[14px] tracking-[0.44px]" style={{ color: "var(--color-gold)" }}>
                  {work.figure.label}
                </p>
                <span className="sr-only">{`${work.figure.value.toLocaleString("en-US")}${work.figure.suffix} ${work.figure.label}`}</span>
              </div>
            ) : null}
          </div>
        </div>

        {/* The feedback cards, edge to edge */}
        <FeedbackRail reviews={work.reviews ?? []} />

        {/* Stats ribbon, in white on the black band */}
        <div className="w-full max-w-[1600px] px-5 tablet:px-10">
          <StatsTicker tone="dark" items={work.stats} className="mt-16 desktop:mt-20" />
        </div>
      </motion.div>
    </motion.section>
  );
}

export default ProjectMarqueeSection;
