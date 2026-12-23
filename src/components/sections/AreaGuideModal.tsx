"use client";

import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, ArrowUpRight, X } from "lucide-react";
import { LABEL } from "@/lib/design";
import { enquiryForArea } from "@/lib/content";
import { AREA_GUIDE_FIELDS, areaHref, isRemoteImage, type Area } from "@/lib/cms/schema";
import { useEnquiry } from "@/components/enquiry/EnquiryContext";

/* ------------------------------------------------------------------------------------------------
 * AreaGuideModal: the pop-up an area opens in "Areas and Communities" (email of 2026-12-21, Â§7).
 *
 * The area's photo and name, then the client's seven headings (Lifestyle, Community, Close by,
 * Getting around, Leisure, Best suited for, Worth knowing) as rows, then "View properties"
 * (the listings filtered to it) and Enquire. Cream and ink, like the section it opens from.
 *
 * Rendered through a portal to <body>. Closes on the X, a backdrop click or Escape; focus moves into
 * the panel on open and back to the photo on close. The panel scrolls on its own when it is taller
 * than the screen (data-lenis-prevent keeps the page's smooth scroll out of it). Render it inside an
 * `AnimatePresence` so the exit plays.
 * ---------------------------------------------------------------------------------------------- */

const EASE = [0.16, 1, 0.3, 1] as const;
const TRANSITION = { duration: 0.45, ease: EASE };
const INK = "var(--color-ink)";
const INK_SOFT = "var(--color-ink-2)";
const LINE = "rgba(79, 71, 66, 0.16)";

export function AreaGuideModal({ area, onClose }: { area: Area; onClose: () => void }) {
  const panelRef = useRef<HTMLDivElement>(null);
  const enquiry = useEnquiry();
  const rows = AREA_GUIDE_FIELDS.filter((f) => area.guide?.[f.key]?.trim());

  useEffect(() => {
    const onKey = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    panelRef.current?.focus({ preventScroll: true });
    return () => opener?.focus({ preventScroll: true });
  }, []);

  if (typeof document === "undefined") return null;

  return createPortal(
    <>
      <motion.div
        aria-hidden
        className="fixed inset-0 z-50 bg-black/55 backdrop-blur-[3px]"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={TRANSITION}
        onClick={onClose}
      />
      <motion.div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label={area.name}
        tabIndex={-1}
        data-lenis-prevent
        className="no-scrollbar fixed left-1/2 top-1/2 z-50 flex max-h-[92svh] w-[960px] max-w-[94vw] flex-col overflow-y-auto rounded-[20px] bg-cream outline-none tablet:h-[min(92svh,860px)] tablet:flex-row tablet:overflow-hidden"
        style={{ boxShadow: "0 30px 80px rgba(0,0,0,0.45)" }}
        initial={{ opacity: 0, scale: 0.96, x: "-50%", y: "-48%" }}
        animate={{ opacity: 1, scale: 1, x: "-50%", y: "-50%" }}
        exit={{ opacity: 0, scale: 0.97, x: "-50%", y: "-48%" }}
        transition={TRANSITION}
      >
        {/* photo, with the name over it */}
        <div className="relative aspect-[16/10] w-full shrink-0 overflow-hidden tablet:aspect-auto tablet:w-[38%]">
          <Image src={area.image} alt="" fill sizes="(min-width: 810px) 370px, 94vw" quality={90} unoptimized={isRemoteImage(area.image)} className="object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 flex flex-col gap-2 p-5 tablet:p-6">
            <p className={`${LABEL} tracking-[0.16em]`} style={{ color: "var(--color-gold-light)" }}>Area guide</p>
            <h3 className="font-display text-[32px] font-normal uppercase leading-[1] tracking-[-0.02em] text-white tablet:text-[38px]">{area.name}</h3>
          </div>
          {area.credit?.text && (
            <a href={area.credit.href} target="_blank" rel="noreferrer" className="absolute right-3 top-3 max-w-[70%] truncate rounded-full bg-black/40 px-2.5 py-1 font-inter text-[10px] text-white/75 backdrop-blur-sm tablet:hidden">
              {area.credit.text}
            </a>
          )}
        </div>

        {/* the guide */}
        <div className="flex min-w-0 flex-1 flex-col tablet:min-h-0">
          <button
            type="button"
            aria-label="Close"
            onClick={onClose}
            className="absolute right-3 top-3 z-[1] flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border bg-cream/90 outline-none transition-colors hover:border-[color:var(--color-gold-ink)] focus-visible:border-[color:var(--color-gold-ink)] tablet:right-4 tablet:top-4"
            style={{ borderColor: LINE, color: INK }}
          >
            <X className="h-4 w-4" strokeWidth={1.75} />
          </button>

          {/* the rows scroll on their own; the buttons stay in view under them */}
          <div data-lenis-prevent className="no-scrollbar flex-1 px-5 pt-5 tablet:min-h-0 tablet:overflow-y-auto tablet:px-8 tablet:pt-7">
          {rows.length > 0 ? (
            <dl className="flex flex-col">
              {rows.map((f, i) => (
                <motion.div
                  key={f.key}
                  className="grid grid-cols-1 gap-1 border-b py-3 last:border-b-0 tablet:grid-cols-[124px_1fr] tablet:gap-5"
                  style={{ borderColor: LINE }}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, ease: EASE, delay: 0.12 + i * 0.04 }}
                >
                  <dt className={`${LABEL} pt-[3px] tracking-[0.12em]`} style={{ color: "var(--color-gold-ink)" }}>{f.label}</dt>
                  <dd className="font-inter text-[15px] leading-[22px]" style={{ color: INK_SOFT }}>{area.guide![f.key]}</dd>
                </motion.div>
              ))}
            </dl>
          ) : (
            <p className="pr-10 font-inter text-[15px] leading-[23px]" style={{ color: INK_SOFT }}>
              Ask our team about living and investing in {area.name}.
            </p>
          )}
          </div>

          <div className="flex shrink-0 flex-col gap-3 border-t p-5 tablet:flex-row tablet:px-8 tablet:py-5" style={{ borderColor: LINE }}>
            <Link
              href={areaHref(area)}
              aria-label={`View properties in ${area.name}`}
              className="inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-[6px] px-5 font-inter text-[13px] font-semibold uppercase tracking-[0.06em] text-white outline-none transition-[filter] duration-300 hover:brightness-125"
              style={{ background: INK }}
            >
              View properties
              <ArrowUpRight aria-hidden className="h-4 w-4" strokeWidth={1.75} />
            </Link>
            <button
              type="button"
              onClick={() => {
                onClose();
                enquiry.open(enquiryForArea(area));
              }}
              className="inline-flex h-12 cursor-pointer items-center justify-center gap-2 rounded-[6px] px-6 font-inter text-[13px] font-semibold uppercase tracking-[0.06em] text-black outline-none transition-[filter] duration-300 hover:brightness-110"
              style={{ background: "linear-gradient(180deg, var(--color-gold-light) 0%, var(--color-gold) 100%)" }}
            >
              Enquire
              <ArrowRight aria-hidden className="h-4 w-4" strokeWidth={2} />
            </button>
          </div>
        </div>
      </motion.div>
    </>,
    document.body,
  );
}

export default AreaGuideModal;
