"use client";

import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { TextReveal } from "@/components/motion/TextReveal";
import { useSiteContent } from "@/lib/cms/context";
import { isRemoteImage, typeHref, type SpaceTile } from "@/lib/cms/schema";
import { LABEL } from "@/lib/design";

/**
 * Content of the white panel after the hero: "Spaces for every purpose".
 *
 * Reworked on 2026-12-23 from the client's email of 2026-12-21 (§8): the heading stays, and the tabs
 * with their property cards gave way to the kinds of property the agency deals with, as photo tiles
 * in two groups (Residential; Commercial & Industrial). A tile opens the listings page with that
 * kind already set as the filter (/properties?type=Villa). Tiles are edited in the admin
 * (Categories → Tiles).
 *
 * The heading sits level with the top-right notch, so it is kept within the left part of the
 * stepped edge. The tiles deal in from below in reading order as the panel arrives.
 */

const EASE = [0.16, 1, 0.3, 1] as const;

function Tile({ tile, index, reduced }: { tile: SpaceTile; index: number; reduced: boolean }) {
  return (
    <motion.li
      initial={reduced ? false : { opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ duration: 0.9, ease: EASE, delay: Math.min(index, 8) * 0.06 }}
      className="min-w-0"
    >
      <Link
        href={typeHref(tile.type)}
        className="group relative flex aspect-[4/3] w-full flex-col justify-end overflow-hidden rounded-[6px] bg-black outline-none tablet:aspect-[5/4] desktop:aspect-square"
      >
        <Image
          src={tile.image}
          alt=""
          fill
          sizes="(min-width: 1200px) 17vw, (min-width: 810px) 30vw, 50vw"
          unoptimized={isRemoteImage(tile.image)}
          className="object-cover transition-transform duration-[900ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.07] group-focus-visible:scale-[1.07]"
        />
        <span aria-hidden className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-black/0 transition-opacity duration-500 group-hover:opacity-90" />
        <span className="relative flex items-end justify-between gap-3 p-3.5 tablet:p-4">
          <span className="font-display text-[15px] font-normal leading-[1.2] tracking-[-0.01em] text-white tablet:text-[17px]">{tile.label}</span>
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/35 text-white transition-[background-color,border-color,color] duration-300 group-hover:border-[color:var(--color-gold)] group-hover:bg-[color:var(--color-gold)] group-hover:text-black">
            <ArrowUpRight aria-hidden className="h-4 w-4" strokeWidth={1.75} />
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
  // groups in order of first use
  const groups = [...new Set(tiles.map((t) => t.group))].map((name) => ({ name, tiles: tiles.filter((t) => t.group === name) }));

  return (
    <div className="flex w-full flex-col items-start gap-8 tablet:gap-10">
      <div className="flex max-w-[calc(50%-10px)] flex-col items-start gap-4">
        <p className="font-inter text-[11px] font-medium uppercase leading-[14px] tracking-[0.44px]" style={{ color: "var(--color-gold-ink)" }}>
          {categories.eyebrow}
        </p>
        <TextReveal
          as="h2"
          text={categories.heading}
          className="font-display text-[32px] font-normal uppercase leading-[1.1] tracking-[-0.02em] text-black/60 tablet:text-[50px] tablet:leading-[55px]"
        />
      </div>
      <div className="flex w-full flex-col gap-7 tablet:gap-9">
        {groups.map((g) => (
          <section key={g.name} aria-label={g.name} className="flex w-full flex-col gap-3.5">
            <div className="flex items-center gap-4">
              <h3 className={LABEL} style={{ color: "var(--color-gold-ink)" }}>{g.name}</h3>
              <span aria-hidden className="h-px flex-1 border-t border-dashed" style={{ borderColor: "rgba(79,71,66,0.25)" }} />
            </div>
            <ul className="grid grid-cols-2 gap-3 tablet:grid-cols-3 tablet:gap-4 desktop:grid-cols-6">
              {g.tiles.map((t) => (
                <Tile key={`${t.label}-${t.type}`} tile={t} index={tiles.indexOf(t)} reduced={reduced} />
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}

export default CategoryPanelContent;
