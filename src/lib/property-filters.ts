import { AMENITIES, PROPERTY_TYPES, SECTORS, inArea, type Property, type Sector } from "@/lib/cms/schema";

/* ------------------------------------------------------------------------------------------------
 * The listings page's filters: their shape, how they read from and write to the query string, and
 * which properties they let through. Kept out of the (client) PropertiesBrowser so the server page
 * can read the address with the same rules the browser writes it with.
 * ---------------------------------------------------------------------------------------------- */

export type Sort = "featured" | "price-asc" | "price-desc" | "size-desc" | "newest";
export const SORTS: { value: Sort; label: string }[] = [
  { value: "featured", label: "Featured first" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
  { value: "size-desc", label: "Largest first" },
  { value: "newest", label: "Recently updated" },
];

/** Everything a filter can hold; also the shape of the query string. */
export interface Filters {
  listing: string;
  type: string;
  beds: string;
  baths: string;
  min: string;
  max: string;
  sector: string;
  area: string;
  status: string;
  deals: boolean;
  amenities: string[];
  sort: Sort;
}
export const EMPTY_FILTERS: Filters = { listing: "", type: "", beds: "", baths: "", min: "", max: "", sector: "", area: "", status: "", deals: false, amenities: [], sort: "featured" };

/** Query parameters (from the server page) to filters. */
export function filtersFrom(params: Record<string, string | string[] | undefined>): Filters {
  const one = (k: string) => {
    const v = params[k];
    return (Array.isArray(v) ? v[0] : v) ?? "";
  };
  const sort = one("sort") as Sort;
  return {
    listing: ["sale", "rent"].includes(one("listing")) ? one("listing") : "",
    type: (PROPERTY_TYPES as readonly string[]).includes(one("type")) ? one("type") : "",
    beds: one("beds").replace(/\D/g, ""),
    baths: one("baths").replace(/\D/g, ""),
    min: one("min").replace(/\D/g, ""),
    max: one("max").replace(/\D/g, ""),
    sector: Object.hasOwn(SECTORS, one("sector")) ? one("sector") : "",
    area: one("area").slice(0, 80),
    status: ["ready", "off-plan"].includes(one("status")) ? one("status") : "",
    deals: one("deals") === "1",
    amenities: one("amenities").split(",").filter((a) => (AMENITIES as readonly string[]).includes(a)),
    sort: SORTS.some((s) => s.value === sort) ? sort : "featured",
  };
}

/** Filters to "?listing=rent&beds=2", or "" when nothing is set. */
export function toQuery(f: Filters) {
  const q = new URLSearchParams();
  (["listing", "type", "beds", "baths", "min", "max", "sector", "area", "status"] as const).forEach((k) => f[k] && q.set(k, f[k]));
  if (f.deals) q.set("deals", "1");
  if (f.amenities.length) q.set("amenities", f.amenities.join(","));
  if (f.sort !== "featured") q.set("sort", f.sort);
  const s = q.toString();
  return s ? `?${s}` : "";
}

/** Whether a property passes every filter that is set. */
export function matches(p: Property, f: Filters) {
  if (f.listing && (p.listing ?? "Sale").toLowerCase() !== f.listing) return false;
  if (f.type && p.type !== f.type) return false;
  if (f.status === "ready" && p.status !== "Ready") return false;
  if (f.status === "off-plan" && p.status !== "Off-plan") return false;
  if (f.min && p.priceAed < Number(f.min)) return false;
  if (f.max && p.priceAed > Number(f.max)) return false;
  if (f.sector && !(SECTORS[f.sector as Sector] as readonly string[]).includes(p.category)) return false;
  if (f.area && !inArea(p, f.area)) return false;
  if (f.deals && !p.hotDeal) return false;
  if (f.beds !== "") {
    if (p.bedrooms === null) return false;
    const n = Number(f.beds);
    if (n === 7 ? p.bedrooms < 7 : p.bedrooms !== n) return false;
  }
  if (f.baths !== "") {
    if (p.bathrooms === null) return false;
    const n = Number(f.baths);
    if (n === 6 ? p.bathrooms < 6 : p.bathrooms !== n) return false;
  }
  if (f.amenities.length && !f.amenities.every((a) => p.amenities?.includes(a))) return false;
  return true;
}
