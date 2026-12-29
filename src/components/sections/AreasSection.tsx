"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, ChevronLeft } from "lucide-react";
import { AreaGuideModal } from "@/components/sections/AreaGuideModal";
import { TextReveal } from "@/components/motion/TextReveal";
import { useSiteContent } from "@/lib/cms/context";
import { areaHref, isRemoteImage, type Area } from "@/lib/cms/schema";
import { cn } from "@/lib/utils";
import { CONTENT, LABEL } from "@/lib/design";

/* ------------------------------------------------------------------------------------------------
 * AreasSection
 *
 * Redesigned to match the client's horizontal expanding numbered panels reference
 * ("THIS IS FOR THE AREAS AND COMMUNITIES" / Screenshot 2026-12-26 at 5.55.53 PM.png)
 * in the site's dark luxury black & gold theme:
 *
 * - Six numbered panels (01 .. 06) side by side on desktop (stacked vertical accordion below 1024px).
 * - The active panel expands wide (~56% width), revealing the community's full-bleed photograph,
 *   large hollow outlined index ("01"), gold rule, display title, concise lifestyle overview,
 *   indicator dots, and "Read More" button opening the 7-part AreaGuideModal pop-up.
 * - Inactive panels sit as vertical strips on the right with warm tinted overlays, hollow outlined
 *   numbers ("02", "03"...), a chevron indicator, and vertical rotated community titles.
 * ---------------------------------------------------------------------------------------------- */

/** Subtle warm-bronze to charcoal tint variations across collapsed strips, echoing the reference. */
const STRIP_TINTS = [
  "linear-gradient(180deg, rgba(24,20,16,0.58) 0%, rgba(16,13,10,0.78) 100%)",
  "linear-gradient(180deg, rgba(44,34,22,0.62) 0%, rgba(22,17,11,0.82) 100%)",
  "linear-gradient(180deg, rgba(58,42,20,0.64) 0%, rgba(26,18,9,0.84) 100%)",
  "linear-gradient(180deg, rgba(36,24,16,0.66) 0%, rgba(18,12,8,0.86) 100%)",
  "linear-gradient(180deg, rgba(28,24,20,0.62) 0%, rgba(14,12,10,0.84) 100%)",
  "linear-gradient(180deg, rgba(48,36,22,0.64) 0%, rgba(20,15,9,0.85) 100%)",
];

function splitAreaTitle(name: string): { lead: string; bold: string } {
  const clean = name.replace(/\s*\([^)]*\)\s*/g, "").trim();
  const parts = clean.split(/\s+/);
  if (parts.length <= 1) return { lead: "", bold: name };
  const suffix = name.match(/(\([^)]*\))/)?.[1];
  return {
    lead: parts.slice(0, -1).join(" "),
    bold: `${parts[parts.length - 1]}${suffix ? ` ${suffix}` : ""}`,
  };
}

function areaSummary(area: Area): string {
  if (area.guide?.lifestyle) {
    return area.guide.bestFor
      ? `${area.guide.lifestyle} ${area.guide.bestFor}`
      : area.guide.lifestyle;
  }
  return `Explore residential and commercial opportunities across ${area.name}, with curated market insights from R A R Properties.`;
}

function Credits({ areas }: { areas: Area[] }) {
  const credits = areas.filter((a) => a.credit?.text);
  if (!credits.length) return null;
  return (
    <p className="mt-4 text-right font-inter text-[11px] leading-[16px] text-white/40">
      {credits.map((a, i) => (
        <span key={a.name}>
          {i > 0 && " · "}
          <a href={a.credit!.href} target="_blank" rel="noreferrer" className="underline-offset-2 hover:text-white/70 hover:underline">
            {a.credit!.text}
          </a>
        </span>
      ))}
    </p>
  );
}

export function AreasSection() {
  const { areas } = useSiteContent();
  const reduced = useReducedMotion() ?? false;
  const items = areas.items ?? [];
  const [activeIndex, setActiveIndex] = useState(0);
  const [guideArea, setGuideArea] = useState<Area | null>(null);

  if (!areas.enabled || items.length === 0) return null;

  const safeActive = Math.min(activeIndex, items.length - 1);

  return (
    <section
      id="areas"
      data-anchor-offset="82"
      aria-label={areas.heading || "Areas and Communities"}
      className="relative w-full scroll-mt-[82px] bg-[#070707] pb-14 pt-16 text-white tablet:pb-16 tablet:pt-20"
    >
      {/* Section Header */}
      <div className={cn(CONTENT, "mb-8 flex flex-col justify-between gap-6 tablet:mb-8 tablet:flex-row tablet:items-end")}>
        <div className="flex max-w-[680px] flex-col items-start gap-3">
          {areas.eyebrow && (
            <p className={cn(LABEL, "tracking-[0.16em]")} style={{ color: "var(--color-gold-light)" }}>
              {areas.eyebrow}
            </p>
          )}
          <TextReveal
            as="h2"
            text={areas.heading}
            className="font-display text-[34px] font-normal uppercase leading-[1.04] tracking-[-0.02em] text-white tablet:text-[52px]"
          />
        </div>
        {areas.cta?.label && (
          <Link
            href={areas.cta.href || "/properties"}
            className={cn(
              LABEL,
              "hit-slop group inline-flex items-center gap-2 self-start border-b border-[var(--color-gold)]/50 pb-1.5 tracking-[0.14em] text-[var(--color-gold-light)] transition-colors duration-300 hover:border-white hover:text-white tablet:self-auto",
            )}
          >
            {areas.cta.label}
            <ArrowUpRight aria-hidden className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </Link>
        )}
      </div>

      {/* Desktop (>= 1024px): Horizontal Expanding Numbered Accordion */}
      <div className={cn(CONTENT, "hidden min-[1024px]:block")}>
        <div className="flex h-[66svh] max-h-[640px] min-h-[520px] w-full overflow-hidden rounded-[14px] border border-white/15 bg-black shadow-[0_30px_90px_rgba(0,0,0,0.75)]">
          {items.map((area, idx) => {
            const isActive = idx === safeActive;
            const num = String(idx + 1).padStart(2, "0");
            const { lead, bold } = splitAreaTitle(area.name);

            return (
              <div
                key={area.name}
                onClick={() => {
                  if (isActive) setGuideArea(area);
                  else setActiveIndex(idx);
                }}
                role="button"
                tabIndex={0}
                aria-label={isActive ? `${area.name}: open area guide` : `${num} ${area.name}: expand area preview`}
                onKeyDown={(e) => {
                  if (e.target !== e.currentTarget) return;
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    if (isActive) setGuideArea(area);
                    else setActiveIndex(idx);
                  }
                }}
                style={{
                  flex: isActive ? "5.4 1 0%" : "1 1 0%",
                  transition: reduced ? "none" : "flex 720ms cubic-bezier(0.22, 1, 0.36, 1)",
                }}
                className="group relative flex h-full min-w-0 cursor-pointer select-none overflow-hidden border-l border-white/12 first:border-l-0"
              >
                {/* Background photograph */}
                <Image
                  src={area.image}
                  alt={area.name}
                  fill
                  sizes={isActive ? "60vw" : "15vw"}
                  quality={88}
                  unoptimized={isRemoteImage(area.image)}
                  className={cn(
                    "object-cover transition-transform duration-1000 ease-[cubic-bezier(0.16,1,0.3,1)]",
                    isActive ? "scale-100" : "scale-105 group-hover:scale-100",
                  )}
                />

                {/* Overlay tint */}
                {isActive ? (
                  <>
                    <div
                      aria-hidden
                      className="pointer-events-none absolute inset-0"
                      style={{
                        background:
                          "linear-gradient(90deg, rgba(0,0,0,0.86) 0%, rgba(0,0,0,0.62) 48%, rgba(0,0,0,0.18) 100%)",
                      }}
                    />
                    <div
                      aria-hidden
                      className="pointer-events-none absolute inset-0"
                      style={{
                        background:
                          "linear-gradient(180deg, rgba(0,0,0,0.35) 0%, rgba(0,0,0,0) 35%, rgba(0,0,0,0.78) 100%)",
                      }}
                    />
                    {/* Subtle gold corner accent inspired by the reference's bottom-left sweep */}
                    <div
                      aria-hidden
                      className="pointer-events-none absolute -bottom-24 -left-24 h-64 w-64 rounded-full opacity-35 blur-2xl"
                      style={{ background: "radial-gradient(circle, var(--color-gold) 0%, transparent 70%)" }}
                    />
                  </>
                ) : (
                  <div
                    aria-hidden
                    className="pointer-events-none absolute inset-0 transition-opacity duration-500 group-hover:opacity-75"
                    style={{ background: STRIP_TINTS[idx % STRIP_TINTS.length] }}
                  />
                )}

                {/* Panel Content */}
                {isActive ? (
                  <motion.div
                    key={`active-${area.name}`}
                    initial={reduced ? false : { opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
                    className="relative z-10 flex h-full w-full flex-col justify-between p-8 desktop:p-11"
                  >
                    {/* Top-left outlined number + rule */}
                    <div className="flex flex-col items-start gap-3">
                      <span
                        className="font-display text-[64px] font-bold leading-none tracking-[-0.03em] desktop:text-[76px]"
                        style={{
                          color: "transparent",
                          WebkitTextStroke: "1.5px rgba(230, 207, 143, 0.85)",
                        }}
                      >
                        {num}
                      </span>
                      <span aria-hidden className="block h-[2px] w-10 bg-[var(--color-gold)]" />
                    </div>

                    {/* Center-left community title + summary */}
                    <div className="my-auto flex max-w-[460px] flex-col items-start gap-4 py-4">
                      <h3 className="font-display text-[38px] leading-[1.06] tracking-[-0.02em] text-white desktop:text-[50px]">
                        {lead && <span className="block font-light text-white/90">{lead}</span>}
                        <span className="block font-semibold text-white">{bold}</span>
                      </h3>
                      <p className="line-clamp-4 font-inter text-[15px] leading-[1.65] text-white/80 desktop:text-[16px]">
                        {areaSummary(area)}
                      </p>
                    </div>

                    {/* Bottom bar: Read More (opens 7-field AreaGuideModal), View listings, and dots */}
                    <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                      <div className="flex flex-wrap items-center gap-4">
                        <button
                          type="button"
                          aria-label={`${area.name}: area guide`}
                          aria-haspopup="dialog"
                          onClick={(e) => {
                            e.stopPropagation();
                            setGuideArea(area);
                          }}
                          className={cn(
                            LABEL,
                            "cursor-pointer rounded-full px-7 py-3.5 text-[12px] font-semibold tracking-[0.14em] text-black shadow-[0_8px_28px_rgba(0,0,0,0.45)] transition-[filter,transform] duration-300 hover:scale-[1.02] hover:brightness-110",
                          )}
                          style={{ background: "linear-gradient(180deg, var(--color-gold-light) 0%, var(--color-gold) 100%)" }}
                        >
                          Read More
                        </button>
                        <Link
                          href={areaHref(area)}
                          onClick={(e) => e.stopPropagation()}
                          className={cn(
                            LABEL,
                            "hit-slop inline-flex items-center gap-1.5 py-2 text-[12px] tracking-[0.12em] text-white/85 transition-colors hover:text-[var(--color-gold-light)]",
                          )}
                        >
                          View Properties
                          <ArrowUpRight aria-hidden className="h-3.5 w-3.5" />
                        </Link>
                      </div>

                      {/* Pagination dots */}
                      <div className="flex items-center gap-2.5" role="tablist" aria-label="Select community">
                        {items.map((dotArea, dIdx) => (
                          <button
                            key={dotArea.name}
                            type="button"
                            role="tab"
                            aria-selected={dIdx === safeActive}
                            aria-label={`Show ${dotArea.name}`}
                            onClick={(e) => {
                              e.stopPropagation();
                              setActiveIndex(dIdx);
                            }}
                            className={cn(
                              "flex h-5 w-5 cursor-pointer items-center justify-center rounded-full border transition-colors",
                              dIdx === safeActive ? "border-[var(--color-gold-light)]" : "border-white/35 hover:border-white/70",
                            )}
                          >
                            <span
                              className={cn(
                                "block h-2 w-2 rounded-full transition-colors",
                                dIdx === safeActive ? "bg-[var(--color-gold-light)]" : "bg-transparent",
                              )}
                            />
                          </button>
                        ))}
                      </div>
                    </div>
                  </motion.div>
                ) : (
                  /* Collapsed vertical strip */
                  <div className="relative z-10 flex h-full w-full flex-col items-center justify-between px-3 py-7">
                    <span
                      className="font-display text-[44px] font-bold leading-none tracking-[-0.03em] transition-transform duration-300 group-hover:scale-105 desktop:text-[52px]"
                      style={{
                        color: "transparent",
                        WebkitTextStroke: "1.25px rgba(255, 255, 255, 0.55)",
                      }}
                    >
                      {num}
                    </span>

                    <div className="flex w-full items-end justify-between gap-2 pb-1">
                      <ChevronLeft
                        aria-hidden
                        className="mb-1 h-4 w-4 shrink-0 text-white/65 transition-transform duration-300 group-hover:-translate-x-0.5 group-hover:text-[var(--color-gold-light)]"
                      />
                      <span
                        className="max-h-[320px] truncate font-display text-[20px] font-medium tracking-[0.02em] text-white/90 transition-colors duration-300 group-hover:text-[var(--color-gold-light)] desktop:text-[23px]"
                        style={{ writingMode: "vertical-rl", transform: "rotate(180deg)" }}
                      >
                        {area.name}
                      </span>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
        <Credits areas={items} />
      </div>

      {/* Mobile & Tablet (< 1024px): Vertical Expanding Numbered Accordion */}
      <div className={cn(CONTENT, "min-[1024px]:hidden")}>
        <div className="flex flex-col overflow-hidden rounded-[14px] border border-white/15 bg-black">
          {items.map((area, idx) => {
            const isActive = idx === safeActive;
            const num = String(idx + 1).padStart(2, "0");
            const { lead, bold } = splitAreaTitle(area.name);

            return (
              <div
                key={area.name}
                onClick={() => {
                  if (!isActive) setActiveIndex(idx);
                }}
                className={cn(
                  "relative overflow-hidden border-t border-white/12 first:border-t-0 transition-[height] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]",
                  isActive ? "h-[430px]" : "h-[84px] cursor-pointer",
                )}
              >
                <Image
                  src={area.image}
                  alt={area.name}
                  fill
                  sizes="100vw"
                  unoptimized={isRemoteImage(area.image)}
                  className="object-cover"
                />
                <div
                  aria-hidden
                  className="pointer-events-none absolute inset-0"
                  style={{
                    background: isActive
                      ? "linear-gradient(180deg, rgba(0,0,0,0.55) 0%, rgba(0,0,0,0.45) 45%, rgba(0,0,0,0.88) 100%)"
                      : STRIP_TINTS[idx % STRIP_TINTS.length],
                  }}
                />

                {isActive ? (
                  <div className="relative z-10 flex h-full flex-col justify-between p-6">
                    <div className="flex items-center gap-3">
                      <span
                        className="font-display text-[44px] font-bold leading-none"
                        style={{ color: "transparent", WebkitTextStroke: "1.3px rgba(230,207,143,0.85)" }}
                      >
                        {num}
                      </span>
                      <span aria-hidden className="block h-[2px] w-8 bg-[var(--color-gold)]" />
                    </div>

                    <div className="flex flex-col gap-3">
                      <h3 className="font-display text-[30px] leading-[1.08] text-white">
                        {lead ? `${lead} ` : ""}
                        <span className="font-semibold">{bold}</span>
                      </h3>
                      <p className="line-clamp-3 font-inter text-[14px] leading-[1.55] text-white/80">
                        {areaSummary(area)}
                      </p>
                      <div className="mt-2 flex flex-wrap items-center gap-4">
                        <button
                          type="button"
                          aria-label={`${area.name}: area guide`}
                          aria-haspopup="dialog"
                          onClick={(e) => {
                            e.stopPropagation();
                            setGuideArea(area);
                          }}
                          className={cn(
                            LABEL,
                            "cursor-pointer rounded-full px-6 py-3 text-[11px] font-semibold tracking-[0.14em] text-black",
                          )}
                          style={{ background: "linear-gradient(180deg, var(--color-gold-light) 0%, var(--color-gold) 100%)" }}
                        >
                          Read More
                        </button>
                        <Link
                          href={areaHref(area)}
                          onClick={(e) => e.stopPropagation()}
                          className={cn(LABEL, "inline-flex items-center gap-1.5 py-2 text-[11px] tracking-[0.12em] text-white/85")}
                        >
                          View Properties
                          <ArrowUpRight aria-hidden className="h-3.5 w-3.5" />
                        </Link>
                      </div>
                    </div>
                  </div>
                ) : (
                  <button
                    type="button"
                    aria-label={`${num} ${area.name}: expand area preview`}
                    onClick={() => setActiveIndex(idx)}
                    className="relative z-10 flex h-full w-full cursor-pointer items-center justify-between px-6 text-left"
                  >
                    <div className="flex items-center gap-4">
                      <span
                        className="font-display text-[30px] font-bold leading-none"
                        style={{ color: "transparent", WebkitTextStroke: "1.1px rgba(255,255,255,0.6)" }}
                      >
                        {num}
                      </span>
                      <span className="font-display text-[19px] font-medium text-white">{area.name}</span>
                    </div>
                    <ChevronLeft aria-hidden className="h-4 w-4 -rotate-90 text-white/70" />
                  </button>
                )}
              </div>
            );
          })}
        </div>
        <Credits areas={items} />
      </div>

      <AnimatePresence>
        {guideArea && <AreaGuideModal key={guideArea.name} area={guideArea} onClose={() => setGuideArea(null)} />}
      </AnimatePresence>
    </section>
  );
}

export default AreasSection;
