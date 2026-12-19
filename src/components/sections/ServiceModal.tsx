"use client";

import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import { motion } from "framer-motion";
import { ArrowRight, Check, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { LABEL } from "@/lib/design";
import { SERVICE_DETAIL_CTA, enquiryForService } from "@/lib/content";
import { useEnquiry } from "@/components/enquiry/EnquiryContext";
import type { Service, ServiceDetail } from "@/types/content";

interface ServiceModalProps {
  /** The rail's services carry a category ("Buy", "Rent", ...), which picks the enquiry's starting choice. */
  service: Service & { category?: string };
  onClose: () => void;
}

const EASE = [0.16, 1, 0.3, 1] as const;
const TRANSITION = { duration: 0.45, ease: EASE };
const GOLD_LINE = "border-[color:rgba(201,169,98,0.28)]";

/**
 * Service detail pop-up, restyled on 2026-12-19 to the client's "opened card" reference: a dark,
 * slightly see-through panel with the photo on top in a rounded frame, the title in gold, the
 * description, "What's included" as numbered rounded rows with gold ticks, the summary, and a fees
 * row with a gold Enquire button.
 *
 * Rendered through a portal to <body> at z-50. Closes on the X, a backdrop click or Escape; focus
 * moves into the panel on open and back to the card on close. The panel scrolls on its own when it
 * is taller than the screen (data-lenis-prevent keeps the page's smooth scroll out of it).
 * Meant to be rendered inside an `AnimatePresence` so the exit animation plays.
 */
export function ServiceModal({ service, onClose }: ServiceModalProps) {
  const detail: ServiceDetail = service.detail ?? {
    title: service.title,
    hours: "",
    location: "",
    description: service.description,
    bullets: [],
    summary: "",
    price: "",
  };
  const panelRef = useRef<HTMLDivElement>(null);
  const enquiry = useEnquiry();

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
        aria-label={detail.title}
        tabIndex={-1}
        data-lenis-prevent
        className={cn(
          "no-scrollbar fixed left-1/2 top-1/2 z-50 flex max-h-[92svh] w-[520px] max-w-[94vw] flex-col gap-6 overflow-y-auto rounded-[22px] border p-4 text-white outline-none backdrop-blur-xl tablet:p-5",
          GOLD_LINE,
        )}
        style={{ background: "linear-gradient(180deg, rgba(14,13,11,0.88) 0%, rgba(8,8,7,0.92) 100%)", boxShadow: "0 30px 80px rgba(0,0,0,0.55)" }}
        initial={{ opacity: 0, scale: 0.96, x: "-50%", y: "-48%" }}
        animate={{ opacity: 1, scale: 1, x: "-50%", y: "-50%" }}
        exit={{ opacity: 0, scale: 0.97, x: "-50%", y: "-48%" }}
        transition={TRANSITION}
      >
        {/* photo */}
        <div className={cn("relative w-full shrink-0 overflow-hidden rounded-[16px] border", GOLD_LINE)} style={{ aspectRatio: "16 / 9" }}>
          <Image src={detail.image ?? service.image} alt={detail.title} fill sizes="(min-width: 640px) 520px, 94vw" quality={90} className="object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent" />
          <button
            type="button"
            aria-label="Close"
            onClick={onClose}
            className="absolute right-3 top-3 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-black/45 text-white outline-none backdrop-blur-md transition-colors hover:border-[color:var(--color-gold)] hover:text-[color:var(--color-gold-light)] focus-visible:border-[color:var(--color-gold)]"
          >
            <X className="h-4 w-4" strokeWidth={1.75} />
          </button>
        </div>

        <div className="flex flex-col gap-3 px-2">
          <h3 className="font-display text-[34px] font-normal leading-[1.05] tracking-[-0.01em] tablet:text-[38px]" style={{ color: "var(--color-gold-light)" }}>
            {detail.title}
          </h3>
          {detail.description && <p className="font-inter text-[15px] leading-[23px] text-white/75">{detail.description}</p>}
        </div>

        {detail.bullets.length > 0 && (
          <div className="flex flex-col gap-3 px-2">
            <p className={cn(LABEL, "tracking-[0.18em] text-white/55")}>What’s included</p>
            <ul className="flex flex-col gap-2.5">
              {detail.bullets.map((bullet, i) => (
                <li key={bullet} className={cn("flex items-center gap-4 rounded-[12px] border bg-white/[0.03] px-4 py-3", GOLD_LINE)}>
                  <span className={cn(LABEL, "w-5 shrink-0")} style={{ color: "var(--color-gold)" }}>{String(i + 1).padStart(2, "0")}</span>
                  <span className="flex-1 font-inter text-[14px] font-medium leading-[20px] text-white/90">{bullet}</span>
                  <Check className="h-4 w-4 shrink-0" strokeWidth={2} style={{ color: "var(--color-gold)" }} aria-hidden="true" />
                </li>
              ))}
            </ul>
          </div>
        )}

        {detail.summary && <p className="px-2 font-inter text-[13px] leading-[19px] text-white/55">{detail.summary}</p>}

        <div className={cn("flex items-center gap-4 rounded-[16px] border bg-white/[0.04] p-4 tablet:p-5", GOLD_LINE)}>
          <div className="flex min-w-0 flex-1 flex-col gap-1.5">
            <p className={cn(LABEL, "tracking-[0.18em] text-white/55")}>Fees</p>
            <p className="font-inter text-[15px] font-semibold leading-[20px] text-white">{detail.price || "On request"}</p>
          </div>
          <button
            type="button"
            onClick={() => {
              onClose();
              enquiry.open(enquiryForService({ title: detail.title, category: service.category }));
            }}
            className="flex shrink-0 cursor-pointer items-center gap-2 rounded-full px-6 py-3.5 font-inter text-[14px] font-semibold text-black outline-none transition-[filter,box-shadow] duration-300 hover:brightness-110 hover:shadow-[0_0_24px_rgba(230,207,143,0.45)] focus-visible:shadow-[0_0_0_2px_#000,0_0_0_4px_var(--color-gold-light)]"
            style={{ background: "linear-gradient(180deg, var(--color-gold-light) 0%, var(--color-gold) 100%)" }}
          >
            {SERVICE_DETAIL_CTA.label}
            <ArrowRight className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
          </button>
        </div>
      </motion.div>
    </>,
    document.body,
  );
}

export default ServiceModal;
