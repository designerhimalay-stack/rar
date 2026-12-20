"use client";

import { useRef } from "react";
import Image from "next/image";
import { motion, useInView, useReducedMotion, type Transition } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { useSiteContent } from "@/lib/cms/context";
import { goldRuns } from "@/lib/cms/schema";
import { CONTENT_MAX, LABEL } from "@/lib/design";

/* ------------------------------------------------------------------------------------------------
 * StatementSection: the profile ("Our Story" in the menu, #about).
 *
 * Rebuilt on 2026-12-20 to the client's profile reference. The portrait and the gold stripes behind
 * it follow the reference to the pixel; the writing is set in the site's own type (Inter Display and
 * Inter, gold eyebrow and labels, the square gold button), not the reference's serif.
 *
 * The art (portrait + stripes) is laid out in a box with the reference's own proportions: the left
 * 603 x 609 px of its 1099 x 609 px section. Every number below was measured from the reference by
 * template-matching /project/riyaz.png into it (mean error 12/765) and fitting lines to the stripes:
 * - portrait: 117.93% of the box's width, its top-left at (-15.26%, -0.49%), so the head sits at
 *   14.8% of the height and the box's bottom edge cuts the figure across the forearms;
 * - wide band: 13.6% wide, its left edge at 46.33% along the top, leaning 16 degrees (top to the
 *   right), solid gold #e2bf59 darkening to #b5953e halfway down; it passes behind the head and
 *   shows again beside the neck before the shoulder covers it;
 * - thin line: 4px at a 609px box (0.66%), its left edge at 65.27%, the same lean and gold.
 * From 1200px the box is the left 54.9% of the section, which keeps the reference's 1099:609 shape
 * unless the writing needs more height (the portrait then shows a little more of the suit below the
 * cut, the head and stripes stay put). Below 1200px the art stacks above the writing, centred on the
 * figure, at most 600px wide, and fades into the black where the writing begins.
 *
 * The portrait file itself was cleaned the same day: the cut-out kept a thin white rim from its
 * original white background (edge pixels coloured 255,255,255 at partial opacity), which showed as
 * a pale outline round the hair, shoulders and hands on the black. The edge pixels now carry the
 * colour of the figure next to them; the outline's shape (alpha) is unchanged.
 *
 * Motion: the stripes wipe down from the top, the portrait rises in, the writing follows. Nothing
 * drifts while scrolling, so the stripes never slide off their marks behind the head. Reduced motion
 * shows everything in place.
 * ---------------------------------------------------------------------------------------------- */

const SPRING: Transition = { type: "spring", stiffness: 75, damping: 21, mass: 1 };

/** The stripes' gold, measured down the reference's band: #e1be58 at the top, #b5953e at 54%. */
const STRIPE_GOLD = "linear-gradient(180deg, #e2bf59 0%, #d9b755 12%, #b5953e 54%, #8f7228 100%)";
const STRIPE_SKEW = -16;

/** The feedback cards' surface, so the figures box reads as part of the same site. */
const CARD_BORDER = "rgba(201,169,98,0.28)";
const CARD_BG = "linear-gradient(160deg, rgba(255,255,255,0.06) 0%, rgba(255,255,255,0.015) 55%, rgba(201,169,98,0.06) 100%)";
const DIVIDER = "1px dashed rgba(255,255,255,0.18)";

/** "20+" -> ["20", "+"]: the trailing sign is set in gold, like the 100+ in the feedback band. */
function splitFigure(value: string): [string, string] {
  const m = value.match(/^(.*?)([^\p{L}\p{N}\s]+)$/u);
  return m && m[1] ? [m[1], m[2]] : [value, ""];
}

export function StatementSection() {
  const { statement } = useSiteContent();
  const reduced = useReducedMotion() ?? false;
  const sectionRef = useRef<HTMLElement>(null);
  const inView = useInView(sectionRef, { once: true, amount: 0.25 });
  const show = reduced || inView;

  if (!statement.enabled) return null;

  const rise = (delay: number, distance = 18) => ({
    initial: reduced ? false : ({ opacity: 0, y: distance } as const),
    animate: show ? ({ opacity: 1, y: 0 } as const) : undefined,
    transition: { ...SPRING, delay },
  });

  return (
    <section ref={sectionRef} id="about" aria-label={statement.eyebrow || "Our story"} className="relative w-full overflow-clip bg-black text-white">
      <div className={`${CONTENT_MAX} grid grid-cols-1 desktop:aspect-[1099/609] desktop:grid-cols-[54.9fr_45.1fr]`}>
        {/* The art. Stacked: in flow, centred on the figure. From 1200px: fills the left column. */}
        <div className="pointer-events-none relative w-full overflow-hidden desktop:overflow-visible">
          <div className="relative left-1/2 aspect-[603/609] w-[min(100%,600px)] -translate-x-[41.8%] desktop:absolute desktop:left-0 desktop:top-0 desktop:w-full desktop:translate-x-0">
            <motion.div
              aria-hidden="true"
              className="absolute inset-0"
              initial={reduced ? false : { clipPath: "inset(0% 0% 100% 0%)" }}
              animate={show ? { clipPath: "inset(0% 0% 0% 0%)" } : undefined}
              transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
            >
              <span data-stripe="band" className="absolute top-0 block h-full origin-top" style={{ left: "46.33%", width: "13.6%", background: STRIPE_GOLD, transform: `skewX(${STRIPE_SKEW}deg)` }} />
              <span data-stripe="line" className="absolute top-0 block h-full origin-top" style={{ left: "65.27%", width: "max(3px, 0.66%)", background: STRIPE_GOLD, transform: `skewX(${STRIPE_SKEW}deg)` }} />
            </motion.div>

            {statement.image && (
              <motion.div className="absolute" style={{ left: "-15.26%", top: "-0.49%", width: "117.93%", aspectRatio: "747 / 1024" }} {...rise(0.2, 24)}>
                <Image
                  src={statement.image}
                  alt={statement.word || "Our founder"}
                  fill
                  sizes="(min-width: 1200px) min(65vw, 1036px), min(118vw, 708px)"
                  quality={90}
                  className="object-contain object-top"
                />
              </motion.div>
            )}

            {/* Stacked only: the cut across the forearms melts into the black above the writing. */}
            <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-[16%] bg-gradient-to-b from-transparent to-black desktop:hidden" />
          </div>
        </div>

        {/* The writing */}
        {/* Stacked: a centred block under the centred figure. From 1200px: the right column, its first
            line clear of the fixed 82px navigation bar when the section's top meets the screen's. */}
        <div className="relative z-10 mx-auto flex w-full max-w-[720px] flex-col px-5 pb-20 pt-6 tablet:px-10 tablet:pt-8 desktop:mx-0 desktop:max-w-none desktop:justify-center desktop:py-24 desktop:pl-6 desktop:pr-10">
          {statement.eyebrow && (
            <motion.p className={LABEL} style={{ color: "var(--color-gold)" }} {...rise(0.25)}>
              {statement.eyebrow}
            </motion.p>
          )}

          <motion.h2
            className="mt-4 max-w-[640px] text-balance font-display text-[34px] font-normal leading-[1.08] tracking-[-0.04em] text-white tablet:mt-5 tablet:text-[48px] desktop:text-[clamp(40px,3.5vw,56px)]"
            {...rise(0.3)}
          >
            {goldRuns(statement.title).map((run, i) =>
              run.gold ? (
                <span key={i} style={{ color: "var(--color-gold)" }}>{run.text}</span>
              ) : (
                <span key={i}>{run.text}</span>
              ),
            )}
          </motion.h2>

          {statement.paragraph && (
            <motion.p className="mt-6 max-w-[540px] text-pretty font-inter text-[15px] leading-[1.65] text-white/60 tablet:text-[16px]" {...rise(0.38)}>
              {statement.paragraph}
            </motion.p>
          )}

          {(statement.cta.label || statement.secondary.label) && (
            <motion.div className="mt-9 flex flex-wrap items-center gap-x-8 gap-y-6" {...rise(0.46)}>
              {statement.cta.label && (
                <a
                  href={statement.cta.href}
                  className={`${LABEL} group inline-flex h-12 items-center gap-3 bg-[var(--color-gold)] px-7 text-black outline-none transition-colors duration-300 hover:bg-[var(--color-gold-light)] focus-visible:bg-[var(--color-gold-light)]`}
                >
                  {statement.cta.label}
                  <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" strokeWidth={1.75} aria-hidden="true" />
                </a>
              )}
              {statement.secondary.label && (
                <a
                  href={statement.secondary.href}
                  className={`${LABEL} hit-slop group inline-flex items-center gap-2 text-white/70 outline-none transition-colors duration-300 hover:text-[var(--color-gold-light)] focus-visible:text-[var(--color-gold-light)]`}
                >
                  {statement.secondary.label}
                  <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1" strokeWidth={1.75} aria-hidden="true" />
                </a>
              )}
            </motion.div>
          )}

          {statement.stats.length > 0 && (
            <motion.dl
              className="mt-10 grid w-full border tablet:mt-12 desktop:max-w-[560px]"
              style={{ gridTemplateColumns: `repeat(${statement.stats.length}, minmax(0, 1fr))`, borderColor: CARD_BORDER, background: CARD_BG }}
              {...rise(0.54)}
            >
              {statement.stats.map((stat, i) => {
                const [figure, sign] = splitFigure(stat.value);
                return (
                  <div key={i} className="flex min-w-0 flex-col-reverse justify-end gap-2.5 px-3.5 py-5 tablet:px-6 tablet:py-6" style={i > 0 ? { borderLeft: DIVIDER } : undefined}>
                    <dt className={LABEL} style={{ color: "var(--color-gold)" }}>{stat.label}</dt>
                    <dd className="font-display text-[28px] font-normal leading-none tracking-[-0.04em] text-white tablet:text-[36px] desktop:text-[clamp(32px,2.6vw,44px)]">
                      {figure}
                      {sign && <span style={{ color: "var(--color-gold)" }}>{sign}</span>}
                    </dd>
                  </div>
                );
              })}
            </motion.dl>
          )}
        </div>
      </div>
    </section>
  );
}

export default StatementSection;
