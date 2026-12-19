"use client";

import Image from "next/image";
import Link from "next/link";
import { Bath, BedDouble, Maximize } from "lucide-react";
import { cn } from "@/lib/utils";
import { isRemoteImage, priceLabel, sqftLabel, type Property } from "@/lib/cms/schema";

/* ------------------------------------------------------------------------------------------------
 * PropertyCard: the property advert, wherever one appears (client feedback 1.7).
 *
 * Every card has the same structure, whatever the category or how many are in the row: a picture of
 * a fixed height (so a portrait photo and a landscape one read as the same card), the status (and a
 * Hot deal / For rent flag) over it, then the details, always visible:
 *
 *   [ picture · status · hot deal ]
 *   name                       price
 *   PROPERTY TYPE · community
 *   ──────────────────────────────
 *   [bed] 2   [bath] 3   [size] 1,450 sq ft
 *
 * Bedrooms are left out for a property that is not a home (bedrooms = null). The whole card links
 * to the property's page; hovering lifts the gold hairline and eases the picture in a little.
 * `tone="dark"` is the black-and-gold listings page.
 * ---------------------------------------------------------------------------------------------- */

/** Picture height as a share of the card's width (the marquee face's 260:300 proportion). */
export const IMAGE_RATIO = 300 / 260;
/** The details block under the picture: fixed, so every card is the same height. */
export const INFO_HEIGHT = 124;
export const INFO_HEIGHT_COMPACT = 118;

const LABEL = "font-inter text-[10px] font-medium uppercase leading-[14px] tracking-[0.4px]";

/** "AED 2.95M", or "AED 135K / yr" for a letting. */
export const listingPrice = (p: Property) => `${priceLabel(p.priceAed)}${p.listing === "Rent" ? " / yr" : ""}`;

export function PropertyCard({ property, sizes, radius = 4, infoHeight = INFO_HEIGHT, layout = "slot", tone = "light" }: { property: Property; sizes: string; radius?: number; infoHeight?: number; layout?: "slot" | "grid"; tone?: "light" | "dark" }) {
  const dark = tone === "dark";
  const line = dark ? "rgba(255, 255, 255, 0.14)" : "rgba(0, 0, 0, 0.12)";
  const muted = dark ? "text-white/55" : "text-ink/55";
  const cover = property.images[0] ?? "/images/deals-feature.jpg";
  const beds = property.bedrooms === null ? null : property.bedrooms === 0 ? "Studio" : String(property.bedrooms);
  const specs = [
    beds !== null ? { icon: BedDouble, value: beds, label: property.bedrooms === 0 ? "Studio" : `${beds} bedrooms` } : null,
    property.bathrooms !== null ? { icon: Bath, value: String(property.bathrooms), label: `${property.bathrooms} bathrooms` } : null,
    { icon: Maximize, value: sqftLabel(property.areaSqft), label: `Built-up area ${sqftLabel(property.areaSqft)}` },
  ].filter((s): s is NonNullable<typeof s> => s !== null);

  return (
    <Link
      href={`/property/${property.slug}`}
      className={cn(
        "group flex flex-col overflow-hidden border outline-none transition-colors duration-500",
        dark ? "bg-[#0c0c0c] hover:border-[var(--color-gold)] focus-visible:border-[var(--color-gold)]" : "bg-white hover:border-[var(--color-gold-ink)] focus-visible:border-[var(--color-gold-ink)]",
        layout === "grid" ? "relative w-full" : "absolute inset-0",
      )}
      style={{ borderColor: line, borderRadius: radius }}
      aria-label={`${property.name}, ${property.type} in ${property.community}: ${listingPrice(property)}, ${specs.map((s) => s.label).join(", ")}`}
    >
      {/* picture: fixed box, so every card matches whatever the photo's shape */}
      <span className={cn("relative block w-full overflow-hidden", layout === "grid" ? "aspect-[26/30] tablet:aspect-[4/3.6]" : "flex-1")}>
        <Image src={cover} alt="" fill sizes={sizes} unoptimized={isRemoteImage(cover)} className="object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.05]" draggable={false} />
        <span className="absolute left-3 top-3 flex gap-1.5">
          <span className={cn(LABEL, "bg-white/90 px-2 py-1 text-ink backdrop-blur-sm")}>{property.listing === "Rent" ? "For rent" : property.status}</span>
          {property.hotDeal && <span className={cn(LABEL, "glow-yellow bg-black/75 px-2 py-1 backdrop-blur-sm")}>Hot deal</span>}
        </span>
      </span>

      {/* details: always on, fixed height, so the row stays even */}
      <span className="flex shrink-0 flex-col justify-center gap-1.5 px-4" style={{ height: infoHeight }}>
        <span className="flex items-baseline justify-between gap-3">
          <span className={cn("truncate font-display text-[17px] font-normal leading-[1.15] tracking-[-0.01em]", dark ? "text-white" : "text-ink")}>{property.name}</span>
          <span className="shrink-0 font-inter text-[14px] font-semibold leading-none tracking-[-0.2px]" style={{ color: dark ? "var(--color-gold-light)" : "var(--color-gold-ink)" }}>{listingPrice(property)}</span>
        </span>
        <span className={cn(LABEL, "truncate", muted)}>
          <span style={{ color: dark ? "var(--color-gold)" : "var(--color-gold-ink)" }}>{property.type}</span> · {property.community}
        </span>
        <span className="my-1 block h-px w-full shrink-0" style={{ backgroundColor: line }} />
        <span className="flex items-center gap-4" aria-hidden="true">
          {specs.map(({ icon: Icon, value, label }) => (
            <span key={label} className={cn("flex min-w-0 items-center gap-1.5 font-inter text-[12px] font-medium leading-none", dark ? "text-white/80" : "text-ink/80")}>
              <Icon className="h-[15px] w-[15px] shrink-0" strokeWidth={1.5} style={{ color: dark ? "var(--color-gold)" : "var(--color-gold-ink)" }} />
              <span className="truncate">{value}</span>
            </span>
          ))}
        </span>
      </span>
    </Link>
  );
}

export default PropertyCard;
