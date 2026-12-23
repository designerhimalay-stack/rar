"use client";

import { useRef, useState, useSyncExternalStore } from "react";
import Image from "next/image";
import Link from "next/link";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { BookVisit } from "@/components/sections/BookVisit";
import { ACCENT, Card, MUTED } from "@/components/sections/DealsPrimitives";
import { PhotoAlbum } from "@/components/ui/PhotoAlbum";
import { listingPrice } from "@/components/sections/PropertyCard";
import { useSiteContent } from "@/lib/cms/context";
import { findProperty, isRemoteImage, sqftLabel, type Property } from "@/lib/cms/schema";
import { LABEL } from "@/lib/design";

/* ------------------------------------------------------------------------------------------------
 * DealsCards
 *
 * The hot deal, as a bento in the card language of the project reference's process cards
 * (docs/research/components/process-cards.spec.md). After the client's feedback (§5):
 *
 *   row 1  [ photograph ....................... wide ] [ Book a private viewing: text, month, times ]
 *   row 2  [ the property in points ] [ slideshow of its photos, click to enlarge ...... wide ]
 *
 * The step numbers ("01", "02") are gone; the price card ("From AED … per sq ft", the ruler and
 * "Request the price list") is replaced by the property's details as points; the room row is
 * replaced by a slideshow (PhotoAlbum) that opens full screen on a click.
 * Phone: the cells become a swipe carousel with gold dots. Tablet: two columns. Desktop: three.
 * ---------------------------------------------------------------------------------------------- */

const PHONE_QUERY = "(max-width: 809px)";
function subscribeToPhone(onChange: () => void) {
  const mq = window.matchMedia(PHONE_QUERY);
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
}

/** The property, in points: what it is, where, its size and rooms, price, status and highlights. */
function DetailPoints({ property }: { property: Property }) {
  const points = [
    `${property.type} in ${property.community}`,
    property.bedrooms !== null ? (property.bedrooms === 0 ? "Studio layout" : `${property.bedrooms} bedrooms`) : null,
    property.bathrooms !== null ? `${property.bathrooms} bathrooms` : null,
    `${sqftLabel(property.areaSqft)} built-up area`,
    `${property.status === "Off-plan" ? "From" : "Asking"} ${listingPrice(property)}`,
    property.status === "Off-plan" ? `Off-plan, handover ${property.handover}` : "Ready to move in",
    property.developer ? `By ${property.developer}` : null,
    ...property.highlights,
  ].filter((p): p is string => !!p);
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <p className={LABEL} style={{ color: ACCENT }}>Property details</p>
        <h4 className="font-display text-[22px] font-normal leading-[1.15] text-white">{property.name}</h4>
      </div>
      <ul className="flex flex-col">
        {points.map((p) => (
          <li key={p} className="flex items-start gap-3 border-b border-dashed py-2.5 font-inter text-[14px] font-medium leading-[20px] text-white/85" style={{ borderColor: "rgba(255,255,255,0.14)" }}>
            <Check aria-hidden className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={2} style={{ color: ACCENT }} />
            {p}
          </li>
        ))}
      </ul>
      <Link href={`/property/${property.slug}`} className={cn(LABEL, "hit-slop group flex w-fit items-center gap-2 py-1 outline-none transition-colors hover:text-[var(--color-gold-light)] focus-visible:text-[var(--color-gold-light)]")} style={{ color: ACCENT }}>
        View the property
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-1"><path d="M2 7h9.5M8 3.5L11.5 7 8 10.5" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" /></svg>
      </Link>
    </div>
  );
}

export function DealsCards({ className }: { className?: string }) {
  const content = useSiteContent();
  const { deals } = content;
  const property = findProperty(content, deals.propertyId);
  const altFor = (src: string) => content.media.find((m) => m.src === src)?.alt ?? property?.name ?? "";
  const photo = deals.photoOverride ?? property?.images[0] ?? "/images/deals-feature.jpg";
  const slides = (deals.gallery ?? (property ? property.images.map((src) => ({ src, alt: altFor(src), title: property.name })) : [])).map((g) => ({ src: g.src, alt: g.alt || g.title }));
  const isPhone = useSyncExternalStore(subscribeToPhone, () => window.matchMedia(PHONE_QUERY).matches, () => false);
  const trackRef = useRef<HTMLDivElement>(null);
  const [page, setPage] = useState(0);
  const onScroll = () => {
    const el = trackRef.current;
    if (!el) return;
    const step = el.firstElementChild ? (el.firstElementChild as HTMLElement).offsetWidth + 12 : el.clientWidth;
    setPage(Math.round(el.scrollLeft / step));
  };
  const phoneCell = isPhone && "min-h-[440px] w-[84vw] shrink-0 snap-center p-5";
  const cells = [
    <Card key="photo" className={cn(isPhone ? phoneCell : "tablet:col-span-2")}>
      <div className="relative min-h-[256px] flex-1 overflow-hidden">
        <Image src={photo} alt={altFor(photo)} fill sizes="(min-width: 810px) 760px, 90vw" quality={90} unoptimized={isRemoteImage(photo)} className="object-cover" />
      </div>
    </Card>,
    <Card key="visit" className={cn(phoneCell)}>
      <BookVisit settings={deals.booking} visit={deals.visit} property={property ? `${property.name}, ${property.community}` : undefined} />
    </Card>,
    ...(property
      ? [
          <Card key="details" className={cn("justify-between", phoneCell)}>
            <DetailPoints property={property} />
          </Card>,
        ]
      : []),
    ...(slides.length
      ? [
          <Card key="slides" className={cn(isPhone ? phoneCell : "tablet:col-span-2", "justify-center gap-3")}>
            <PhotoAlbum photos={slides} aspect={isPhone ? "aspect-[4/3]" : "aspect-[16/10]"} autoplay={4500} thumbs={!isPhone} swipe={!isPhone} sizes="(min-width: 1200px) 760px, 90vw" />
            <p className="font-inter text-[12px] font-medium" style={{ color: MUTED }}>Click a photo to see it full screen.</p>
          </Card>,
        ]
      : []),
  ];

  if (isPhone) {
    return (
      <div className={cn("w-full", className)}>
        <div ref={trackRef} onScroll={onScroll} className="no-scrollbar -mx-5 flex snap-x snap-mandatory gap-3 overflow-x-auto px-5 pb-1">
          {cells}
        </div>
        <div className="mt-5 flex items-center justify-center gap-2" aria-hidden="true">
          {cells.map((_, i) => (
            <span key={i} className="h-1.5 rounded-full transition-all duration-300" style={{ width: i === page ? 20 : 6, backgroundColor: i === page ? ACCENT : "rgba(255,255,255,0.3)" }} />
          ))}
        </div>
      </div>
    );
  }

  return <div className={cn("mx-auto grid w-full max-w-[1236px] grid-cols-1 tablet:grid-cols-2 desktop:grid-cols-3", className)}>{cells}</div>;
}

export default DealsCards;
