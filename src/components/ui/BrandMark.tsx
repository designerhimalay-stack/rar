"use client";

import Image from "next/image";
import { cn } from "@/lib/utils";
import { isRemoteImage } from "@/lib/cms/schema";

/* ------------------------------------------------------------------------------------------------
 * BrandMark: the RAR logo.
 *
 * The client's logo (brand.logo; seeded with the one from rarproperties.ae: a gold house with the
 * RR monogram, RAR PROPERTIES in thin white capitals) is shown as-is. Its lettering is white, so it
 * belongs on the dark menu bar. The box is tall enough for that thin lettering to stay legible.
 * If the logo is removed in the admin, a typeset stand-in (a gold R in a dotted ring, then RAR in
 * gold and PROPERTIES in white) takes its place.
 * ---------------------------------------------------------------------------------------------- */

export function BrandMark({ logo, size = "md", className }: { logo?: string | null; size?: "md" | "lg"; className?: string }) {
  const large = size === "lg";
  if (logo) {
    return (
      <span className={cn("relative block", large ? "h-20 w-[200px]" : "h-12 w-[124px] tablet:h-[58px] tablet:w-[150px]", className)}>
        <Image src={logo} alt="RAR Properties" fill sizes="200px" unoptimized={isRemoteImage(logo)} className="object-contain object-left" priority />
      </span>
    );
  }
  return (
    <span className={cn("flex items-center", large ? "gap-3.5" : "gap-2.5", className)}>
      <span
        aria-hidden="true"
        className={cn("flex shrink-0 items-center justify-center rounded-full border border-dotted font-display font-semibold leading-none", large ? "h-14 w-14 border-2 text-[26px]" : "h-9 w-9 text-[17px] tablet:h-10 tablet:w-10 tablet:text-[19px]")}
        style={{ borderColor: "var(--color-gold)", color: "var(--color-gold)" }}
      >
        R
      </span>
      <span className={cn("whitespace-nowrap font-inter font-medium uppercase leading-none", large ? "text-[20px] tracking-[0.22em]" : "text-[13px] tracking-[0.2em] tablet:text-[14px]")}>
        <span className="font-semibold" style={{ color: "var(--color-gold)" }}>RAR</span> <span className="text-white">Properties</span>
      </span>
    </span>
  );
}

/** The mark alone (brand.mark: the house and RR monogram), for small places such as the service cards. */
export function BrandSymbol({ mark, className }: { mark?: string | null; className?: string }) {
  if (mark) {
    return (
      <span className={cn("relative block h-14 w-14", className)}>
        <Image src={mark} alt="" fill sizes="56px" unoptimized={isRemoteImage(mark)} className="object-contain object-left" />
      </span>
    );
  }
  return (
    <span
      aria-hidden="true"
      className={cn("flex h-10 w-10 items-center justify-center rounded-full border border-dotted font-display text-[19px] font-semibold leading-none", className)}
      style={{ borderColor: "var(--color-gold)", color: "var(--color-gold)" }}
    >
      R
    </span>
  );
}

export default BrandMark;
