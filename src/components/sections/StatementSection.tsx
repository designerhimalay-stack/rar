"use client";

import { useRef } from "react";
import Image from "next/image";
import { Playfair_Display } from "next/font/google";
import { motion, useInView, useReducedMotion, useScroll, useSpring, useTransform, type Transition } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { useSiteContent } from "@/lib/cms/context";
import { goldRuns } from "@/lib/cms/schema";
import { CONTENT_MAX } from "@/lib/design";

/* ------------------------------------------------------------------------------------------------
 * StatementSection: the profile.
 *
 * Rebuilt on 2026-12-19 to the client's reference (docs/client-feedback/2026-12-19-plan.md, §7):
 * the portrait on the left, smaller and zoomed out so the whole figure shows, in front of two gold
 * diagonal stripes; on the right a serif heading with its key words in gold, a paragraph, a gold
 * "Speak with Riyaz" button and a box of figures (RERA certified, years, customers).
 *
 * Every word, the portrait and the figures come from the content document (statement.*); words of
 * the title between *asterisks* are set in gold.
 *
 * Motion: the stripes draw down from the top, the portrait rises in, the right column follows; while
 * the section is passed the stripes and the portrait drift apart a little. Reduced motion keeps the
 * layout and drops the movement.
 * ---------------------------------------------------------------------------------------------- */

const serif = Playfair_Display({ subsets: ["latin"], weight: ["600", "700"], variable: "--font-profile-serif", display: "swap" });
const SERIF = `var(--font-profile-serif), Georgia, serif`;

const SPRING: Transition = { type: "spring", stiffness: 75, damping: 21, mass: 1 };
const DRIFT_SPRING = { stiffness: 70, damping: 22, mass: 0.6 } as const;
const GOLD_BAND = "linear-gradient(180deg, #e6cf8f 0%, #d4af4f 45%, rgba(201,169,98,0) 100%)";

export function StatementSection() {
  const { statement } = useSiteContent();
  const reduced = useReducedMotion() ?? false;
  const sectionRef = useRef<HTMLElement>(null);
  const inView = useInView(sectionRef, { once: true, amount: 0.3 });
  const show = reduced || inView;

  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ["start end", "end start"] });
  const stripeDrift = useSpring(useTransform(scrollYProgress, [0, 1], [-50, 50]), DRIFT_SPRING);
  const portraitDrift = useSpring(useTransform(scrollYProgress, [0, 1], [24, -24]), DRIFT_SPRING);

  if (!statement.enabled) return null;

  const rise = (delay: number) => ({
    initial: { opacity: 0, y: 18 } as const,
    animate: show ? ({ opacity: 1, y: 0 } as const) : undefined,
    transition: { ...SPRING, delay },
  });

  return (
    <section ref={sectionRef} id="about" aria-label={statement.word || "About us"} className={`${serif.variable} relative w-full overflow-hidden bg-black text-[#f5f5f5]`}>
      <div className={`${CONTENT_MAX} grid grid-cols-1 items-center gap-6 px-5 pt-20 tablet:px-10 desktop:min-h-svh desktop:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] desktop:gap-14 desktop:pt-0`}>
        {/* portrait, in front of the gold stripes */}
        <div className="relative h-[58svh] min-h-[380px] tablet:h-[70svh] desktop:h-svh">
          <motion.div aria-hidden="true" className="pointer-events-none absolute inset-0" style={reduced ? undefined : { y: stripeDrift }}>
            {/* skew through framer-motion: a skew class would be overwritten by the scaleY transform */}
            <motion.span
              className="absolute left-[46%] top-[-8%] block h-[74%] w-[13%] min-w-[48px] origin-top"
              style={{ background: GOLD_BAND, skewX: -22 }}
              initial={{ scaleY: reduced ? 1 : 0 }}
              animate={show ? { scaleY: 1 } : undefined}
              transition={{ duration: 1.1, ease: [0.16, 1, 0.3, 1] }}
            />
            <motion.span
              className="absolute left-[64%] top-[-8%] block h-[62%] w-[3px] origin-top"
              style={{ background: GOLD_BAND, skewX: -22 }}
              initial={{ scaleY: reduced ? 1 : 0 }}
              animate={show ? { scaleY: 1 } : undefined}
              transition={{ duration: 1.1, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
            />
          </motion.div>
          {statement.image && (
            <motion.div className="absolute inset-x-0 bottom-0 flex h-[90%] justify-center desktop:h-[84%]" {...rise(0.15)}>
              <motion.div
                className="relative h-full"
                style={{
                  aspectRatio: "747 / 1024",
                  WebkitMaskImage: "linear-gradient(to bottom, #000 0%, #000 78%, transparent 100%)",
                  maskImage: "linear-gradient(to bottom, #000 0%, #000 78%, transparent 100%)",
                  ...(reduced ? {} : { y: portraitDrift }),
                }}
              >
                <Image src={statement.image} alt={statement.word || "Our founder"} fill sizes="(min-width: 1200px) 560px, 80vw" quality={90} className="object-contain object-bottom" />
              </motion.div>
            </motion.div>
          )}
        </div>

        {/* the writing */}
        <div className="relative z-10 flex flex-col gap-7 pb-20 tablet:gap-8 desktop:py-24">
          <motion.h2 className="max-w-[640px] text-balance text-[38px] font-bold leading-[1.04] tracking-[-0.01em] tablet:text-[52px] desktop:text-[clamp(52px,4.4vw,68px)]" style={{ fontFamily: SERIF }} {...rise(0.25)}>
            {goldRuns(statement.title).map((run, i) =>
              run.gold ? (
                <span key={i} style={{ color: "var(--color-gold)" }}>{run.text}</span>
              ) : (
                <span key={i}>{run.text}</span>
              ),
            )}
          </motion.h2>

          {statement.paragraph && (
            <motion.p className="max-w-[580px] text-pretty font-inter text-[15px] leading-[24px] text-white/75 tablet:text-[16px] tablet:leading-[26px]" {...rise(0.35)}>
              {statement.paragraph}
            </motion.p>
          )}

          <motion.div className="flex flex-wrap items-center gap-x-7 gap-y-4" {...rise(0.45)}>
            {statement.cta.label && (
              <a
                href={statement.cta.href}
                className="group inline-flex items-center gap-2.5 rounded-[12px] px-8 py-4 font-inter text-[15px] font-semibold text-black outline-none transition-[filter,box-shadow] duration-300 hover:brightness-110 hover:shadow-[0_0_28px_rgba(230,207,143,0.4)] focus-visible:shadow-[0_0_0_2px_#000,0_0_0_4px_var(--color-gold-light)]"
                style={{ background: "linear-gradient(180deg, var(--color-gold-light) 0%, var(--color-gold) 100%)" }}
              >
                {statement.cta.label}
                <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" strokeWidth={2} aria-hidden="true" />
              </a>
            )}
            {statement.secondary.label && (
              <a href={statement.secondary.href} className="font-inter text-[14px] text-white/60 outline-none transition-colors duration-300 hover:text-[color:var(--color-gold-light)] focus-visible:text-[color:var(--color-gold-light)]">
                {statement.secondary.label} →
              </a>
            )}
          </motion.div>

          {statement.stats.length > 0 && (
            <motion.dl
              className="grid max-w-[580px] grid-cols-3 gap-4 rounded-[18px] border bg-white/[0.02] px-5 py-5 tablet:gap-6 tablet:px-7 tablet:py-6"
              style={{ borderColor: "rgba(201,169,98,0.35)" }}
              {...rise(0.55)}
            >
              {statement.stats.map((stat, i) => (
                <div key={i} className="flex flex-col-reverse gap-1">
                  <dt className="font-inter text-[12px] leading-[16px] text-white/60 tablet:text-[13px]">{stat.label}</dt>
                  <dd className="text-[24px] font-bold leading-none tablet:text-[30px]" style={{ fontFamily: SERIF, color: "var(--color-gold)" }}>{stat.value}</dd>
                </div>
              ))}
            </motion.dl>
          )}
        </div>
      </div>
    </section>
  );
}

export default StatementSection;
