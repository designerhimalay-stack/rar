"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { motion, useMotionValue, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { Award, BadgeCheck, Diamond, Handshake, Shield, type LucideIcon } from "lucide-react";
import { useSiteContent } from "@/lib/cms/context";
import type { TrustItem } from "@/lib/cms/schema";
import { clamp01, takeoverEase } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { ArrowDownIcon, ArrowUpRightIcon } from "@/components/icons";
import { FadeUp } from "@/components/motion/FadeUp";
import { TextReveal } from "@/components/motion/TextReveal";

/* ------------------------------------------------------------------------------------------------
 * HeroSection
 *
 * Updated per client feedback (RAR_Website_Feedback_Reworded.docx):
 * - Animated golden-hour Dubai skyline drone background (/videos/hero-dubai-skyline.mp4, 02:20-02:28)
 * - Rich black shade/gradient on the left side so all white typography stays crystal-clear
 * - "R A R PROPERTIES" set in the geometric logo typeface (--font-logo)
 * - Buy/Rent search bar removed completely
 * - "Explore Properties" and "Book a Visit" rendered as minimalist text-only links (no button boxes)
 * - Direct, single-stage scroll takeover into "Spaces for Every Purpose" (no intermediate 3-card stop)
 * ---------------------------------------------------------------------------------------------- */

const DESKTOP_QUERY = "(min-width: 1200px)";
const TAKEOVER_SCALE = 0.94;
const TAKEOVER_DRIFT = -36;
const INTRO_DELAY = 0.35;

const HERO_VIDEO_SRC = "/videos/hero-dubai-skyline.mp4";
const HERO_POSTER_SRC = "/images/hero-dubai-skyline.jpg";
const DEFAULT_HERO_IMAGES = new Set([
  "/images/hero-dubai-skyline.jpg",
  "/images/hero-penthouse-terrace.jpg",
  "/images/hero-dubai-balcony.jpg",
]);

const MAIN_IMAGE_ALT = "Golden-hour aerial view of the Dubai skyline and Burj Khalifa along Sheikh Zayed Road";
const CAPS = "font-inter font-medium uppercase";

function useIsDesktop(): boolean | null {
  const [isDesktop, setIsDesktop] = useState<boolean | null>(null);

  useEffect(() => {
    const mq = window.matchMedia(DESKTOP_QUERY);
    const update = () => setIsDesktop(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  return isDesktop;
}

/* ------------------------------------------------------------------------------------------------
 * Animated Dubai skyline background: plays the 02:20-02:28 aerial drone loop unless the admin
 * overrides mainImage with a custom upload or the visitor prefers reduced motion.
 * ---------------------------------------------------------------------------------------------- */

function HeroBackground({ src }: { src: string }) {
  const reduced = useReducedMotion();
  const videoRef = useRef<HTMLVideoElement>(null);
  const useDefaultVideo = !src || DEFAULT_HERO_IMAGES.has(src);
  const posterSrc = useDefaultVideo ? HERO_POSTER_SRC : src;

  useEffect(() => {
    const v = videoRef.current;
    if (!v || reduced) return;
    v.muted = true;
    v.play().catch(() => {});
  }, [reduced]);

  return (
    <div className="absolute inset-0 bg-black">
      <Image
        src={posterSrc}
        alt={MAIN_IMAGE_ALT}
        fill
        priority
        quality={90}
        sizes="100vw"
        className={cn("object-cover object-right", !useDefaultVideo && !reduced && "hero-drift")}
      />
      {useDefaultVideo && !reduced && (
        <video
          ref={videoRef}
          src={HERO_VIDEO_SRC}
          poster={HERO_POSTER_SRC}
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          disablePictureInPicture
          disableRemotePlayback
          aria-hidden="true"
          tabIndex={-1}
          className="pointer-events-none absolute inset-0 h-full w-full transform-gpu object-cover object-right"
        />
      )}
    </div>
  );
}

/* ------------------------------------------------------------------------------------------------
 * Strong dark black shade/gradient on the left side so the text & enlarged RAR logo remain crisp
 * against the bright golden sky, tapering off toward the right so the Burj Khalifa shines through.
 * ---------------------------------------------------------------------------------------------- */

function HeroScrim() {
  return (
    <>
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 z-[3]"
        style={{
          background:
            "linear-gradient(90deg, rgba(0,0,0,0.92) 0%, rgba(0,0,0,0.82) 26%, rgba(0,0,0,0.52) 48%, rgba(0,0,0,0.16) 70%, rgba(0,0,0,0.04) 100%)",
        }}
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 z-[3]"
        style={{
          background:
            "linear-gradient(180deg, rgba(0,0,0,0.55) 0%, rgba(0,0,0,0.08) 24%, rgba(0,0,0,0.08) 66%, rgba(0,0,0,0.72) 100%)",
        }}
      />
    </>
  );
}

/* ------------------------------------------------------------------------------------------------
 * Minimalist text-only links ("Keep the text only and remove the button styling").
 * ---------------------------------------------------------------------------------------------- */

function HeroTextLinks() {
  const { hero } = useSiteContent();
  const linkBase = cn(
    CAPS,
    "hit-slop group relative inline-flex items-center gap-2.5 py-1.5 text-[13px] tracking-[0.14em] outline-none transition-colors duration-300 tablet:text-[14px]",
  );

  return (
    <div className="flex flex-wrap items-center gap-8 tablet:gap-11">
      {hero.link.label && (
        <a
          href={hero.link.href}
          className={cn(linkBase, "text-[var(--color-gold-light)] hover:text-white focus-visible:text-white")}
        >
          <span className="relative pb-1">
            {hero.link.label}
            <span
              aria-hidden
              className="absolute inset-x-0 bottom-0 block h-px origin-left scale-x-0 bg-white transition-transform duration-300 group-hover:scale-x-100 group-focus-visible:scale-x-100"
            />
          </span>
          <ArrowDownIcon aria-hidden className="h-4 w-4 shrink-0 transition-transform duration-300 group-hover:translate-y-0.5" />
        </a>
      )}
      {hero.cta?.label && (
        <a
          href={hero.cta.href}
          className={cn(linkBase, "text-white/90 hover:text-[var(--color-gold-light)] focus-visible:text-[var(--color-gold-light)]")}
        >
          <span className="relative pb-1">
            {hero.cta.label}
            <span
              aria-hidden
              className="absolute inset-x-0 bottom-0 block h-px origin-left scale-x-0 bg-[var(--color-gold-light)] transition-transform duration-300 group-hover:scale-x-100 group-focus-visible:scale-x-100"
            />
          </span>
          <ArrowUpRightIcon aria-hidden className="h-4 w-4 shrink-0 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
        </a>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------------------------------------
 * Trust bar along the bottom edge.
 * ---------------------------------------------------------------------------------------------- */

const TRUST_ICONS: Record<TrustItem["icon"], LucideIcon> = {
  shield: Shield,
  diamond: Diamond,
  handshake: Handshake,
  badge: BadgeCheck,
  award: Award,
};

function TrustBar({ items, desktop }: { items: TrustItem[]; desktop: boolean }) {
  if (!items?.length) return null;
  return (
    <ul
      aria-label="Why R A R Properties"
      className={
        desktop
          ? "flex w-full flex-wrap items-center justify-center gap-x-6 gap-y-2 rounded-[10px] border border-white/15 bg-black/45 px-6 py-4 backdrop-blur-md"
          : "grid w-full grid-cols-2 gap-x-4 gap-y-3 rounded-[10px] border border-white/15 bg-black/50 p-4 backdrop-blur-md tablet:flex tablet:flex-wrap tablet:justify-center tablet:gap-x-6"
      }
    >
      {items.map((t, i) => {
        const Icon = TRUST_ICONS[t.icon] ?? Shield;
        return (
          <li key={t.label} className="flex items-center gap-2.5">
            {desktop && i > 0 && <span aria-hidden className="mr-3.5 block h-1 w-1 rounded-full bg-white/35" />}
            <Icon aria-hidden className="h-[18px] w-[18px] shrink-0" strokeWidth={1.5} style={{ color: "var(--color-gold-light)" }} />
            <span className={cn(CAPS, "text-[11px] leading-[14px] tracking-[0.06em] text-white/90 tablet:text-[12px]")}>{t.label}</span>
          </li>
        );
      })}
    </ul>
  );
}

/* ------------------------------------------------------------------------------------------------
 * Hero copy: eyebrow, logo-font "R A R PROPERTIES" heading, subtitle, intro, minimalist links.
 * ---------------------------------------------------------------------------------------------- */

/** Keeps spaced brand initials ("R A R") glued with balanced non-breaking spaces so they animate and kern as one cohesive unit. */
function formatLogoHeadline(line: string): string {
  return line.replace(/\b([A-Za-z])\s+(?=[A-Za-z]\b)/g, "$1\u00A0");
}

function HeroCopy({ desktop }: { desktop: boolean }) {
  const { hero } = useSiteContent();
  return (
    <div className={cn("flex w-full flex-col items-start", desktop ? "max-w-[920px]" : "")}>
      {hero.eyebrow && (
        <FadeUp onMount delay={INTRO_DELAY} className="mb-4 flex flex-col gap-3 tablet:mb-5">
          <p className={cn(CAPS, "text-[12px] tracking-[0.16em] text-[var(--color-gold-light)] tablet:text-[14px]")}>{hero.eyebrow}</p>
          <span aria-hidden className="block h-px w-14" style={{ background: "var(--color-gold)" }} />
        </FadeUp>
      )}
      <h1
        className="font-logo font-normal uppercase leading-[1.06] tracking-normal text-white"
        style={{ fontFamily: "var(--font-logo), var(--font-logo-fallback), var(--font-display), sans-serif" }}
      >
        {hero.headline.filter(Boolean).map((line, i) => (
          <TextReveal
            key={`${line}-${i}`}
            as="span"
            preset="hero-heading"
            startOnMount
            delay={INTRO_DELAY + i * 0.15}
            text={formatLogoHeadline(line)}
            className={desktop ? "block text-[length:clamp(48px,4.9vw,80px)]" : "block text-[length:clamp(25px,8.4vw,52px)]"}
          />
        ))}
      </h1>
      {hero.subtitle && (
        <FadeUp onMount delay={INTRO_DELAY + 0.15}>
          <p className={cn("mt-3 font-display font-normal leading-[1.25] tracking-[-0.01em] text-white/95", desktop ? "text-[length:clamp(21px,1.85vw,29px)]" : "text-[18px] tablet:text-[23px]")}>
            {hero.subtitle}
          </p>
        </FadeUp>
      )}
      <TextReveal
        as="p"
        preset="hero-paragraph"
        startOnMount
        delay={INTRO_DELAY + 0.12}
        text={hero.paragraph}
        className={cn("w-full font-inter font-normal leading-[1.65] text-white/80", desktop ? "mt-5 max-w-[540px] text-[17px]" : "mt-4 max-w-[560px] text-[15px]")}
      />
      <FadeUp onMount delay={INTRO_DELAY + 0.28} className={cn(desktop ? "mt-8" : "mt-6")}>
        <HeroTextLinks />
      </FadeUp>
    </div>
  );
}

function HeroOverlayDesktop() {
  const { hero } = useSiteContent();
  return (
    <div className="absolute inset-0 z-[4] mx-auto flex h-full w-full max-w-[1600px] flex-col px-10 pb-6 pt-10">
      {/* Clears the enlarged navbar logo at the top */}
      <div aria-hidden className="h-24 shrink-0" />
      <div className="flex min-h-0 flex-1 flex-col justify-center py-6">
        <HeroCopy desktop />
      </div>
      <FadeUp onMount delay={INTRO_DELAY + 0.38} className="w-full shrink-0">
        <TrustBar items={hero.trust} desktop />
      </FadeUp>
    </div>
  );
}

/* ------------------------------------------------------------------------------------------------
 * Desktop (>= 1200px): pinned 100dvh hero inside a 200dvh header so the 2nd section (#categories,
 * with desktop:-mt-[100dvh]) rises directly over it in a single smooth pass — no intermediate stop.
 * ---------------------------------------------------------------------------------------------- */

function HeroDesktop({ className }: { className?: string }) {
  const { hero: HERO } = useSiteContent();
  const { scrollY } = useScroll();
  const boxRef = useRef<HTMLDivElement>(null);
  const boxHeight = useMotionValue(0);

  useEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    const measure = () => boxHeight.set(el.clientHeight);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [boxHeight]);

  const takeover = useTransform([scrollY, boxHeight], ([y, h]: number[]) =>
    h > 0 ? takeoverEase(clamp01(y / h)) : 0,
  );
  const heroOpacity = useTransform(takeover, [0, 1], [1, 0]);
  const heroScale = useTransform(takeover, [0, 1], [1, TAKEOVER_SCALE]);
  const heroDrift = useTransform(takeover, [0, 1], [0, TAKEOVER_DRIFT]);

  return (
    <div ref={boxRef} className={cn("sticky top-0 h-dvh w-full bg-black", className)}>
      <motion.div className="relative h-full w-full overflow-clip" style={{ opacity: heroOpacity, scale: heroScale, y: heroDrift }}>
        <HeroBackground src={HERO.mainImage} />
        <HeroScrim />
        <HeroOverlayDesktop />
      </motion.div>
    </div>
  );
}

/* ------------------------------------------------------------------------------------------------
 * Tablet & phone (< 1200px)
 * ---------------------------------------------------------------------------------------------- */

function HeroMobile({ className }: { className?: string }) {
  const { hero: HERO } = useSiteContent();
  return (
    <div className={cn("relative min-h-dvh w-full overflow-clip bg-black", className)}>
      <HeroBackground src={HERO.mainImage} />
      <HeroScrim />
      <div className="relative z-[4] flex min-h-dvh w-full flex-col justify-end gap-7 px-5 pb-8 pt-[128px] tablet:px-10 tablet:pb-12 tablet:pt-[144px]">
        <HeroCopy desktop={false} />
        <FadeUp onMount delay={INTRO_DELAY + 0.38}>
          <TrustBar items={HERO.trust} desktop={false} />
        </FadeUp>
      </div>
    </div>
  );
}

export function HeroSection() {
  const isDesktop = useIsDesktop();
  const showDesktop = isDesktop !== false;
  const showMobile = isDesktop !== true;

  return (
    <header id="hero" className="relative w-full overflow-clip bg-black desktop:h-[200dvh]">
      {showDesktop ? <HeroDesktop className="hidden desktop:block" /> : null}
      {showMobile ? <HeroMobile className="desktop:hidden" /> : null}
    </header>
  );
}

export default HeroSection;
