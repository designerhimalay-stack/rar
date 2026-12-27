"use client";

import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { TextReveal } from "@/components/motion/TextReveal";
import { useSiteContent } from "@/lib/cms/context";
import { isRemoteImage, typeHref, type SpaceTile } from "@/lib/cms/schema";
import { cn } from "@/lib/utils";
import { LABEL } from "@/lib/design";

/**
 * Content of the black panel after the hero: "Spaces for every purpose".
 *
 * Updated per client feedback (RAR_Website_Feedback_Reworded.docx):
 * - Pure black background with gold & white luxury accents
 * - Uses the 11 dedicated high-res category photos supplied by the client
 * - Significantly larger tiles arranged in a full-width balanced grid (3x2 for the 6 Residential
 *   categories; 3+2 full-span rows for the 5 Commercial & Industrial categories) so the section
 *   fills the screen cleanly with no wasted whitespace.
 */

const EASE = [0.16, 1, 0.3, 1] as const;

function Tile({
  tile,
  index,
  reduced,
  wideOnDesktop = false,
}: {
  tile: SpaceTile;
  index: number;
  reduced: boolean;
  wideOnDesktop?: boolean;
}) {
  return (
    <motion.li
      initial={reduced ? false : { opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.85, ease: EASE, delay: Math.min(index, 8) * 0.05 }}
      className={cn("min-w-0", wideOnDesktop ? "desktop:col-span-3" : "desktop:col-span-2")}
    >
      <Link
        href={typeHref(tile.type)}
        className={cn(
          "group relative flex w-full flex-col justify-end overflow-hidden rounded-[10px] border border-white/12 bg-[#0c0c0c] outline-none transition-[border-color,box-shadow] duration-500 hover:border-[color:var(--color-gold)]/70 hover:shadow-[0_14px_40px_rgba(0,0,0,0.65)] focus-visible:border-[color:var(--color-gold)]",
          wideOnDesktop
            ? "aspect-[16/10] tablet:aspect-[16/9] desktop:h-[290px] desktop:aspect-auto"
            : "aspect-[16/10] tablet:aspect-[16/10] desktop:h-[290px] desktop:aspect-auto",
        )}
      >
        <Image
          src={tile.image}
          alt={tile.label}
          fill
          sizes={wideOnDesktop ? "(min-width: 1200px) 48vw, (min-width: 810px) 48vw, 100vw" : "(min-width: 1200px) 32vw, (min-width: 810px) 48vw, 100vw"}
          unoptimized={isRemoteImage(tile.image)}
          className="object-cover transition-transform duration-[950ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.06] group-focus-visible:scale-[1.06]"
        />
        <span
          aria-hidden
          className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-black/5 transition-opacity duration-500 group-hover:opacity-95"
        />
        <span className="relative flex items-end justify-between gap-4 p-5 tablet:p-6">
          <span className="font-display text-[18px] font-normal leading-[1.2] tracking-[-0.01em] text-white tablet:text-[21px] desktop:text-[22px]">
            {tile.label}
          </span>
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/35 bg-black/35 text-white backdrop-blur-sm transition-[background-color,border-color,color,transform] duration-300 group-hover:scale-105 group-hover:border-[color:var(--color-gold)] group-hover:bg-[color:var(--color-gold)] group-hover:text-black">
            <ArrowUpRight aria-hidden className="h-4 w-4" strokeWidth={1.85} />
          </span>
        </span>
      </Link>
    </motion.li>
  );
}

export function CategoryPanelContent() {
  const { categories } = useSiteContent();
  const reduced = useReducedMotion() ?? false;
  const tiles = categories.tiles ?? [];
  const groups = [...new Set(tiles.map((t) => t.group))].map((name) => ({
    name,
    tiles: tiles.filter((t) => t.group === name),
  }));

  return (
    <div className="flex w-full flex-col items-start gap-10 pb-8 tablet:gap-12 tablet:pb-12">
      <div className="flex max-w-full flex-col items-start gap-4 tablet:max-w-[calc(50%-10px)]">
        <p
          className="font-inter text-[11px] font-medium uppercase leading-[14px] tracking-[0.14em]"
          style={{ color: "var(--color-gold-light)" }}
        >
          {categories.eyebrow}
        </p>
        <TextReveal
          as="h2"
          text={categories.heading}
          className="font-display text-[34px] font-normal uppercase leading-[1.08] tracking-[-0.02em] text-white tablet:text-[54px] tablet:leading-[58px]"
        />
      </div>

      <div className="flex w-full flex-col gap-10 tablet:gap-12">
        {groups.map((g) => {
          const isFive = g.tiles.length === 5;
          return (
            <section key={g.name} aria-label={g.name} className="flex w-full flex-col gap-4 tablet:gap-5">
              <div className="flex items-center gap-4">
                <h3 className={cn(LABEL, "tracking-[0.14em]")} style={{ color: "var(--color-gold)" }}>
                  {g.name}
                </h3>
                <span
                  aria-hidden
                  className="h-px flex-1 border-t border-dashed"
                  style={{ borderColor: "rgba(201,169,98,0.28)" }}
                />
              </div>
              <ul className="grid grid-cols-1 gap-4 min-[560px]:grid-cols-2 tablet:gap-5 desktop:grid-cols-6 desktop:gap-6">
                {g.tiles.map((t, idx) => (
                  <Tile
                    key={`${t.label}-${t.type}`}
                    tile={t}
                    index={tiles.indexOf(t)}
                    reduced={reduced}
                    wideOnDesktop={isFive && idx >= 3}
                  />
                ))}
              </ul>
            </section>
          );
        })}
      </div>
    </div>
  );
}

export default CategoryPanelContent;
