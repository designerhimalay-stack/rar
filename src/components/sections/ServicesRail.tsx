"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import Image from "next/image";
import { AnimatePresence, animate, motion, useAnimationFrame, useInView, useMotionValue, useReducedMotion, useTransform } from "framer-motion";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { SECTION_FIVE_VIDEO } from "@/lib/content";
import { useSiteContent } from "@/lib/cms/context";
import type { ServiceItem as AgencyService } from "@/lib/cms/schema";
import { CONTENT, HEADING_SECTION, LABEL, railInset } from "@/lib/design";
import { SectionVideo } from "@/components/sections/SectionVideo";
import { ServiceModal } from "@/components/sections/ServiceModal";
import { TextReveal } from "@/components/motion/TextReveal";
import { BrandSymbol } from "@/components/ui/BrandMark";

/* ------------------------------------------------------------------------------------------------
 * ServicesRail: the fifth section's content.
 *
 * Reworked on 2026-12-19 from the client's feedback (docs/client-feedback/2026-12-19-plan.md, §6):
 * the cards used to travel with the scroll through a 320vh pin; now they slide slowly to the left by
 * themselves, like a slideshow, with arrows to move through them by hand.
 *
 * - Landing: the video eases in from a slight zoom; shortly after, the header reveals and the cards
 *   are dealt in from the right (edge-on, swinging round as they land), as everywhere else on the
 *   site. The stage pins only briefly (TRACK_VH) so the arrival can be watched.
 * - Drift: the row then slides left at DRIFT px/s and loops without a seam (the set of cards is
 *   repeated as often as the screen needs). It eases to a stop while the pointer is over the row,
 *   while a card has focus or is open, and when the section is off screen; it eases back in after.
 * - Arrows: the large arrow on the right (and a quieter one on the left) moves exactly one card,
 *   pausing the drift for a few seconds so the card can be read.
 * - Cards follow the client's reference: translucent black, the logo top-left, the title as a white
 *   word over gold ones, a gold rule, the description, "View details →", and the service photo
 *   blurred into the lower right. No index number, no category label.
 *
 * Below 810px the row is a native swipe that also advances by itself every PHONE_STEP ms (pausing
 * after a touch), with the same arrow on the right.
 * ---------------------------------------------------------------------------------------------- */

/** Scroll length of the pinned stage, in viewport heights: a short hold while the cards arrive. */
const TRACK_VH = 150;
/** The video alone before the header and the deal (ms). */
const VIDEO_SOLO = 700;
/** The drift may start this long after the deal begins (ms): the first cards have landed. */
const RAIL_RELEASE = 1600;
/** Drift speed, px per second. */
const DRIFT = 24;
/** After an arrow press the drift waits this long (ms). */
const ARROW_HOLD = 5000;
/** Phone: one card every PHONE_STEP ms, paused for PHONE_HOLD ms after a touch. */
const PHONE_STEP = 4200;
const PHONE_HOLD = 9000;
/** The site's card deal (CategoryShowcase). */
const ENTER = { duration: 1.4, ease: [0.16, 1, 0.3, 1] as const, stagger: 0.14, holdEdgeOnUntil: 0.45, headerLead: 0.3 };
const PERSPECTIVE = 1200;
const CARD_W = 320;
const CARD_H = 440;
const GAP = 16;
const STEP = CARD_W + GAP;
/** The arrows' centre: 150px below the top of a card (the cards are centred in the row). */
const ARROW_TOP = `calc(50% - ${CARD_H / 2 - 150}px)`;
const PAD_X = 40;
const EASE = [0.16, 1, 0.3, 1] as const;
const PHONE_QUERY = "(max-width: 809px)";
const GOLD = "var(--color-gold)";
const GOLD_TEXT = "linear-gradient(180deg, var(--color-gold-light) 0%, var(--color-gold) 100%)";

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const pad2 = (n: number) => String(n).padStart(2, "0");
/** Always-positive remainder. */
const mod = (v: number, m: number) => ((v % m) + m) % m;

function subscribeToPhone(onChange: () => void) {
  const mq = window.matchMedia(PHONE_QUERY);
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
}

/** "Property sales" -> ["Property", "sales"]; a single word is set wholly in gold. */
function splitTitle(title: string): [string, string] {
  const [first, ...rest] = title.trim().split(/\s+/);
  return rest.length ? [first, rest.join(" ")] : ["", first ?? ""];
}

/* ----------------------------------- card ---------------------------------------------------- */

function Arrow() {
  return (
    <svg width="16" height="14" viewBox="0 0 16 14" fill="none" aria-hidden="true">
      <path d="M1 7h13M9.5 2.5L14 7l-4.5 4.5" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

interface CardProps {
  service: AgencyService;
  /** Position in the row, for the deal's stagger. */
  index: number;
  /** A repeat for the seamless loop: hidden from assistive tech and the tab order. */
  clone?: boolean;
  /** Desktop: deal now. Phone: ignored, each card deals itself when scrolled into view. */
  dealt: boolean;
  /** Where the flight starts, px to the right of the slot. */
  fromX: number;
  phone: boolean;
  onOpen: (service: AgencyService) => void;
  onFocus?: () => void;
}

function ServiceCard({ service, index, clone, dealt, fromX, phone, onOpen, onFocus }: CardProps) {
  const { services, brand } = useSiteContent();
  const reduceMotion = useReducedMotion();
  const [white, gold] = splitTitle(service.title);
  const delay = phone ? 0.05 : ENTER.headerLead + Math.min(index, 10) * ENTER.stagger;
  const from = reduceMotion ? { opacity: 0, x: 0, rotateY: 0 } : { opacity: 0, x: fromX, rotateY: 90 };
  const to = {
    opacity: 1,
    x: 0,
    rotateY: reduceMotion ? 0 : [90, 90, 0],
    transition: {
      duration: reduceMotion ? 0.4 : ENTER.duration,
      ease: ENTER.ease,
      delay,
      rotateY: { duration: ENTER.duration, ease: ENTER.ease, delay, times: [0, ENTER.holdEdgeOnUntil, 1] },
      opacity: { duration: 0.35, delay },
    },
  };

  return (
    <motion.button
      type="button"
      onClick={() => onOpen(service)}
      onFocus={onFocus}
      aria-hidden={clone || undefined}
      tabIndex={clone ? -1 : undefined}
      aria-label={clone ? undefined : `${service.title}: ${services.cta}`}
      className="group relative flex shrink-0 cursor-pointer flex-col overflow-hidden border border-white/10 bg-black/60 p-7 text-left text-white outline-none backdrop-blur-md transition-colors duration-300 hover:border-[color:var(--color-gold)] focus-visible:border-[color:var(--color-gold)]"
      style={{ width: phone ? "100%" : CARD_W, height: phone ? 440 : CARD_H, transformStyle: "preserve-3d", transformOrigin: "center", willChange: "transform" }}
      initial={from}
      animate={phone ? undefined : dealt ? to : from}
      whileInView={phone ? to : undefined}
      viewport={phone ? { once: true, amount: 0.3 } : undefined}
      whileHover={{ y: -8, transition: { duration: 0.35, ease: EASE } }}
    >
      {/* the service photo, blurred into the lower right like the city in the reference */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 w-[85%]"
        style={{ maskImage: "radial-gradient(130% 85% at 100% 100%, #000 25%, transparent 72%)", WebkitMaskImage: "radial-gradient(130% 85% at 100% 100%, #000 25%, transparent 72%)" }}
      >
        <Image src={service.image} alt="" fill sizes="280px" className="scale-110 object-cover opacity-55 blur-[3px] transition-[opacity,filter] duration-700 group-hover:opacity-75 group-hover:blur-[1.5px]" />
      </span>

      <BrandSymbol mark={brand.mark} className="relative" />

      <span className="relative mt-auto flex flex-col">
        <h3 className="font-display text-[27px] font-normal uppercase leading-[1.08] tracking-[0.1em] tablet:text-[29px]">
          {white && <span className="block text-white">{white}</span>}
          <span className="block bg-clip-text text-transparent" style={{ backgroundImage: GOLD_TEXT }}>{gold}</span>
        </h3>
        <span className="mt-5 block h-px w-24" style={{ background: "linear-gradient(90deg, var(--color-gold) 0%, rgba(201,169,98,0) 100%)" }} />
        <span className="mt-5 line-clamp-4 font-inter text-[14px] font-normal leading-[21px] text-white/75">{service.description}</span>
        <span className={cn(LABEL, "mt-7 flex items-center gap-3 tracking-[0.16em]")} style={{ color: GOLD }}>
          {services.cta}
          <span className="transition-transform duration-300 group-hover:translate-x-1.5"><Arrow /></span>
        </span>
      </span>
    </motion.button>
  );
}

/* ----------------------------------- header + chrome ----------------------------------------- */

function Header({ show, className }: { show: boolean; className?: string }) {
  const { services } = useSiteContent();
  return (
    <div className={cn("flex max-w-[620px] flex-col gap-4", className)}>
      <motion.p className={LABEL} style={{ color: GOLD }} initial={{ opacity: 0 }} animate={show ? { opacity: 1 } : undefined} transition={{ duration: 0.8, ease: EASE }}>
        {services.eyebrow}
      </motion.p>
      {/* The invisible copy holds the heading's exact space, so the reveal mounting never moves the rail. */}
      <div className={`relative text-white ${HEADING_SECTION}`}>
        <h2 className="invisible" aria-hidden="true">{services.heading}</h2>
        {show && <TextReveal as="h2" className="absolute inset-0" text={services.heading} preset="hero-heading" startOnMount />}
      </div>
    </div>
  );
}

/** The round arrow that moves the row by one card. */
function RailArrow({ dir, onClick, quiet, className }: { dir: 1 | -1; onClick: () => void; quiet?: boolean; className?: string }) {
  const Icon = dir > 0 ? ArrowRight : ArrowLeft;
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={dir > 0 ? "Next service" : "Previous service"}
      className={cn(
        "pointer-events-auto flex cursor-pointer items-center justify-center rounded-full border bg-black/55 text-[color:var(--color-gold-light)] outline-none backdrop-blur-md transition-[background-color,color,border-color,box-shadow] duration-300 hover:bg-[color:var(--color-gold)] hover:text-black focus-visible:bg-[color:var(--color-gold)] focus-visible:text-black",
        quiet ? "h-11 w-11 border-white/25" : "h-14 w-14 border-[color:var(--color-gold)] shadow-[0_0_24px_rgba(201,169,98,0.35)]",
        className,
      )}
    >
      <Icon className={quiet ? "h-4 w-4" : "h-5 w-5"} strokeWidth={1.5} />
    </button>
  );
}

/* ----------------------------------- rail ---------------------------------------------------- */

export function ServicesRail() {
  const isPhone = useSyncExternalStore(subscribeToPhone, () => window.matchMedia(PHONE_QUERY).matches, () => false);
  const reduceMotion = useReducedMotion();
  const { services } = useSiteContent();
  const items = services.items;
  const count = items.length;
  const stageRef = useRef<HTMLDivElement>(null);

  // Starts when most of the stage is on screen; on phone, when a sixth of it is.
  const ready = useInView(stageRef, { once: true, amount: isPhone ? 0.15 : 0.75 });
  const onScreen = useInView(stageRef);

  const [dealt, setDealt] = useState(false);
  const [released, setReleased] = useState(false);
  const [active, setActive] = useState<AgencyService | null>(null);
  const closeModal = () => setActive(null);
  useEffect(() => {
    if (!ready) return;
    const solo = isPhone ? 0 : VIDEO_SOLO;
    const a = window.setTimeout(() => setDealt(true), solo);
    const b = window.setTimeout(() => setReleased(true), solo + RAIL_RELEASE);
    return () => {
      window.clearTimeout(a);
      window.clearTimeout(b);
    };
  }, [ready, isPhone]);

  // Stage width (where the flight starts, and how many repeats the loop needs), re-measured on resize.
  const [stageWidth, setStageWidth] = useState(1440);
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const measure = () => setStageWidth(stage.clientWidth);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(stage);
    return () => observer.disconnect();
  }, [isPhone]);
  const setWidth = count * STEP;
  const copies = count ? Math.max(2, Math.ceil(stageWidth / setWidth) + 1) : 0;

  // ---- desktop drift --------------------------------------------------------------------------
  // `pos` is the distance drifted, `nudge` what the arrows added; the row sits at -(pos + nudge),
  // wrapped into one set's width so it loops without a seam.
  const pos = useRef(0);
  const speed = useRef(0);
  const nudge = useMotionValue(0);
  const nudgeGoal = useRef(0);
  /** Seconds the drift still waits after an arrow press. */
  const holdLeft = useRef(0);
  const hovering = useRef(false);
  const focused = useRef(false);
  const x = useMotionValue(0);
  const live = useRef({ released, onScreen, active: !!active, reduceMotion: !!reduceMotion, setWidth });
  useEffect(() => {
    live.current = { released, onScreen, active: !!active, reduceMotion: !!reduceMotion, setWidth };
  });
  useAnimationFrame((_, delta) => {
    const s = live.current;
    if (!s.setWidth) return;
    const dt = Math.min(delta, 64) / 1000;
    if (holdLeft.current > 0) holdLeft.current -= dt;
    const drifting = s.released && s.onScreen && !s.active && !s.reduceMotion && !hovering.current && !focused.current && holdLeft.current <= 0;
    speed.current += ((drifting ? DRIFT : 0) - speed.current) * (1 - Math.exp(-dt * 2.5));
    if (speed.current < 0.01 && !drifting) speed.current = 0;
    pos.current += speed.current * dt;
    const next = -mod(pos.current + nudge.get(), s.setWidth);
    if (next !== x.get()) x.set(next);
  });
  const travel = useTransform(x, (v) => (setWidth ? clamp01(-v / setWidth) : 0));
  const counter = useTransform(x, (v) => `${pad2((Math.round(-v / STEP) % Math.max(1, count)) + 1)} / ${pad2(count)}`);

  /** Move the row by `delta` px, eased, holding the drift so the move lands exactly. */
  const moveBy = (delta: number) => {
    speed.current = 0;
    holdLeft.current = ARROW_HOLD / 1000;
    nudgeGoal.current += delta;
    animate(nudge, nudgeGoal.current, { duration: reduceMotion ? 0 : 0.9, ease: EASE });
  };
  const stepBy = (dir: 1 | -1) => {
    const total = pos.current + nudgeGoal.current;
    const goal = dir > 0 ? (Math.floor(total / STEP + 0.02) + 1) * STEP : (Math.ceil(total / STEP - 0.02) - 1) * STEP;
    moveBy(goal - total);
  };
  /** Tabbing onto a card brings it to the left edge (and undoes the browser's own scroll of the clipped stage). */
  const revealCard = (i: number) => {
    focused.current = true;
    if (stageRef.current) stageRef.current.scrollLeft = 0;
    if (!setWidth) return;
    const current = mod(pos.current + nudgeGoal.current, setWidth);
    const delta = mod(i * STEP - current + setWidth / 2, setWidth) - setWidth / 2;
    if (Math.abs(delta) > 1) moveBy(delta);
  };

  // ---- phone: native swipe that also advances by itself ----------------------------------------
  const phoneRailRef = useRef<HTMLDivElement>(null);
  const phoneTravel = useMotionValue(0);
  const phoneHold = useRef(0);
  const onPhoneScroll = () => {
    const el = phoneRailRef.current;
    if (!el) return;
    phoneTravel.set(clamp01(el.scrollLeft / Math.max(1, el.scrollWidth - el.clientWidth)));
  };
  const phoneCounter = useTransform(phoneTravel, (t) => `${pad2(1 + Math.round(t * (count - 1)))} / ${pad2(count)}`);
  const advancePhone = (dir: 1 | -1) => {
    const el = phoneRailRef.current;
    if (!el) return;
    const card = el.firstElementChild as HTMLElement | null;
    const step = card ? card.offsetWidth + 12 : el.clientWidth * 0.8;
    const max = el.scrollWidth - el.clientWidth;
    let to = el.scrollLeft + dir * step;
    if (dir > 0 && el.scrollLeft >= max - 2) to = 0;
    else if (dir < 0 && el.scrollLeft <= 2) to = max;
    el.scrollTo({ left: to, behavior: reduceMotion ? "auto" : "smooth" });
  };
  useEffect(() => {
    if (!isPhone || !ready || reduceMotion || active || !onScreen) return;
    const id = window.setInterval(() => {
      if (Date.now() >= phoneHold.current) advancePhone(1);
    }, PHONE_STEP);
    return () => window.clearInterval(id);
    // advancePhone only reads refs
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isPhone, ready, reduceMotion, active, onScreen]);
  const holdPhone = () => {
    phoneHold.current = Date.now() + PHONE_HOLD;
  };

  const modal = <AnimatePresence>{active && <ServiceModal key={active.title} service={active} onClose={closeModal} />}</AnimatePresence>;

  if (isPhone) {
    return (
      <div ref={stageRef} className="relative flex flex-col overflow-hidden pb-12 pt-24">
        <div className="absolute inset-0">
          <SectionVideo src={SECTION_FIVE_VIDEO.src} rate={SECTION_FIVE_VIDEO.playbackRate} />
          <div className="absolute inset-0 bg-black/45" />
        </div>
        <Header show={ready} className={`relative mb-8 ${CONTENT}`} />
        <div className="relative">
          <div
            ref={phoneRailRef}
            onScroll={onPhoneScroll}
            onPointerDown={holdPhone}
            onTouchStart={holdPhone}
            className="no-scrollbar relative flex snap-x snap-mandatory gap-3 overflow-x-auto px-5 pb-1 scroll-pl-5"
            style={{ perspective: PERSPECTIVE }}
          >
            {items.map((service, i) => (
              <div key={i} className="shrink-0 snap-start" style={{ width: "76vw" }}>
                <ServiceCard service={service} index={i} dealt fromX={Math.min(160, stageWidth * 0.4)} phone onOpen={setActive} />
              </div>
            ))}
          </div>
          <div className="pointer-events-none absolute inset-y-0 right-3 flex items-center">
            <RailArrow
              dir={1}
              onClick={() => {
                holdPhone();
                advancePhone(1);
              }}
            />
          </div>
        </div>
        <div className={`relative mt-6 flex items-center gap-4 ${CONTENT}`}>
          <div className="h-px flex-1 bg-white/20">
            <motion.div className="h-full origin-left" style={{ scaleX: phoneTravel, backgroundColor: GOLD }} />
          </div>
          <motion.p className={cn(LABEL, "shrink-0 text-white/70")}><motion.span>{phoneCounter}</motion.span></motion.p>
        </div>
        {modal}
      </div>
    );
  }

  const chromeIn = dealt ? { opacity: 1 } : undefined;
  const chromeDelay = ENTER.headerLead + Math.min(count - 1, 6) * ENTER.stagger + 0.4;
  const inset = railInset(stageWidth, PAD_X);

  return (
    <div className="relative" style={{ height: `${TRACK_VH}svh` }}>
      <div ref={stageRef} className="sticky top-0 flex h-svh flex-col overflow-hidden">
        {/* the video, easing from a slight zoom as the section lands */}
        <motion.div className="absolute inset-0" initial={{ scale: reduceMotion ? 1 : 1.08 }} animate={{ scale: reduceMotion || ready ? 1 : 1.08 }} transition={{ duration: 2.4, ease: EASE }}>
          <SectionVideo src={SECTION_FIVE_VIDEO.src} rate={SECTION_FIVE_VIDEO.playbackRate} />
        </motion.div>
        {/* scrims for the header and the chrome, arriving with them */}
        <motion.div className="pointer-events-none absolute inset-x-0 top-0 h-[40%] bg-gradient-to-b from-black/70 to-transparent" initial={{ opacity: 0 }} animate={chromeIn} transition={{ duration: 1.2, ease: EASE }} />
        <motion.div className="pointer-events-none absolute inset-x-0 bottom-0 h-[30%] bg-gradient-to-t from-black/60 to-transparent" initial={{ opacity: 0 }} animate={chromeIn} transition={{ duration: 1.2, ease: EASE }} />

        {/* header: top padding clears the fixed navbar while the stage is pinned */}
        <div className={`relative z-10 pt-24 ${CONTENT}`}>
          <Header show={dealt} />
        </div>

        {/* the row: dealt in from the right under perspective, then sliding slowly left on a loop */}
        <div className="relative z-10 flex flex-1 items-center" style={{ perspective: PERSPECTIVE, perspectiveOrigin: "50% 50%" }}>
          <motion.div
            className="flex items-start"
            style={{ x, gap: GAP, paddingLeft: inset, transformStyle: "preserve-3d" }}
            onPointerEnter={() => (hovering.current = true)}
            onPointerLeave={() => (hovering.current = false)}
            onBlur={(e) => {
              if (!e.currentTarget.contains(e.relatedTarget as Node | null)) focused.current = false;
            }}
          >
            {Array.from({ length: copies }, (_, copy) =>
              items.map((service, i) => (
                <ServiceCard
                  key={`${copy}-${i}`}
                  service={service}
                  index={copy * count + i}
                  clone={copy > 0}
                  dealt={dealt}
                  fromX={stageWidth}
                  phone={false}
                  onOpen={setActive}
                  onFocus={copy === 0 ? () => revealCard(i) : undefined}
                />
              )),
            )}
          </motion.div>

          {/* arrows: the main one on the right, as the client asked, and a quieter one back. They sit
              level with the empty band under the cards' mark, not on the centre line, where they
              would cover the first and last cards' titles. */}
          <motion.div className="pointer-events-none absolute left-0 z-20 flex items-center" style={{ top: ARROW_TOP, y: "-50%", paddingLeft: Math.max(12, inset - 64) }} initial={{ opacity: 0 }} animate={chromeIn} transition={{ duration: 0.8, delay: chromeDelay, ease: EASE }}>
            <RailArrow dir={-1} quiet onClick={() => stepBy(-1)} />
          </motion.div>
          <motion.div className="pointer-events-none absolute right-0 z-20 flex items-center" style={{ top: ARROW_TOP, y: "-50%", paddingRight: Math.max(16, inset - 8) }} initial={{ opacity: 0 }} animate={chromeIn} transition={{ duration: 0.8, delay: chromeDelay, ease: EASE }}>
            <RailArrow dir={1} onClick={() => stepBy(1)} />
          </motion.div>
        </div>

        <motion.div className={`relative z-10 flex items-center gap-6 pb-10 ${CONTENT}`} initial={{ opacity: 0 }} animate={chromeIn} transition={{ duration: 0.8, delay: chromeDelay, ease: EASE }}>
          <div className="h-px flex-1 bg-white/20">
            <motion.div className="h-full origin-left" style={{ scaleX: travel, backgroundColor: GOLD }} />
          </div>
          <p className={cn(LABEL, "shrink-0 text-white/70")} aria-live="off">
            <motion.span>{counter}</motion.span>
          </p>
        </motion.div>
      </div>
      {modal}
    </div>
  );
}

export default ServicesRail;
