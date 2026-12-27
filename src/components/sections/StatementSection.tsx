"use client";

import { useRef } from "react";
import Image from "next/image";
import { motion, useInView, useReducedMotion, type Transition } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { useSiteContent } from "@/lib/cms/context";
import { goldRuns } from "@/lib/cms/schema";
import { LABEL } from "@/lib/design";

/* ------------------------------------------------------------------------------------------------
 * StatementSection: the profile ("Our Story" in the menu, #about).
 *
 * Rebuilt on 2026-12-20 to the client's profile reference. The portrait follows the reference to the
 * pixel; the writing is set in the site's own type (Inter Display and Inter, gold eyebrow and
 * labels, the square gold button), not the reference's serif.
 *
 * The art (portrait + stripes) is laid out in a box with the reference's own proportions: the left
 * 603 x 609 px of its 1099 x 609 px section. The portrait was measured from the reference by
 * template-matching /project/riyaz.png into it (mean error 12/765): 117.93% of the box's width, its
 * top-left at (-15.26%, -0.49%), so the head sat at 14.8% of the height and the box's bottom edge cut
 * the figure across the forearms. Raised by 4% of the height on 2026-12-20 (client: "move the image
 * a bit up"): top-left now (-15.26%, -4.49%), head at about 10.8%.
 *
 * The stripes (client, 2026-12-20) start at the section's top edge, the bottom of the developers
 * ribbon above, and are a light, see-through gold that fades as it goes down rather than the
 * reference's solid gold. Placed against the portrait's own outline, measured from its alpha in the
 * same box units, leaning 22 degrees:
 * - wide band: 13.27% wide, 52.68%-65.95% along the top edge (moved 40px right on 2026-12-20 so
 *   more of it sits behind the head); it runs down into the hair, passes behind the head and shows
 *   again only as a sliver beside the jaw before the left shoulder covers it at about 62%;
 * - thin line: 0.66% (4px at a 609px box), 48.53% along the top edge, 21px outside the band; it
 *   passes behind the top of the head and comes out beside the face down to the shoulder.
 *
 * Size: the reference is a zoomed screenshot, so the art is not scaled up to the screen. From 1200px
 * the art box is at most 637 x 643 px and never taller than the screen less the navigation bar and
 * some air. Until 2026-12-22 the whole composition was capped at 1160px and centred, which left an
 * empty band on the right of a wide screen; the client asked for the writing to move into it (email
 * of 2026-12-21, §4), so the writing now takes all the width after the art, set larger, and the
 * eyebrow and the second link are gone from the content. If the writing needs more height the box
 * grows and the portrait shows a little more of the suit below the cut; head and stripes stay put.
 * Below 1200px the art stacks above the
 * writing, centred on the figure, at most 440px wide, and fades into the black where the writing
 * begins.
 *
 * The portrait file itself was cleaned the same day: the cut-out kept a thin white rim from its
 * original white background (edge pixels coloured 255,255,255 at partial opacity), which showed as
 * a pale outline round the hair, shoulders and hands on the black. The edge pixels now carry the
 * colour of the figure next to them; the outline's shape (alpha) is unchanged.
 *
 * Motion: the portrait rises in first, then the stripes wipe down behind it (so they are never seen
 * through a half-faded face), then the writing. Nothing drifts while scrolling, so the stripes never
 * slide off their marks behind the head. Reduced motion shows everything in place.
 * ---------------------------------------------------------------------------------------------- */

const SPRING: Transition = { type: "spring", stiffness: 75, damping: 21, mass: 1 };

/** The stripes: see-through gold, brightest at the ribbon and fading out down the section. */
const BAND_GOLD = "linear-gradient(180deg, rgba(230,207,143,0.34) 0%, rgba(212,175,79,0.2) 38%, rgba(201,169,98,0.08) 72%, rgba(201,169,98,0) 100%)";
const LINE_GOLD = "linear-gradient(180deg, rgba(230,207,143,0.55) 0%, rgba(212,175,79,0.3) 40%, rgba(201,169,98,0.1) 75%, rgba(201,169,98,0) 100%)";
const STRIPE_SKEW = -22;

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
    // Straight after the developers ribbon it rises into the ribbon's empty bottom padding (40px, 56px
    // from 810px), leaving 8px under the names' row, so the stripes start right below the ribbon
    // rather than after a dark gap. Only when the ribbon is there, so it never overlaps anything else.
    <section ref={sectionRef} id="about" data-anchor-offset="68" aria-label={statement.eyebrow || "Our story"} className="relative w-full scroll-mt-[68px] overflow-clip bg-black text-white [[data-partners-ribbon]+&]:-mt-8 tablet:[[data-partners-ribbon]+&]:-mt-12">
      {/* From 1200px (reworked on 2026-12-22, client's email of 2026-12-21, §4: "move the green-marked
          elements to the corner so there is no empty space"): the section spans the page (up to
          1600px). The art keeps its size, at most 643px tall and never taller than the screen less
          150px, after a margin (--lead) that leaves room for the shoulder the portrait reaches past
          its box; the writing takes the whole rest of the width, out to the right margin. */}
      <div
        className="grid grid-cols-1 desktop:mx-auto desktop:min-h-[var(--art-h)] desktop:w-full desktop:max-w-[1600px] desktop:grid-cols-[calc(var(--lead)+var(--art-w))_minmax(0,1fr)]"
        style={{ "--art-h": "min(643px, calc(100svh - 150px))", "--art-w": "calc(var(--art-h) * 603 / 609)", "--lead": "clamp(48px, 8vw, 150px)" } as React.CSSProperties}
      >
        {/* The art. Stacked: in flow, centred on the figure. From 1200px: the left column, after --lead. */}
        <div className="pointer-events-none relative w-full overflow-hidden desktop:overflow-visible">
          <div className="relative left-1/2 aspect-[603/609] w-[min(100%,440px)] -translate-x-[41.8%] desktop:absolute desktop:left-[var(--lead)] desktop:top-0 desktop:w-[var(--art-w)] desktop:translate-x-0">
            <motion.div
              aria-hidden="true"
              className="absolute inset-0"
              initial={reduced ? false : { clipPath: "inset(0% 0% 100% 0%)" }}
              animate={show ? { clipPath: "inset(0% 0% 0% 0%)" } : undefined}
              transition={{ duration: 1.1, delay: 0.55, ease: [0.16, 1, 0.3, 1] }}
            >
              <span data-stripe="band" className="absolute inset-y-0 block origin-top" style={{ left: "52.68%", width: "13.27%", background: BAND_GOLD, transform: `skewX(${STRIPE_SKEW}deg)` }} />
              <span data-stripe="line" className="absolute inset-y-0 block origin-top" style={{ left: "48.53%", width: "max(3px, 0.66%)", background: LINE_GOLD, transform: `skewX(${STRIPE_SKEW}deg)` }} />
            </motion.div>

            {statement.image && (
              <motion.div
                className="absolute"
                style={{ left: "-15.26%", top: "-4.49%", width: "117.93%", aspectRatio: "747 / 1024" }}
                initial={reduced ? false : { opacity: 0, y: 24 }}
                animate={show ? { opacity: 1, y: 0 } : undefined}
                transition={{ y: { ...SPRING, delay: 0.05 }, opacity: { duration: 0.45, delay: 0.05, ease: "easeOut" } }}
              >
                <Image
                  src={statement.image}
                  alt={statement.word || "Our founder"}
                  fill
                  sizes="(min-width: 1200px) min(65vw, 760px), min(118vw, 520px)"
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
        {/* Stacked: a centred block under the centred figure. From 1200px: the right column. */}
        <div className="relative z-10 mx-auto flex w-full max-w-[600px] flex-col px-5 pb-16 pt-4 tablet:px-10 tablet:pb-20 tablet:pt-6 desktop:mx-0 desktop:max-w-none desktop:justify-center desktop:py-14 desktop:pl-[clamp(24px,3vw,56px)] desktop:pr-[clamp(40px,5vw,96px)]">
          {statement.eyebrow && (
            <motion.p className={LABEL} style={{ color: "var(--color-gold)" }} {...rise(0.25)}>
              {statement.eyebrow}
            </motion.p>
          )}

          <motion.h2
            className={`max-w-[520px] text-balance font-display text-[30px] font-normal leading-[1.08] tracking-[-0.035em] text-white tablet:text-[38px] desktop:max-w-[760px] desktop:text-[clamp(40px,3.4vw,56px)] ${statement.eyebrow ? "mt-3 tablet:mt-4" : ""}`}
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
            <motion.p className="mt-5 max-w-[460px] text-pretty font-inter text-[15px] leading-[1.65] text-white/60 desktop:mt-6 desktop:max-w-[680px] desktop:text-[17px] desktop:text-white/65" {...rise(0.38)}>
              {statement.paragraph}
            </motion.p>
          )}

          {(statement.cta.label || statement.secondary.label) && (
            <motion.div className="mt-7 flex flex-wrap items-center gap-x-8 gap-y-6" {...rise(0.46)}>
              {statement.cta.label && (
                <a
                  href={statement.cta.href}
                  target={/^https?:\/\//i.test(statement.cta.href) ? "_blank" : undefined}
                  rel={/^https?:\/\//i.test(statement.cta.href) ? "noreferrer" : undefined}
                  className={`${LABEL} group inline-flex h-11 items-center gap-3 bg-[var(--color-gold)] px-6 text-black outline-none transition-colors duration-300 hover:bg-[var(--color-gold-light)] focus-visible:bg-[var(--color-gold-light)]`}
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
              className="mt-8 grid w-full border tablet:mt-9 desktop:max-w-[680px]"
              style={{ gridTemplateColumns: `repeat(${statement.stats.length}, minmax(0, 1fr))`, borderColor: CARD_BORDER, background: CARD_BG }}
              {...rise(0.54)}
            >
              {statement.stats.map((stat, i) => {
                const [figure, sign] = splitFigure(stat.value);
                return (
                  <div key={i} className="flex min-w-0 flex-col-reverse justify-end gap-2 px-3.5 py-4 tablet:px-5 tablet:py-5" style={i > 0 ? { borderLeft: DIVIDER } : undefined}>
                    <dt className={LABEL} style={{ color: "var(--color-gold)" }}>{stat.label}</dt>
                    <dd className="font-display text-[26px] font-normal leading-none tracking-[-0.04em] text-white tablet:text-[30px] desktop:text-[32px]">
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
