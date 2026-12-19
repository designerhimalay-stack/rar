"use client";

import { Fragment, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { motion, useAnimationFrame, useMotionValue, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";
import { SITE_FOOTER } from "@/lib/content";
import { useSiteContent } from "@/lib/cms/context";
import { isRemoteImage, type Partner } from "@/lib/cms/schema";
import { RollLabel } from "@/components/ui/RollLabel";
import { SocialIcon } from "@/components/icons";
import { useEnquiry } from "@/components/enquiry/EnquiryContext";
import { CONTENT, LABEL } from "@/lib/design";

/* ------------------------------------------------------------------------------------------------
 * SiteFooter
 *
 * Built to the project reference's footer (measured 2026-09-19;
 * docs/research/components/site-footer.spec.md).
 *
 * - Dark block, 72px top padding (32 on phone). Centred line ("Let's make your next move count."),
 *   an optional italic part in the display face.
 * - A marquee link: [BUY • SELL • RENT • INVEST • DISCOVER][circle][every developer's logo or name]
 *   [circle] repeated, 16px apart, drifting left at 69.7px/s and easing down to 55.8px/s while
 *   hovered. The words are 64/64 on desktop (16/24 on phone), the circle 48px (20). The developers
 *   are the partners list from the admin (enabled, not archived).
 * - Contact columns: the office address linking to Google Maps with the opening hours, the phone and
 *   WhatsApp numbers, the email; their headings come from footer.labels.
 * - A bottom row above a 1px line: the social icons left, "Back to top" right.
 *
 * Copy changes from the client's feedback of 2026-12-19 (docs/client-feedback/2026-12-19-plan.md, §2).
 *
 * Colours mapped to ours: black, white, the gold accent for the circles; type in the site's faces.
 * ---------------------------------------------------------------------------------------------- */

/** Marquee speeds, px/s (source: 69.7 at rest, 55.8 hovered). */
const SPEED = 69.7;
const SPEED_HOVER = 55.8;
/** How quickly the speed eases between the two (per second). */
const SPEED_EASE = 6;
const GAP = 16;
const GOLD = "var(--color-gold)";

/** The source's 13x12 arrow inside the circles (`#svg-1130742374_178`). */
function ArrowNE({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 13 12" className={className} aria-hidden="true">
      <path d="M11 1.5v6.738h-.746v-5.47L2.522 10.5 2 9.953l7.707-7.707h-5.47V1.5H11Z" fill="currentColor" />
    </svg>
  );
}

/** The source's 24x24 arrow-up icon (`#svg146682300_245`). */
function ArrowUp({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" width="24" height="24" fill="none" className={className} aria-hidden="true">
      <path d="M12 5v15M7 9l4.293-4.293c.333-.333.5-.5.707-.5.207 0 .374.167.707.5L17 9" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/* ----------------------------------- marquee ------------------------------------------------- */

/** A developer in the marquee: the logo when one is set in the admin, else the name. */
function PartnerMark({ partner }: { partner: Partner }) {
  if (partner.logo) {
    return (
      <span className="relative block h-6 w-[90px] tablet:h-11 tablet:w-[170px]">
        <Image src={partner.logo} alt={partner.name} fill sizes="170px" unoptimized={isRemoteImage(partner.logo)} className="object-contain opacity-80" />
      </span>
    );
  }
  return <span className="font-display text-[14px] font-normal uppercase leading-[24px] text-white/45 tablet:text-[40px] tablet:leading-[48px] tablet:tracking-[-1px]">{partner.name}</span>;
}

/**
 * One period of the marquee: the words ("Buy • Sell • ...", bullets in gold), a gold circle, then
 * every developer we work with, gold dots between them, and the circle again before the loop.
 */
function MarqueeSet({ text, partners }: { text: string; partners: Partner[] }) {
  const words = text.split("•").map((w) => w.trim()).filter(Boolean);
  const circle = (key: string) => (
    <li key={key} className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-black tablet:h-12 tablet:w-12" style={{ backgroundColor: GOLD }}>
      <ArrowNE className="h-2 w-2 tablet:h-3 tablet:w-[13px]" />
    </li>
  );
  return (
    <>
      <li key="words" className="font-display text-[16px] font-normal uppercase leading-[24px] text-white tablet:text-[64px] tablet:leading-[64px] tablet:tracking-[-1.92px]">
        {words.map((w, i) => (
          <span key={i}>
            {i > 0 && <span className="px-[0.3em]" style={{ color: GOLD }}>•</span>}
            {w}
          </span>
        ))}
      </li>
      {circle("c1")}
      {partners.flatMap((p, i) => [
        <li key={`p${p.id}`} className="flex items-center"><PartnerMark partner={p} /></li>,
        i < partners.length - 1 ? <li key={`d${p.id}`} className="block h-1.5 w-1.5 shrink-0 rounded-full tablet:h-2 tablet:w-2" style={{ backgroundColor: GOLD }} /> : null,
      ])}
      {partners.length > 0 && circle("c2")}
    </>
  );
}

function Marquee({ text, partners, onClick }: { text: string; partners: Partner[]; onClick: () => void }) {
  const reduceMotion = useReducedMotion();
  const trackRef = useRef<HTMLUListElement>(null);
  const [period, setPeriod] = useState(0);
  const [copies, setCopies] = useState(3);
  const hovered = useRef(false);
  const speed = useRef(SPEED);
  const x = useMotionValue(0);
  // words + circle, then per developer its mark and a dot (the last one's dot is the closing circle)
  const perSet = 2 + partners.length * 2;

  // One period = every item of the first set plus its gap; enough copies to cover the width twice over.
  useEffect(() => {
    const track = trackRef.current;
    if (!track || !perSet) return;
    const measure = () => {
      const set = [...track.children].slice(0, perSet) as HTMLElement[];
      const p = set.reduce((w, el) => w + el.offsetWidth + GAP, 0);
      if (!p) return;
      setPeriod(p);
      setCopies(Math.max(2, Math.ceil((track.parentElement?.clientWidth ?? 1440) / p) + 1));
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(track.parentElement ?? track);
    return () => observer.disconnect();
  }, [perSet]);

  useAnimationFrame((_, delta) => {
    if (reduceMotion || !period) return;
    const dt = delta / 1000;
    const target = hovered.current ? SPEED_HOVER : SPEED;
    speed.current += (target - speed.current) * Math.min(1, dt * SPEED_EASE);
    let next = x.get() - speed.current * dt;
    if (next <= -period) next += period;
    x.set(next);
  });

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={text}
      className="group relative block h-11 w-full cursor-pointer overflow-hidden outline-none tablet:h-12"
      onMouseEnter={() => (hovered.current = true)}
      onMouseLeave={() => (hovered.current = false)}
    >
      <motion.ul ref={trackRef} className="absolute left-0 top-1/2 flex -translate-y-1/2 items-center whitespace-nowrap" style={{ x, gap: GAP }} aria-hidden="true">
        {Array.from({ length: copies }, (_, c) => (
          <Fragment key={c}>
            <MarqueeSet text={text} partners={partners} />
          </Fragment>
        ))}
      </motion.ul>
    </button>
  );
}



/* ----------------------------------- footer -------------------------------------------------- */

const LINK = "font-inter text-[14px] font-normal tracking-[-0.42px] text-white";

const GOLD_LABEL = `${LABEL} text-[var(--color-gold)]`;
/** Tall enough to tap without an invisible slop, which would overlap the link stacked under it. */
const CONTACT_LINK = "group inline-flex w-fit items-center gap-2 py-2.5 font-inter text-[16px] font-medium leading-[22px] tracking-[-0.32px] text-white outline-none transition-colors hover:text-[var(--color-gold-light)] focus-visible:text-[var(--color-gold-light)]";

export function SiteFooter() {
  const enquiry = useEnquiry();
  const { footer, contact: CONTACT, partners } = useSiteContent();
  const developers = partners.enabled ? partners.items.filter((p) => p.enabled && !p.archived) : [];
  const labels = { ...SITE_FOOTER.contact, ...footer.labels };
  const whatsappHref = `https://wa.me/${CONTACT.whatsapp.replace(/\D/g, "")}`;
  const telHref = `tel:${CONTACT.phone.replace(/[^\d+]/g, "")}`;
  return (
    <footer id="contact" data-anchor-offset="64" className="w-full overflow-hidden bg-black pt-8 text-white tablet:pt-[72px]" aria-label="Footer">
      <div className="flex w-full flex-col items-center gap-4 pb-12 tablet:gap-16 tablet:pb-20">
        <p className="px-5 text-center font-inter text-[13px] font-medium uppercase leading-5 tracking-[0.18em] tablet:text-[15px]">
          {footer.collab.text}
          {footer.collab.italic && <> <span className="font-display normal-case italic">{footer.collab.italic}</span></>}
        </p>
        <Marquee text={footer.marquee} partners={developers} onClick={() => enquiry.open()} />
      </div>

      {/* how to reach us: the details behind every call to action on the page */}
      <div className={`relative ${CONTENT} mb-8 grid grid-cols-1 gap-8 border-t border-dashed py-8 tablet:grid-cols-3 tablet:gap-6`} style={{ borderColor: "rgba(255, 255, 255, 0.22)" }}>
        <div className="flex flex-col gap-2">
          <p className={GOLD_LABEL}>{labels.visit}</p>
          {CONTACT.mapUrl ? (
            <a href={CONTACT.mapUrl} target="_blank" rel="noreferrer" className={cn(CONTACT_LINK, "py-1")}>
              <span>
                {/* the arrow stays with the last word, so it never wraps onto a line of its own */}
                {CONTACT.address.replace(/\s*\S+$/, "")}{" "}
                <span className="whitespace-nowrap">
                  {CONTACT.address.match(/\S+$/)?.[0]} <ArrowNE className="inline h-3 w-[13px] align-baseline" />
                </span>
              </span>
            </a>
          ) : (
            <p className="font-inter text-[16px] font-medium leading-[22px] tracking-[-0.32px] text-white">{CONTACT.address}</p>
          )}
          <p className="font-inter text-[13px] font-medium leading-[18px] text-white/55">{CONTACT.hours}</p>
          {CONTACT.rera && <p className="font-inter text-[13px] font-medium leading-[18px] text-white/55">RERA No. <span className="text-[var(--color-gold-light)]">{CONTACT.rera}</span></p>}
        </div>
        <div className="flex flex-col gap-2">
          <p className={GOLD_LABEL}>{labels.call}</p>
          <a href={telHref} className={CONTACT_LINK}>{CONTACT.phone}</a>
          <a href={whatsappHref} target="_blank" rel="noreferrer" className={CONTACT_LINK}>{CONTACT.whatsapp} <span className="text-[11px] uppercase tracking-[0.44px] text-white/55">WhatsApp</span></a>
        </div>
        <div className="flex flex-col gap-2">
          <p className={GOLD_LABEL}>{labels.email}</p>
          <a href={`mailto:${CONTACT.email}`} className={CONTACT_LINK}>{CONTACT.email}</a>
          <button type="button" onClick={() => enquiry.open()} className={cn(CONTACT_LINK, "cursor-pointer text-[var(--color-gold)]")}>{SITE_FOOTER.enquire} <ArrowNE className="h-3 w-[13px]" /></button>
        </div>
      </div>

      {/* Phone stacks these rows, so they are spaced far enough apart that the links' tap areas never overlap. */}
      <div className={`relative flex flex-col gap-8 py-6 tablet:flex-row tablet:items-center tablet:justify-between tablet:gap-4 ${CONTENT}`}>
        <span aria-hidden="true" className="absolute inset-x-0 top-0 h-px bg-white/10" />
        <p className="order-last font-inter text-[12px] font-medium leading-[16px] text-white/45 tablet:absolute tablet:left-1/2 tablet:top-1/2 tablet:order-none tablet:-translate-x-1/2 tablet:-translate-y-1/2">{footer.copyright}</p>
        <ul className="flex flex-wrap items-center gap-3">
          {CONTACT.socials.map((s) => (
            <li key={s.label}>
              <a
                href={s.href}
                target="_blank"
                rel="noreferrer"
                aria-label={s.label}
                title={s.label}
                className="flex h-11 w-11 items-center justify-center rounded-full border border-white/20 text-white/80 outline-none transition-colors duration-300 hover:border-[color:var(--color-gold)] hover:text-[color:var(--color-gold-light)] focus-visible:border-[color:var(--color-gold)] focus-visible:text-[color:var(--color-gold-light)]"
              >
                <SocialIcon name={s.name} className="h-[18px] w-[18px]" />
              </a>
            </li>
          ))}
        </ul>
        <a href="#top" className={cn("hit-slop group flex items-center gap-1 self-start outline-none tablet:self-auto", LINK)}>
          <RollLabel>{SITE_FOOTER.backToTop}</RollLabel>
          <span className="block h-6 w-6 overflow-hidden" aria-hidden="true">
            <span className="block transition-transform duration-300 ease-out group-hover:-translate-y-6 group-focus-visible:-translate-y-6">
              <ArrowUp />
              <ArrowUp />
            </span>
          </span>
        </a>
      </div>
    </footer>
  );
}

export default SiteFooter;
