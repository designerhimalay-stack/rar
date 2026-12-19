"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { Bath, BedDouble, Check, Maximize } from "lucide-react";
import { FadeUp } from "@/components/motion/FadeUp";
import { TextReveal } from "@/components/motion/TextReveal";
import { useEnquiry } from "@/components/enquiry/EnquiryContext";
import { PhotoAlbum } from "@/components/ui/PhotoAlbum";
import { listingPrice } from "@/components/sections/PropertyCard";
import { categorySlug, isRemoteImage, pricePerSqft, sqftLabel, type Property } from "@/lib/cms/schema";
import { HEADING_PAGE, LABEL } from "@/lib/design";
import { enquiryForProperty } from "@/lib/content";

/* ------------------------------------------------------------------------------------------------
 * PropertyDetail: the page a property card opens (client feedback 1.9).
 *
 * Black and gold, like the listings it is opened from. A full-bleed cover (served at quality 90 so
 * it holds up edge to edge) with the name over it; then the album on the left (album transitions,
 * click to view full screen), the description, highlights and amenities; and on the right the facts
 * card: the price (no long-form figure under it), the key numbers, the RERA number and the
 * Trakheesi permit with its QR, and the two calls to action.
 * ---------------------------------------------------------------------------------------------- */

const GOLD = "var(--color-gold)";
const LINE = "rgba(255, 255, 255, 0.16)";
const EASE = [0.16, 1, 0.3, 1] as const;

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-baseline justify-between gap-4 border-b border-dashed py-3" style={{ borderColor: LINE }}>
      <span className={`${LABEL} text-white/55`}>{label}</span>
      <span className="text-right font-inter text-[15px] font-medium tracking-[-0.2px] text-white">{value}</span>
    </div>
  );
}

export function PropertyDetail({ property }: { property: Property }) {
  const enquiry = useEnquiry();
  const images = property.images.length ? property.images : ["/images/deals-feature.jpg"];
  const cover = images[0];
  const photos = images.map((src, i) => ({ src, alt: `${property.name}, photo ${i + 1}` }));
  const rent = property.listing === "Rent";
  const facts: [string, string][] = [
    ["Property type", property.type],
    ...(!rent ? [["Price per sq ft", `AED ${pricePerSqft(property).toLocaleString("en-US")}`] as [string, string]] : []),
    ["Status", property.status],
    ["Handover", property.handover],
    ...(property.developer ? [["Developer", property.developer] as [string, string]] : []),
    ...(property.unitsAvailable !== null ? [["Units available", String(property.unitsAvailable)] as [string, string]] : []),
  ];
  const specs = [
    property.bedrooms !== null ? { icon: BedDouble, value: property.bedrooms === 0 ? "Studio" : String(property.bedrooms), label: property.bedrooms === 0 ? "Layout" : "Bedrooms" } : null,
    property.bathrooms !== null ? { icon: Bath, value: String(property.bathrooms), label: "Bathrooms" } : null,
    { icon: Maximize, value: sqftLabel(property.areaSqft), label: "Built-up area" },
  ].filter((s): s is NonNullable<typeof s> => s !== null);

  return (
    <article className="w-full bg-black text-white">
      {/* cover */}
      <div className="relative h-[72svh] min-h-[500px] w-full overflow-hidden bg-black">
        <motion.div className="absolute inset-0" initial={{ scale: 1.08 }} animate={{ scale: 1 }} transition={{ duration: 2.4, ease: EASE }}>
          <Image src={cover} alt={property.name} fill priority quality={90} sizes="100vw" unoptimized={isRemoteImage(cover)} className="object-cover" />
        </motion.div>
        {/* bottom for the name, left for the logo in the nav */}
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/45 to-black/30" />
        <div className="absolute inset-0 bg-gradient-to-r from-black/55 via-transparent to-transparent" />
        <div className="absolute inset-x-0 bottom-0 mx-auto flex w-full max-w-[1600px] flex-col gap-4 px-5 pb-10 tablet:px-10 tablet:pb-14">
          <FadeUp onMount delay={0.2}>
            <Link href={`/properties/${categorySlug(property.category)}`} className={`${LABEL} hit-slop inline-flex items-center gap-2 py-1 text-white/70 outline-none transition-colors hover:text-white focus-visible:text-white`}>
              <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true" style={{ transform: "scaleX(-1)" }}><path d="M4 2l4 4-4 4" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" /></svg>
              All {property.category.toLowerCase()}
            </Link>
          </FadeUp>
          <p className={LABEL} style={{ color: "var(--color-gold-light)" }}>{property.type} · {property.community}{property.hotDeal ? <span className="glow-yellow"> · Hot deal</span> : null}</p>
          <TextReveal as="h1" preset="hero-heading" startOnMount delay={0.15} text={property.name} className={`text-white ${HEADING_PAGE}`} />
        </div>
      </div>

      {/* body */}
      <div className="mx-auto grid w-full max-w-[1600px] grid-cols-1 gap-12 px-5 py-14 tablet:px-10 desktop:grid-cols-[1fr_420px] desktop:gap-20 desktop:py-20">
        <div className="flex min-w-0 flex-col gap-12">
          <FadeUp>
            <PhotoAlbum photos={photos} aspect="aspect-[16/10]" sizes="(min-width: 1200px) 1000px, 100vw" />
          </FadeUp>
          <FadeUp>
            <p className="max-w-[720px] font-inter text-[18px] font-medium leading-[1.6] tracking-[-0.2px] text-white/85">{property.description}</p>
          </FadeUp>
          {property.highlights.length > 0 && (
            <FadeUp delay={0.1}>
              <div className="flex flex-col gap-4">
                <p className={LABEL} style={{ color: GOLD }}>Highlights</p>
                <ul className="grid grid-cols-1 gap-x-10 tablet:grid-cols-2">
                  {property.highlights.map((h) => (
                    <li key={h} className="flex items-center gap-3 border-b border-dashed py-3 font-inter text-[15px] font-medium tracking-[-0.2px] text-white" style={{ borderColor: LINE }}>
                      <span aria-hidden="true" className="block h-1.5 w-1.5 shrink-0 rounded-full" style={{ backgroundColor: GOLD }} />
                      {h}
                    </li>
                  ))}
                </ul>
              </div>
            </FadeUp>
          )}
          {!!property.amenities?.length && (
            <FadeUp delay={0.1}>
              <div className="flex flex-col gap-4">
                <p className={LABEL} style={{ color: GOLD }}>Amenities</p>
                <ul className="flex flex-wrap gap-2">
                  {property.amenities.map((a) => (
                    <li key={a} className="flex items-center gap-2 rounded-full border px-4 py-2 font-inter text-[13px] font-medium text-white/85" style={{ borderColor: "rgba(201,169,98,0.35)" }}>
                      <Check aria-hidden className="h-3.5 w-3.5" strokeWidth={2} style={{ color: GOLD }} />
                      {a}
                    </li>
                  ))}
                </ul>
              </div>
            </FadeUp>
          )}
        </div>

        {/* facts + actions */}
        <FadeUp delay={0.1} className="desktop:sticky desktop:top-24 desktop:self-start">
          <div className="flex flex-col gap-6 border border-dashed bg-white/[0.02] p-6 tablet:p-8" style={{ borderColor: "rgba(201,169,98,0.4)" }}>
            <div className="flex flex-col gap-1">
              <p className={LABEL} style={{ color: GOLD }}>{rent ? "Annual rent" : property.status === "Off-plan" ? "From" : "Asking"}</p>
              <p className="font-display text-[40px] font-normal leading-none tracking-[-0.02em] text-white">{listingPrice(property)}</p>
            </div>

            <ul className="grid grid-cols-3 border-y border-dashed py-4" style={{ borderColor: LINE }}>
              {specs.map(({ icon: Icon, value, label }) => (
                <li key={label} className="flex flex-col items-start gap-2">
                  <Icon aria-hidden className="h-5 w-5" strokeWidth={1.5} style={{ color: GOLD }} />
                  <span className="font-inter text-[15px] font-semibold text-white">{value}</span>
                  <span className={`${LABEL} text-white/50`}>{label}</span>
                </li>
              ))}
            </ul>

            <div className="flex flex-col">
              {facts.map(([label, value]) => (
                <Fact key={label} label={label} value={value} />
              ))}
              <Fact label="RERA number" value={property.reraNumber?.trim() || "Available on request"} />
              <Fact label="Trakheesi permit" value={property.permitNumber?.trim() || "Available on request"} />
            </div>

            {property.permitQr && (
              <div className="flex items-center gap-4">
                <span className="relative block h-24 w-24 shrink-0 overflow-hidden bg-white p-1.5">
                  <Image src={property.permitQr} alt={`Trakheesi permit QR code${property.permitNumber ? ` for permit ${property.permitNumber}` : ""}`} fill sizes="96px" unoptimized={isRemoteImage(property.permitQr)} className="object-contain" />
                </span>
                <p className="font-inter text-[12px] font-medium leading-[17px] text-white/60">Scan to verify this listing&rsquo;s advertising permit with the Dubai Land Department.</p>
              </div>
            )}

            <div className="flex flex-col gap-3">
              <Link href="/#hot-deals" className={`${LABEL} flex h-12 items-center justify-center bg-[var(--color-gold)] text-black outline-none transition-colors hover:bg-[var(--color-gold-light)] focus-visible:bg-[var(--color-gold-light)]`}>
                Book a viewing
              </Link>
              <button type="button" onClick={() => enquiry.open(enquiryForProperty(property))} className={`${LABEL} flex h-12 cursor-pointer items-center justify-center border text-white outline-none transition-colors hover:border-[var(--color-gold)] hover:text-[var(--color-gold-light)] focus-visible:border-[var(--color-gold)]`} style={{ borderColor: "rgba(255,255,255,0.3)" }}>
                Enquire about this property
              </button>
            </div>
          </div>
        </FadeUp>
      </div>
    </article>
  );
}

export default PropertyDetail;
