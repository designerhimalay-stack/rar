"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { motion, useMotionValue, useScroll, useTransform } from "framer-motion";
import { Award, BadgeCheck, ChevronDown, Diamond, Handshake, Search, Shield, type LucideIcon } from "lucide-react";
import { useSiteContent } from "@/lib/cms/context";
import type { TrustItem } from "@/lib/cms/schema";
import { EMPTY_FILTERS, toQuery } from "@/lib/property-filters";
import { clamp01, takeoverEase } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { ArrowDownIcon, ArrowUpRightIcon } from "@/components/icons";
import { FadeUp } from "@/components/motion/FadeUp";
import { TextReveal } from "@/components/motion/TextReveal";
import { registerSnapZone } from "@/components/LenisProvider";

/* ------------------------------------------------------------------------------------------------
 * Shared constants
 * ---------------------------------------------------------------------------------------------- */

const DESKTOP_QUERY = "(min-width: 1200px)";

/** Scroll distance (px) over which the desktop hero animation plays out. */
const SCROLL_RANGE: [number, number] = [0, 425];

/**
 * Post-scroll card. At rest the main image fills the viewport edge to edge; as the page scrolls it is
 * clipped to this centred box (the original 1416 x 810, 12px-radius hero card) while scaling down to
 * END_SCALE, so the end state is the same 637 x 364 card as before, flanked by the two side images.
 */
const CARD = { width: 1416, height: 810, radius: 12 };
const END_SCALE = 0.45;

/**
 * Takeover, after the project reference's hero (measured 2026-09-18) and then choreographed
 * further at the user's request. Once the shrink has finished the box stays pinned while the next
 * section rises over it. Across that one viewport height of scroll, on the shared takeover easing
 * (see lib/motion.ts) so it moves in lockstep with the next section's rise: the hero sinks into black
 * (a black layer under the content comes up 0 -> 1), its content fades 1 -> 0, scales 1 -> 0.9
 * (centre origin) and drifts up by TAKEOVER_DRIFT for depth.
 * Three things hold the box pinned for that extra viewport height and must stay in step: RUNWAY here,
 * the header's desktop height (200dvh + 450px) below, and the next section's -100dvh top margin in
 * page.tsx.
 */
const RUNWAY = 450;
const TAKEOVER_SCALE = 0.9;
const TAKEOVER_DRIFT = -40;

/** Intro delay shared by every hero element. */
const INTRO_DELAY = 0.4;

const MAIN_IMAGE_ALT = "Penthouse terrace with an infinity pool over Dubai Marina and the Burj Khalifa at dusk";
const LEFT_IMAGE_ALT = "Bedroom with a terracotta throw and floor-to-ceiling windows onto a terrace pool and the sea";
const RIGHT_IMAGE_ALT = "Living room with a curved sofa, travertine media wall and a view of Ain Dubai";

/** Small uppercase type: the eyebrow, the buttons, the trust bar, the search labels. */
const CAPS = "font-inter font-medium uppercase";
const GOLD_FILL = "linear-gradient(180deg, #ecd9a2 0%, var(--color-gold) 100%)";

/* ------------------------------------------------------------------------------------------------
 * matchMedia hook (local — no shared hook exists in the project yet)
 * Returns null until mounted so the server render and the first client render agree.
 * ---------------------------------------------------------------------------------------------- */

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
 * The background: the photograph, drifting slowly (globals.css `hero-drift`), with a warm glow
 * moving over the horizon (email of 2026-12-21, §1: "smoothly animated, with subtle movement").
 * ---------------------------------------------------------------------------------------------- */

function HeroBackground({ src }: { src: string }) {
  return (
    <>
      <div className="hero-drift absolute inset-0">
        <Image src={src} alt={MAIN_IMAGE_ALT} fill preload quality={90} sizes="100vw" className="object-cover" />
      </div>
      <div
        aria-hidden
        className="hero-glow pointer-events-none absolute inset-x-[-10%] top-[22%] h-[36%] mix-blend-soft-light"
        style={{ background: "radial-gradient(50% 60% at 50% 50%, rgba(255,196,120,0.55) 0%, rgba(255,196,120,0) 70%)" }}
      />
    </>
  );
}

/* ------------------------------------------------------------------------------------------------
 * The copy now sits on the left (the client's mockup), so the scrim is heaviest there and along the
 * bottom, where the trust bar is, and leaves the skyline clear.
 * ---------------------------------------------------------------------------------------------- */
function HeroScrim() {
  return (
    <>
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 z-[3]"
        style={{ background: "linear-gradient(to right, rgba(0,0,0,0.72) 0%, rgba(0,0,0,0.5) 30%, rgba(0,0,0,0.12) 58%, rgba(0,0,0,0) 72%)" }}
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 z-[3]"
        style={{ background: "linear-gradient(to bottom, rgba(0,0,0,0.35) 0%, rgba(0,0,0,0) 22%, rgba(0,0,0,0) 62%, rgba(0,0,0,0.6) 100%)" }}
      />
    </>
  );
}

/* ------------------------------------------------------------------------------------------------
 * The two buttons from the mockup: Explore properties (gold) and Book a visit (glass).
 * ---------------------------------------------------------------------------------------------- */

function HeroButtons({ stacked }: { stacked?: boolean }) {
  const { hero } = useSiteContent();
  const base = cn(CAPS, "group inline-flex h-12 items-center justify-center gap-2.5 rounded-[6px] px-6 text-[13px] tracking-[0.04em] outline-none transition-[filter,background-color,border-color,box-shadow] duration-300");
  return (
    <div className={cn("flex gap-3", stacked && "w-full [&>a]:flex-1")}>
      {hero.link.label && (
        <a href={hero.link.href} className={cn(base, "text-black hover:brightness-110 hover:shadow-[0_0_24px_rgba(230,207,143,0.4)]")} style={{ background: GOLD_FILL }}>
          {hero.link.label}
          <ArrowDownIcon aria-hidden className="h-4 w-4 shrink-0 transition-transform duration-300 group-hover:translate-y-0.5" />
        </a>
      )}
      {hero.cta?.label && (
        <a href={hero.cta.href} className={cn(base, "border border-white/30 bg-white/[0.06] text-white backdrop-blur-md hover:border-[color:var(--color-gold-light)] hover:bg-white/[0.12]")}>
          {hero.cta.label}
          <ArrowUpRightIcon aria-hidden className="h-4 w-4 shrink-0 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
        </a>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------------------------------------
 * The property search (email of 2026-12-21, §10: "Hero Section with Search Bar"): buy or rent, the
 * kind of property and the area, opening the listings page with those filters set. A plain GET form
 * underneath, so it works before the page's script has loaded.
 * ---------------------------------------------------------------------------------------------- */

function SearchSelect({ label, name, value, onChange, options }: { label: string; name: string; value: string; onChange: (v: string) => void; options: { value: string; label: string }[] }) {
  return (
    <label className="relative flex min-w-0 flex-1 flex-col justify-center gap-1 px-4 py-2">
      <span className={cn(CAPS, "text-[10px] tracking-[0.14em] text-[color:var(--color-gold-light)]")}>{label}</span>
      <select
        name={name}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full cursor-pointer appearance-none truncate bg-transparent pr-6 font-inter text-[14px] font-medium text-white outline-none [&>option]:bg-[#111] [&>option]:text-white"
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>{o.label}</option>
        ))}
      </select>
      <ChevronDown aria-hidden className="pointer-events-none absolute bottom-3 right-4 h-4 w-4 text-white/60" strokeWidth={1.75} />
    </label>
  );
}

function HeroSearch({ compact }: { compact?: boolean }) {
  const { hero, categories, areas } = useSiteContent();
  const router = useRouter();
  const [listing, setListing] = useState<"sale" | "rent">("sale");
  const [type, setType] = useState("");
  const [area, setArea] = useState("");
  if (!hero.search?.enabled) return null;

  // the kinds of property the tiles name, then the areas from the area guides
  const types = [...new Map((categories.tiles ?? []).map((t) => [t.type, t.label.split(" (")[0]])).entries()].map(([value, label]) => ({ value, label }));
  const places = areas.items.map((a) => ({ value: a.match || a.name, label: a.name }));
  const submit = (e: FormEvent) => {
    e.preventDefault();
    router.push(`/properties${toQuery({ ...EMPTY_FILTERS, listing, type, area })}`);
  };
  const divider = compact ? "border-t border-white/10" : "border-l border-white/10";

  return (
    <form
      role="search"
      aria-label="Search properties"
      action="/properties"
      method="get"
      onSubmit={submit}
      className={cn("flex w-full rounded-[10px] border border-white/20 bg-black/40 p-1.5 backdrop-blur-md", compact ? "flex-col" : "max-w-[720px] items-stretch")}
    >
      <div role="radiogroup" aria-label="Buy or rent" className={cn("flex shrink-0 gap-1 rounded-[7px] bg-white/[0.06] p-1", compact && "mb-1")}>
        {(["sale", "rent"] as const).map((v) => (
          <button
            key={v}
            type="button"
            role="radio"
            aria-checked={listing === v}
            onClick={() => setListing(v)}
            className={cn(CAPS, "flex-1 cursor-pointer rounded-[5px] px-4 py-2 text-[12px] tracking-[0.1em] outline-none transition-colors duration-300", listing === v ? "bg-[color:var(--color-gold)] text-black" : "text-white/75 hover:text-white")}
          >
            {v === "sale" ? "Buy" : "Rent"}
          </button>
        ))}
        <input type="hidden" name="listing" value={listing} />
      </div>
      <div className={cn("flex min-w-0 flex-1", compact ? "flex-col" : "")}>
        <div className={cn("flex min-w-0 flex-1", !compact && divider)}>
          <SearchSelect label="Property type" name="type" value={type} onChange={setType} options={[{ value: "", label: "Any type" }, ...types]} />
        </div>
        <div className={cn("flex min-w-0 flex-1", divider)}>
          <SearchSelect label="Area" name="area" value={area} onChange={setArea} options={[{ value: "", label: "Any area" }, ...places]} />
        </div>
      </div>
      <button
        type="submit"
        className={cn(CAPS, "flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-[7px] px-6 text-[13px] tracking-[0.06em] text-black outline-none transition-[filter] duration-300 hover:brightness-110", compact ? "mt-1 h-12" : "")}
        style={{ background: GOLD_FILL }}
      >
        <Search aria-hidden className="h-4 w-4" strokeWidth={2} />
        {hero.search.button || "Search"}
      </button>
    </form>
  );
}

/* ------------------------------------------------------------------------------------------------
 * Trust bar (feedback 1.3, placed as in the client's mockup): a glass strip along the bottom with
 * the five promises, gold icons, dots between them. On a phone they wrap into two columns.
 * ---------------------------------------------------------------------------------------------- */

const TRUST_ICONS: Record<TrustItem["icon"], LucideIcon> = { shield: Shield, diamond: Diamond, handshake: Handshake, badge: BadgeCheck, award: Award };

function TrustBar({ items, desktop }: { items: TrustItem[]; desktop: boolean }) {
  if (!items?.length) return null;
  return (
    <ul
      aria-label="Why R A R Properties"
      className={
        desktop
          ? "flex w-full flex-wrap items-center justify-center gap-x-6 gap-y-2 rounded-[10px] border border-white/15 bg-black/30 px-6 py-4 backdrop-blur-md"
          : "grid w-full grid-cols-2 gap-x-4 gap-y-3 rounded-[10px] border border-white/15 bg-black/35 p-4 backdrop-blur-md tablet:flex tablet:flex-wrap tablet:justify-center tablet:gap-x-6"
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
 * Copy, laid out after the client's mockup: eyebrow with a short gold rule, the name, the strapline,
 * the introduction, the search, the two buttons. The trust bar runs along the bottom.
 * ---------------------------------------------------------------------------------------------- */

function HeroCopy({ desktop }: { desktop: boolean }) {
  const { hero } = useSiteContent();
  return (
    <div className={cn("flex w-full flex-col items-start", desktop ? "max-w-[760px]" : "")}>
      {hero.eyebrow && (
        <FadeUp onMount delay={INTRO_DELAY} className="mb-4 flex flex-col gap-3 tablet:mb-5">
          <p className={cn(CAPS, "text-[13px] tracking-[0.08em] text-white/90 tablet:text-[15px]")}>{hero.eyebrow}</p>
          <span aria-hidden className="block h-px w-14" style={{ background: "var(--color-gold)" }} />
        </FadeUp>
      )}
      <h1 className="font-display font-semibold uppercase leading-[0.95] tracking-[-0.02em] text-white">
        {hero.headline.filter(Boolean).map((line, i) => (
          <TextReveal
            key={`${line}-${i}`}
            as="span"
            preset="hero-heading"
            startOnMount
            delay={INTRO_DELAY + i * 0.15}
            text={line}
            className={desktop ? "block text-[length:clamp(52px,5.6vw,92px)]" : "block text-[length:clamp(34px,10vw,64px)]"}
          />
        ))}
      </h1>
      {hero.subtitle && (
        <FadeUp onMount delay={INTRO_DELAY + 0.15}>
          <p className={cn("mt-3 font-display font-normal leading-[1.2] tracking-[-0.01em] text-white", desktop ? "text-[length:clamp(22px,1.9vw,30px)]" : "text-[19px] tablet:text-[24px]")}>{hero.subtitle}</p>
        </FadeUp>
      )}
      <TextReveal
        as="p"
        preset="hero-paragraph"
        startOnMount
        delay={INTRO_DELAY + 0.1}
        text={hero.paragraph}
        className={cn("w-full font-inter font-normal leading-[1.6] text-white/85", desktop ? "mt-5 max-w-[540px] text-[17px]" : "mt-4 max-w-[560px] text-[15px]")}
      />
      <FadeUp onMount delay={INTRO_DELAY + 0.25} className={cn("w-full", desktop ? "mt-8" : "mt-6")}>
        <HeroSearch compact={!desktop} />
      </FadeUp>
      <FadeUp onMount delay={INTRO_DELAY + 0.35} className={cn(desktop ? "mt-5" : "mt-4 w-full")}>
        <HeroButtons stacked={!desktop} />
      </FadeUp>
    </div>
  );
}

function HeroOverlayDesktop() {
  const { hero } = useSiteContent();
  return (
    <div className="absolute inset-0 z-[4] mx-auto flex h-full w-full max-w-[1600px] flex-col px-10 pb-6 pt-10">
      {/* keeps the nav row clear */}
      <div aria-hidden className="h-12 shrink-0" />
      <div className="flex min-h-0 flex-1 flex-col justify-center py-6">
        <HeroCopy desktop />
      </div>
      <FadeUp onMount delay={INTRO_DELAY + 0.45} className="w-full shrink-0">
        <TrustBar items={hero.trust} desktop />
      </FadeUp>
    </div>
  );
}

/* ------------------------------------------------------------------------------------------------
 * Desktop (>= 1200px): full-screen at rest, sticky and scroll-driven
 * ---------------------------------------------------------------------------------------------- */

function HeroDesktop({ className }: { className?: string }) {
  const { hero: HERO } = useSiteContent();
  // Lenis drives native window scroll, so the default (window) useScroll stays in sync.
  const { scrollY } = useScroll();
  const boxRef = useRef<HTMLDivElement>(null);

  // Half the gap between the viewport-sized box and the post-scroll card, measured so the clip is exact
  // at any viewport size (0 when the viewport is smaller than the card).
  const insetX = useMotionValue(0);
  const insetY = useMotionValue(0);
  // Viewport height, measured from the box itself (it is h-dvh), for the takeover's scroll range.
  const boxHeight = useMotionValue(0);
  useEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    const measure = () => {
      insetX.set(Math.max(0, (el.clientWidth - CARD.width) / 2));
      insetY.set(Math.max(0, (el.clientHeight - CARD.height) / 2));
      boxHeight.set(el.clientHeight);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [insetX, insetY, boxHeight]);
  // The shrink is a transition the page should never rest halfway through (client, 2026-12-21); the
  // takeover after it is the first panel's rise, which that panel registers itself.
  useEffect(() => registerSnapZone(() => ({ start: 0, end: RUNWAY })), []);

  const progress = useTransform(scrollY, SCROLL_RANGE, [0, 1]);
  const mainScale = useTransform(progress, [0, 1], [1, END_SCALE]);
  // Edge to edge at rest -> the centred 1416 x 810 card with 12px corners at the end of the range.
  const mainClip = useTransform(
    [progress, insetX, insetY],
    ([p, x, y]: number[]) => `inset(${y * p}px ${x * p}px round ${CARD.radius * p}px)`,
  );
  const leftX = useTransform(progress, [0, 1], [-400, 0]);
  const rightX = useTransform(progress, [0, 1], [400, 0]);
  const textOpacity = useTransform(progress, [0, 0.7], [1, 0]);
  const textY = useTransform(progress, [0, 1], [0, 500]);
  // the scrims belong to the copy, and leave with it so the shrinking card shows the photo clean
  const scrimOpacity = useTransform(progress, [0, 1], [1, 0]);

  // Takeover: stays 0 while the shrink plays, then runs 0 -> 1 across the next viewport height of
  // scroll, i.e. exactly as much as the next section has covered the pinned box -- on the shared
  // easing, the same curve the next section rises on.
  const takeover = useTransform([scrollY, boxHeight], ([y, h]: number[]) =>
    h > 0 ? takeoverEase(clamp01((y - RUNWAY) / h)) : 0,
  );
  const heroOpacity = useTransform(takeover, [0, 1], [1, 0]);
  const heroScale = useTransform(takeover, [0, 1], [1, TAKEOVER_SCALE]);
  const heroDrift = useTransform(takeover, [0, 1], [0, TAKEOVER_DRIFT]);

  return (
    // hero_img-box: viewport-height box that sticks to the top for the shrink AND the takeover (pure
    // CSS). During the takeover the box sinks into black while its content fades, shrinks and drifts.
    <div ref={boxRef} className={`sticky top-0 h-dvh w-full ${className ?? ""}`}>
      {/* Darkness the hero sinks into as the next section rises over it */}
      <motion.div aria-hidden className="absolute inset-0 bg-black" style={{ opacity: takeover }} />
      {/* Content layer: everything the visitor sees fades, scales to 0.9 and drifts up during the takeover */}
      <motion.div className="relative h-full w-full" style={{ opacity: heroOpacity, scale: heroScale, y: heroDrift }}>
        {/* img-left: 500x700 box rendered at 250x350 via scale(0.5); slides in from -400px */}
        <motion.div
          className="absolute left-[-48px] top-1/2 z-[3] h-[700px] w-[500px] overflow-hidden rounded-[12px]"
          style={{ x: leftX, y: "-50%", scale: 0.5 }}
        >
          <Image src={HERO.leftImage} alt={LEFT_IMAGE_ALT} fill sizes="640px" className="object-cover" />
        </motion.div>

        {/* img-main: the drifting full-bleed photograph; clips and scales down on scroll */}
        <motion.div className="relative h-full w-full overflow-clip bg-black" style={{ scale: mainScale, clipPath: mainClip }}>
          <HeroBackground src={HERO.mainImage} />
        </motion.div>

        {/* img-right: mirror of img-left; slides in from +400px */}
        <motion.div
          className="absolute right-[-48px] top-1/2 z-[3] h-[700px] w-[500px] overflow-clip rounded-[12px]"
          style={{ x: rightX, y: "-50%", scale: 0.5 }}
        >
          <Image src={HERO.rightImage} alt={RIGHT_IMAGE_ALT} fill sizes="320px" className="object-cover" />
        </motion.div>

        <motion.div className="pointer-events-none absolute inset-0 z-[3]" style={{ opacity: scrimOpacity }}>
          <HeroScrim />
        </motion.div>

        {/* Copy overlay: fades out and drifts down while scrolling */}
        <motion.div className="absolute inset-0 z-[4]" style={{ opacity: textOpacity, y: textY }}>
          <HeroOverlayDesktop />
        </motion.div>
      </motion.div>
    </div>
  );
}

/* ------------------------------------------------------------------------------------------------
 * Tablet & phone (< 1200px): the drifting photograph, the copy stacked over its lower part, no side
 * images and no scroll animation. At least a screen tall; it grows if the copy needs more.
 * ---------------------------------------------------------------------------------------------- */

function HeroMobile({ className }: { className?: string }) {
  const { hero: HERO } = useSiteContent();
  return (
    <div className={`relative min-h-dvh w-full overflow-clip bg-black ${className ?? ""}`}>
      <div className="absolute inset-0">
        <HeroBackground src={HERO.mainImage} />
      </div>
      <HeroScrim />
      <div aria-hidden className="pointer-events-none absolute inset-0 z-[3] bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
      <div className="relative z-[4] flex min-h-dvh w-full flex-col justify-end gap-6 px-5 pb-8 pt-[120px] tablet:px-10 tablet:pb-12">
        <HeroCopy desktop={false} />
        <FadeUp onMount delay={INTRO_DELAY + 0.45}>
          <TrustBar items={HERO.trust} desktop={false} />
        </FadeUp>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------------------------------------
 * HeroSection
 *
 * At rest the layout follows the client's mockup (email of 2026-12-21); the scroll-driven shrink
 * into the three-card row is the original ArcSphere behaviour.
 * Full-bleed (the page padding starts below it; the navbar is laid over its top edge).
 * Desktop: viewport-height sticky box plus a 450px scroll runway for the shrink, then one more
 * viewport height during which the box stays pinned and the next section rises over it (the
 * takeover; see RUNWAY). Below 1200px: a static, at-least-viewport-height block. Both variants are
 * server-rendered and gated with `hidden desktop:block` / `desktop:hidden` so the first paint is
 * correct at every breakpoint; after mount the matchMedia hook prunes the inactive branch so the
 * scroll transforms only live in HeroDesktop.
 * ---------------------------------------------------------------------------------------------- */

export function HeroSection() {
  const isDesktop = useIsDesktop();
  const showDesktop = isDesktop !== false;
  const showMobile = isDesktop !== true;

  return (
    <header id="hero" className="relative w-full overflow-clip desktop:h-[calc(200dvh+450px)]">
      {showDesktop ? <HeroDesktop className="hidden desktop:block" /> : null}
      {showMobile ? <HeroMobile className="desktop:hidden" /> : null}
    </header>
  );
}

export default HeroSection;
