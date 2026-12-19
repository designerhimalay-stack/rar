"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { Flame, SlidersHorizontal } from "lucide-react";
import { cn } from "@/lib/utils";
import { AMENITIES, CATEGORIES, PROPERTY_TYPES, SECTORS, categorySlug, propertiesFor, type Category, type Property } from "@/lib/cms/schema";
import { EMPTY_FILTERS, SORTS, matches, toQuery, type Filters, type Sort } from "@/lib/property-filters";
import { useSiteContent } from "@/lib/cms/context";
import { useEnquiry } from "@/components/enquiry/EnquiryContext";
import { PropertyCard } from "@/components/sections/PropertyCard";
import { TextReveal } from "@/components/motion/TextReveal";
import { FadeUp } from "@/components/motion/FadeUp";
import { LABEL } from "@/lib/design";
import { enquiryForListings } from "@/lib/content";

/* ------------------------------------------------------------------------------------------------
 * PropertiesBrowser: every listing, at /properties (and /properties/<category>).
 *
 * Black and gold, as the client asked (feedback 1.6). Category is the web address, so a category
 * page can be linked and indexed; every other filter (feedback 1.8: type, beds, baths, price range,
 * amenities, residential/commercial, hot deals, plus buy/rent, status and area) is a query parameter.
 * The page opens on whatever the address says, which is how the menu's Buy, Rent, Hot Deals and New
 * Launches and the area photos on the home page land pre-filtered, and the address follows the
 * filters as they change, so a filtered view can be sent to someone.
 * Twelve at a time, with "Show more"; the enquiry panel always ends the grid.
 * ---------------------------------------------------------------------------------------------- */

const LINE = "rgba(255, 255, 255, 0.18)";
const PAGE = 12;
const EASE = [0.16, 1, 0.3, 1] as const;

const BEDS = [{ value: "", label: "Any" }, { value: "0", label: "Studio" }, ...["1", "2", "3", "4", "5", "6"].map((n) => ({ value: n, label: n })), { value: "7", label: "7+" }];
const BATHS = [{ value: "", label: "Any" }, ...["1", "2", "3", "4", "5"].map((n) => ({ value: n, label: n })), { value: "6", label: "6+" }];
const PRICE_STEPS = [50_000, 100_000, 250_000, 500_000, 1_000_000, 2_000_000, 3_000_000, 5_000_000, 10_000_000, 25_000_000, 50_000_000];
const short = (n: number) => (n >= 1_000_000 ? `AED ${n / 1_000_000}M` : `AED ${n / 1_000}K`);
const MIN_PRICES = [{ value: "", label: "No minimum" }, ...PRICE_STEPS.map((n) => ({ value: String(n), label: short(n) }))];
const MAX_PRICES = [{ value: "", label: "No maximum" }, ...PRICE_STEPS.map((n) => ({ value: String(n), label: short(n) }))];
const STATUS = [
  { value: "", label: "Ready or off-plan" },
  { value: "ready", label: "Ready now" },
  { value: "off-plan", label: "New launches (off-plan)" },
];
const LISTING = [
  { value: "", label: "Buy or rent" },
  { value: "sale", label: "Buy" },
  { value: "rent", label: "Rent" },
];

const CHEVRON = "bg-[url('data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 width=%2212%22 height=%2212%22 viewBox=%220 0 12 12%22><path d=%22M2 4l4 4 4-4%22 fill=%22none%22 stroke=%22%23c9a962%22 stroke-width=%221.25%22/></svg>')]";

function Select({ label, value, onChange, options, className }: { label: string; value: string; onChange: (v: string) => void; options: { value: string; label: string }[]; className?: string }) {
  return (
    <label className={cn("flex min-w-0 flex-col gap-2", className)}>
      <span className={cn(LABEL, "text-white/50")}>{label}</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={cn("h-11 w-full cursor-pointer appearance-none border border-dashed bg-black bg-[length:12px] bg-[position:right_12px_center] bg-no-repeat pl-3 pr-8 font-inter text-[14px] font-medium text-white outline-none transition-colors hover:border-[var(--color-gold)] focus:border-solid focus:border-[var(--color-gold)] [&>option]:bg-black", CHEVRON, value && "text-[var(--color-gold-light)]")}
        style={{ borderColor: value ? "rgba(201,169,98,0.7)" : LINE }}
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </label>
  );
}

export function PropertiesBrowser({ category, initial = EMPTY_FILTERS }: { category: Category | null; initial?: Filters }) {
  const content = useSiteContent();
  const enquiry = useEnquiry();
  const [f, setF] = useState<Filters>(initial);
  const [shown, setShown] = useState(PAGE);
  const [moreOpen, setMoreOpen] = useState(initial.amenities.length > 0);
  const set = (patch: Partial<Filters>) => {
    setF((prev) => ({ ...prev, ...patch }));
    setShown(PAGE);
  };

  // The address follows the filters (replace, so Back still leaves the page).
  useEffect(() => {
    const url = `${window.location.pathname}${toQuery(f)}`;
    if (url !== `${window.location.pathname}${window.location.search}`) window.history.replaceState(window.history.state, "", url);
  }, [f]);

  const pool: Property[] = useMemo(() => (category ? propertiesFor(content, category) : CATEGORIES.flatMap((c) => propertiesFor(content, c))), [content, category]);
  const areas = useMemo(() => {
    const names = new Set<string>([...content.areas.items.map((a) => a.match || a.name), ...pool.map((p) => p.community)]);
    if (f.area) names.add(f.area);
    return [{ value: "", label: "All areas" }, ...[...names].sort().map((n) => ({ value: n, label: content.areas.items.find((a) => (a.match || a.name) === n)?.name ?? n }))];
  }, [content.areas.items, pool, f.area]);

  const results = useMemo(() => {
    const by: Record<Sort, (a: Property, b: Property) => number> = {
      featured: (a, b) => Number(b.featured) - Number(a.featured) || a.order - b.order,
      "price-asc": (a, b) => a.priceAed - b.priceAed,
      "price-desc": (a, b) => b.priceAed - a.priceAed,
      "size-desc": (a, b) => b.areaSqft - a.areaSqft,
      newest: (a, b) => b.updatedAt.localeCompare(a.updatedAt),
    };
    return pool.filter((p) => matches(p, f)).sort(by[f.sort]);
  }, [pool, f]);

  const active = JSON.stringify({ ...f, sort: "featured" }) !== JSON.stringify(EMPTY_FILTERS);
  const name = (category ?? "properties").toLowerCase();
  const fill = (t: string) => t.replace(/\{category\}/g, name).replace(/\{count\}/g, String(results.length));
  const visible = results.slice(0, shown);
  const areaLabel = f.area ? areas.find((a) => a.value === f.area)?.label ?? f.area : null;
  const toggleAmenity = (a: string) => set({ amenities: f.amenities.includes(a) ? f.amenities.filter((x) => x !== a) : [...f.amenities, a] });

  return (
    <div className="flex w-full flex-col items-center bg-black pt-24 text-white tablet:pt-28">
      <div className="mx-auto flex w-full max-w-[1600px] flex-col gap-10 px-5 pb-20 tablet:px-10 tablet:pb-28">
        {/* header: "Explore our property collection – Find your place in Dubai." */}
        <div className="flex flex-col gap-4">
          <FadeUp onMount>
            <p className={LABEL} style={{ color: "var(--color-gold)" }}>{content.listings.eyebrow}</p>
          </FadeUp>
          <TextReveal as="h1" preset="hero-heading" startOnMount delay={0.1} text={category ? `${category}.` : areaLabel ? `${areaLabel}.` : content.listings.heading} className="font-display text-[40px] font-normal uppercase leading-[1.05] tracking-[-0.03em] text-white tablet:text-[64px] desktop:text-[80px]" />
          <FadeUp onMount delay={0.2}>
            <p className="max-w-[640px] font-inter text-[16px] font-medium leading-[1.55] tracking-[-0.2px] text-white/65">{content.listings.subtitle}</p>
          </FadeUp>
        </div>

        {/* category: the web address, so a category can be linked */}
        <nav aria-label="Categories" className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 tablet:mx-0 tablet:px-0">
          {[{ href: "/properties", label: "All", active: !category }, ...CATEGORIES.map((c) => ({ href: `/properties/${categorySlug(c)}`, label: c, active: category === c }))].map((t) => (
            <Link
              key={t.href}
              href={`${t.href}${toQuery(f)}`}
              aria-current={t.active ? "page" : undefined}
              className={cn(LABEL, "flex h-11 shrink-0 items-center border px-5 outline-none transition-colors", t.active ? "border-transparent bg-[var(--color-gold)] text-black" : "border-dashed text-white hover:border-[var(--color-gold)] hover:text-[var(--color-gold-light)]")}
              style={t.active ? undefined : { borderColor: LINE }}
            >
              {t.label}
            </Link>
          ))}
        </nav>

        {/* filters */}
        <div className="flex flex-col gap-5 border-y border-dashed py-6" style={{ borderColor: LINE }}>
          <div className="grid grid-cols-2 items-end gap-4 tablet:grid-cols-4 desktop:grid-cols-[repeat(5,minmax(0,1fr))_auto]">
            <Select label="Buy or rent" value={f.listing} onChange={(listing) => set({ listing })} options={LISTING} />
            <Select label="Property type" value={f.type} onChange={(type) => set({ type })} options={[{ value: "", label: "Any type" }, ...PROPERTY_TYPES.map((t) => ({ value: t, label: t }))]} />
            <Select label="Property category" value={f.sector} onChange={(sector) => set({ sector })} options={[{ value: "", label: "Residential or commercial" }, ...Object.keys(SECTORS).map((s) => ({ value: s, label: s }))]} />
            <Select label="Area" value={f.area} onChange={(area) => set({ area })} options={areas} />
            <Select label="Status" value={f.status} onChange={(status) => set({ status })} options={STATUS} />
            {/* Hot Deals, glowing yellow (feedback 1.8) */}
            <button
              type="button"
              aria-pressed={f.deals}
              onClick={() => set({ deals: !f.deals })}
              className={cn(LABEL, "col-span-2 flex h-11 cursor-pointer items-center justify-center gap-2 border px-5 outline-none transition-colors tablet:col-span-1", f.deals ? "border-[#ffd65a] bg-[#ffd65a] text-black" : "glow-yellow border-[#ffd65a]/70 hover:bg-[#ffd65a]/10")}
              style={f.deals ? { boxShadow: "0 0 18px rgba(255,214,90,0.55)" } : { boxShadow: "0 0 12px rgba(255,214,90,0.25), inset 0 0 8px rgba(255,214,90,0.12)" }}
            >
              <Flame aria-hidden className="h-4 w-4" strokeWidth={1.75} />
              Hot deals
            </button>
          </div>
          <div className="grid grid-cols-2 items-end gap-4 tablet:grid-cols-4 desktop:grid-cols-[repeat(5,minmax(0,1fr))_auto]">
            <Select label="Bedrooms" value={f.beds} onChange={(beds) => set({ beds })} options={BEDS} />
            <Select label="Bathrooms" value={f.baths} onChange={(baths) => set({ baths })} options={BATHS} />
            <Select label="Minimum price" value={f.min} onChange={(min) => set({ min })} options={MIN_PRICES} />
            <Select label="Maximum price" value={f.max} onChange={(max) => set({ max })} options={MAX_PRICES} />
            <Select label="Order" value={f.sort} onChange={(sort) => setF((p) => ({ ...p, sort: sort as Sort }))} options={SORTS} />
            <button
              type="button"
              aria-expanded={moreOpen}
              aria-controls="amenities-filter"
              onClick={() => setMoreOpen((v) => !v)}
              className={cn(LABEL, "col-span-2 flex h-11 cursor-pointer items-center justify-center gap-2 border border-dashed px-5 text-white outline-none transition-colors hover:border-[var(--color-gold)] hover:text-[var(--color-gold-light)] tablet:col-span-1")}
              style={{ borderColor: f.amenities.length ? "rgba(201,169,98,0.7)" : LINE }}
            >
              <SlidersHorizontal aria-hidden className="h-4 w-4" strokeWidth={1.5} />
              Amenities{f.amenities.length ? ` (${f.amenities.length})` : ""}
            </button>
          </div>

          <AnimatePresence initial={false}>
            {moreOpen && (
              <motion.fieldset id="amenities-filter" initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.4, ease: EASE }} className="overflow-hidden">
                <legend className="sr-only">Amenities</legend>
                <div className="flex flex-wrap gap-2 pt-1">
                  {AMENITIES.map((a) => {
                    const on = f.amenities.includes(a);
                    return (
                      <button key={a} type="button" aria-pressed={on} onClick={() => toggleAmenity(a)} className={cn("h-9 cursor-pointer rounded-full border px-4 font-inter text-[12px] font-medium outline-none transition-colors", on ? "border-[var(--color-gold)] bg-[var(--color-gold)] text-black" : "border-white/20 text-white/80 hover:border-[var(--color-gold)] hover:text-[var(--color-gold-light)]")}>
                        {a}
                      </button>
                    );
                  })}
                </div>
              </motion.fieldset>
            )}
          </AnimatePresence>

          <div className="flex items-center justify-between gap-4">
            <p className={cn(LABEL, "text-white/55")} aria-live="polite">
              {results.length} {results.length === 1 ? "property" : "properties"}
              {category ? ` in ${name}` : ""}
              {areaLabel ? ` · ${areaLabel}` : ""}
            </p>
            {active && (
              <button type="button" onClick={() => set({ ...EMPTY_FILTERS, sort: f.sort })} className={cn(LABEL, "hit-slop cursor-pointer py-1 text-white/70 outline-none transition-colors hover:text-[var(--color-gold-light)]")}>
                Clear filters
              </button>
            )}
          </div>
        </div>

        {/* grid: the listings, then the enquiry panel */}
        <div className="grid grid-cols-1 gap-4 tablet:grid-cols-2 desktop:grid-cols-3 desktop:gap-6">
          {visible.map((p, i) => (
            <motion.div key={p.id} initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.2 }} transition={{ duration: 0.8, delay: Math.min(i, 5) * 0.06, ease: EASE }}>
              <PropertyCard property={p} layout="grid" tone="dark" sizes="(min-width: 1200px) 520px, (min-width: 810px) 45vw, 90vw" />
            </motion.div>
          ))}
          <motion.div className="min-h-[300px]" initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.2 }} transition={{ duration: 0.8, delay: 0.1, ease: EASE }}>
            <button
              type="button"
              onClick={() => enquiry.open(enquiryForListings(areaLabel ?? category ?? "Properties", f))}
              className="group flex h-full min-h-[300px] w-full cursor-pointer flex-col justify-between gap-6 border border-dashed p-7 text-left outline-none transition-colors hover:border-[var(--color-gold)] hover:bg-white/[0.03] focus-visible:border-[var(--color-gold)]"
              style={{ borderColor: "rgba(201,169,98,0.45)" }}
            >
              <span className="flex flex-col gap-3">
                <span className="font-display text-[24px] font-normal leading-[1.15] tracking-[-0.01em] text-white">{results.length ? fill(content.categories.enquiry.title) : "Let us go and find it"}</span>
                <span className="max-w-[420px] font-inter text-[14px] font-medium leading-[21px] text-white/60">{results.length ? fill(content.categories.enquiry.text) : content.listings.empty}</span>
              </span>
              <span className={cn(LABEL, "flex items-center gap-3")} style={{ color: "var(--color-gold)" }}>
                {fill(content.categories.enquiry.cta) || "Tell us what you need"}
                <span aria-hidden className="text-[18px] leading-none transition-transform duration-500 group-hover:translate-x-1">→</span>
              </span>
            </button>
          </motion.div>
        </div>

        {shown < results.length && (
          <button
            type="button"
            onClick={() => setShown((n) => n + PAGE)}
            className={cn(LABEL, "mx-auto flex h-12 cursor-pointer items-center gap-3 border border-dashed px-8 text-white outline-none transition-colors hover:border-[var(--color-gold)] hover:text-[var(--color-gold-light)]")}
            style={{ borderColor: LINE }}
          >
            Show more
            <span aria-hidden className="text-[16px] leading-none">↓</span>
            <span className="text-white/45">{results.length - shown} left</span>
          </button>
        )}
      </div>
    </div>
  );
}

export default PropertiesBrowser;
