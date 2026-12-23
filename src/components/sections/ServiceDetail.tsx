"use client";

import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, ArrowUpRight, Check, Phone } from "lucide-react";
import { FadeUp } from "@/components/motion/FadeUp";
import { TextReveal } from "@/components/motion/TextReveal";
import { useEnquiry } from "@/components/enquiry/EnquiryContext";
import { useSiteContent } from "@/lib/cms/context";
import { isRemoteImage, serviceHref, serviceSlug, type ServiceItem } from "@/lib/cms/schema";
import { enquiryForService } from "@/lib/content";
import { HEADING_PAGE, LABEL } from "@/lib/design";

/* ------------------------------------------------------------------------------------------------
 * ServiceDetail: the page a service card opens, /services/<slug> (email of 2026-12-21, §5: "it
 * should open a dedicated section or page containing the relevant introduction and steps within
 * that service", with a suitable photo, and without the fees wording).
 *
 * Black and gold, like the property pages. The header pairs the title and the introduction with the
 * service's photo; under it, "What's included" as numbered steps joined by a gold line, beside a
 * card with the Enquire button and the phone number; then the other services.
 * ---------------------------------------------------------------------------------------------- */

const GOLD = "var(--color-gold)";
const LINE = "rgba(201,169,98,0.28)";
const EASE = [0.16, 1, 0.3, 1] as const;
const GOLD_FILL = "linear-gradient(180deg, var(--color-gold-light) 0%, var(--color-gold) 100%)";

export function ServiceDetail({ service }: { service: ServiceItem }) {
  const { services, contact } = useSiteContent();
  const enquiry = useEnquiry();
  const reduced = useReducedMotion() ?? false;
  const items = services.items;
  const index = items.findIndex((s) => serviceSlug(s) === serviceSlug(service));
  const others = items.filter((_, i) => i !== index);
  const intro = service.detail.description || service.description;
  const steps = service.detail.bullets;
  const ask = () => enquiry.open(enquiryForService({ title: service.title, category: service.category }));
  const tel = `tel:${contact.phone.replace(/[^\d+]/g, "")}`;

  return (
    <article className="w-full bg-black text-white">
      {/* header: title and introduction beside the photo */}
      <div className="mx-auto grid w-full max-w-[1600px] grid-cols-1 gap-10 px-5 pb-16 pt-[120px] tablet:px-10 tablet:pb-20 tablet:pt-[140px] desktop:grid-cols-[1.05fr_1fr] desktop:items-center desktop:gap-16 desktop:pb-24">
        <div className="flex flex-col items-start gap-6">
          <FadeUp onMount delay={0.1}>
            <Link href="/#services" className={`${LABEL} hit-slop inline-flex items-center gap-2 py-1 text-white/70 outline-none transition-colors hover:text-white focus-visible:text-white`}>
              <ArrowRight aria-hidden className="h-3.5 w-3.5 rotate-180" strokeWidth={1.75} />
              All services
            </Link>
          </FadeUp>
          <p className={LABEL} style={{ color: "var(--color-gold-light)" }}>
            {services.eyebrow || "Services"} · {String(index + 1).padStart(2, "0")} / {String(items.length).padStart(2, "0")}
          </p>
          <TextReveal as="h1" preset="hero-heading" startOnMount delay={0.15} text={service.title} className={`text-white ${HEADING_PAGE}`} />
          <FadeUp onMount delay={0.35}>
            <p className="max-w-[620px] text-pretty font-display text-[20px] font-normal leading-[1.45] tracking-[-0.01em] text-white/85 tablet:text-[24px]">{intro}</p>
          </FadeUp>
          <FadeUp onMount delay={0.45} className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={ask}
              className="inline-flex h-12 cursor-pointer items-center gap-2.5 rounded-[6px] px-6 font-inter text-[13px] font-semibold uppercase tracking-[0.06em] text-black outline-none transition-[filter,box-shadow] duration-300 hover:brightness-110 hover:shadow-[0_0_24px_rgba(230,207,143,0.45)]"
              style={{ background: GOLD_FILL }}
            >
              Enquire about this service
              <ArrowRight aria-hidden className="h-4 w-4" strokeWidth={2} />
            </button>
            <a href={tel} className="inline-flex h-12 items-center gap-2.5 rounded-[6px] border border-white/25 px-5 font-inter text-[13px] font-medium uppercase tracking-[0.06em] text-white outline-none transition-colors duration-300 hover:border-[color:var(--color-gold-light)] hover:text-[color:var(--color-gold-light)]">
              <Phone aria-hidden className="h-4 w-4" strokeWidth={1.75} />
              {contact.phone}
            </a>
          </FadeUp>
        </div>
        <motion.div
          className="relative aspect-[4/3] w-full overflow-hidden rounded-[14px] border desktop:aspect-[5/4]"
          style={{ borderColor: LINE }}
          initial={reduced ? false : { opacity: 0, scale: 1.04 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1.4, ease: EASE, delay: 0.1 }}
        >
          <Image src={service.image} alt={service.title} fill priority quality={90} sizes="(min-width: 1200px) 46vw, 100vw" unoptimized={isRemoteImage(service.image)} className="object-cover" />
          <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />
        </motion.div>
      </div>

      {/* what's included: the steps, joined by a gold line */}
      {steps.length > 0 && (
        <section aria-labelledby="included" className="border-t border-dashed" style={{ borderColor: "rgba(255,255,255,0.16)" }}>
          <div className="mx-auto grid w-full max-w-[1600px] grid-cols-1 gap-12 px-5 py-16 tablet:px-10 tablet:py-20 desktop:grid-cols-[1.05fr_1fr] desktop:gap-16 desktop:py-24">
            <div className="flex flex-col gap-8">
              <div className="flex flex-col gap-3">
                <p className={LABEL} style={{ color: GOLD }}>How it works</p>
                <h2 id="included" className="font-display text-[34px] font-normal uppercase leading-[1.05] tracking-[-0.02em] tablet:text-[48px]">What&rsquo;s included</h2>
              </div>
              <ol className="relative flex flex-col">
                <span aria-hidden className="absolute bottom-6 left-[19px] top-6 w-px" style={{ background: "linear-gradient(180deg, var(--color-gold) 0%, rgba(201,169,98,0.15) 100%)" }} />
                {steps.map((step, i) => (
                  <motion.li
                    key={`${i}-${step}`}
                    className="relative flex items-center gap-5 py-3"
                    initial={reduced ? false : { opacity: 0, x: -16 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true, amount: 0.6 }}
                    transition={{ duration: 0.7, ease: EASE, delay: i * 0.05 }}
                  >
                    <span className="relative z-[1] flex h-10 w-10 shrink-0 items-center justify-center rounded-full border bg-black font-inter text-[13px] font-semibold" style={{ borderColor: GOLD, color: "var(--color-gold-light)" }}>
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span className="flex-1 rounded-[12px] border bg-white/[0.03] px-5 py-4 font-inter text-[16px] font-medium leading-[22px] text-white/90 tablet:text-[17px]" style={{ borderColor: LINE }}>
                      {step}
                    </span>
                  </motion.li>
                ))}
              </ol>
            </div>

            {/* the call to action, held in view beside the steps on a wide screen */}
            <div className="desktop:pt-[104px]">
              <div className="flex flex-col gap-5 rounded-[16px] border p-6 tablet:p-8 desktop:sticky desktop:top-28" style={{ borderColor: LINE, background: "linear-gradient(160deg, rgba(255,255,255,0.06) 0%, rgba(255,255,255,0.015) 55%, rgba(201,169,98,0.06) 100%)" }}>
                <p className={LABEL} style={{ color: GOLD }}>Speak with our team</p>
                <p className="font-display text-[26px] font-normal leading-[1.2] tracking-[-0.01em] tablet:text-[30px]">Let&rsquo;s talk about {service.title.toLowerCase()}.</p>
                <p className="font-inter text-[15px] leading-[1.6] text-white/65">Tell us what you have in mind and we will come back to you with the next steps.</p>
                <div className="flex flex-col gap-3 pt-1 tablet:flex-row">
                  <button
                    type="button"
                    onClick={ask}
                    className="inline-flex h-12 flex-1 cursor-pointer items-center justify-center gap-2.5 rounded-[6px] px-6 font-inter text-[13px] font-semibold uppercase tracking-[0.06em] text-black outline-none transition-[filter] duration-300 hover:brightness-110"
                    style={{ background: GOLD_FILL }}
                  >
                    Enquire
                    <ArrowRight aria-hidden className="h-4 w-4" strokeWidth={2} />
                  </button>
                  <a
                    href={`https://wa.me/${contact.whatsapp.replace(/\D/g, "")}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-[6px] border border-white/25 px-5 font-inter text-[13px] font-medium uppercase tracking-[0.06em] text-white outline-none transition-colors duration-300 hover:border-[color:var(--color-gold-light)] hover:text-[color:var(--color-gold-light)]"
                  >
                    WhatsApp
                    <ArrowUpRight aria-hidden className="h-4 w-4" strokeWidth={1.75} />
                  </a>
                </div>
                <ul className="mt-2 flex flex-col gap-2 border-t border-dashed pt-5" style={{ borderColor: "rgba(255,255,255,0.16)" }}>
                  {["No obligation", "A specialist for your area and property type", "Answers within one working day"].map((t) => (
                    <li key={t} className="flex items-center gap-3 font-inter text-[14px] text-white/75">
                      <Check aria-hidden className="h-4 w-4 shrink-0" strokeWidth={2} style={{ color: GOLD }} />
                      {t}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* the other services */}
      {others.length > 0 && (
        <section aria-labelledby="more-services" className="border-t border-dashed" style={{ borderColor: "rgba(255,255,255,0.16)" }}>
          <div className="mx-auto flex w-full max-w-[1600px] flex-col gap-8 px-5 py-16 tablet:px-10 tablet:py-20">
            <h2 id="more-services" className={LABEL} style={{ color: GOLD }}>More services</h2>
            <ul className="grid grid-cols-1 gap-4 tablet:grid-cols-2 desktop:grid-cols-4">
              {others.map((s) => (
                <li key={serviceSlug(s)}>
                  <Link href={serviceHref(s)} className="group flex h-full items-center gap-4 rounded-[12px] border p-3 outline-none transition-colors duration-300 hover:border-[color:var(--color-gold)] focus-visible:border-[color:var(--color-gold)]" style={{ borderColor: LINE }}>
                    <span className="relative h-16 w-20 shrink-0 overflow-hidden rounded-[8px]">
                      <Image src={s.image} alt="" fill sizes="80px" unoptimized={isRemoteImage(s.image)} className="object-cover transition-transform duration-700 group-hover:scale-110" />
                    </span>
                    <span className="flex-1 font-display text-[18px] font-normal leading-[1.2] text-white">{s.title}</span>
                    <ArrowUpRight aria-hidden className="h-4 w-4 shrink-0 text-white/50 transition-colors duration-300 group-hover:text-[color:var(--color-gold-light)]" strokeWidth={1.75} />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}
    </article>
  );
}

export default ServiceDetail;
