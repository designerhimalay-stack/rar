/* ------------------------------------------------------------------------------------------------
 * The site's content document: everything the admin can change, in one JSON object.
 * See docs/cms/PLAN.md for what each part drives on the page.
 * ---------------------------------------------------------------------------------------------- */

export const CATEGORIES = ["Residential", "Commercial", "Warehouse", "Villas"] as const;
export type Category = (typeof CATEGORIES)[number];

/**
 * The client's list (feedback 1.8), then the commercial types the categories need, then the types
 * the "Spaces for every purpose" tiles name (email of 2026-12-21, §8).
 */
export const PROPERTY_TYPES = [
  "Studio", "Apartment", "Villa", "Townhouse", "Penthouse", "Duplex", "Hotel Apartment", "Holiday Home", "Residential Building", "Residential Floor", "Residential Land", "Bungalow", "Compound",
  "Office", "Retail", "Showroom", "Warehouse", "Staff Accommodation", "Plot", "Other",
] as const;
export type PropertyType = (typeof PROPERTY_TYPES)[number];

/** Filter options on the listings page (feedback 1.8). */
export const AMENITIES = [
  "Balcony", "Built-in Wardrobes", "Central Air Conditioning", "Covered Parking", "Kitchen Appliances", "Maid's Room", "Private Garden", "Private Pool", "Shared Pool", "Shared Gym", "Security", "Concierge", "Children's Play Area", "Pets Allowed", "View of Landmark", "View of Water", "Walk-in Closet",
] as const;
export type Amenity = (typeof AMENITIES)[number];

/** For sale or to rent; a listing without one is for sale. */
export const LISTINGS = ["Sale", "Rent"] as const;
export type Listing = (typeof LISTINGS)[number];

/** Residential / Commercial (feedback 1.8), over the four categories the site is built on. */
export const SECTORS = { Residential: ["Residential", "Villas"], Commercial: ["Commercial", "Warehouse"] } as const;
export type Sector = keyof typeof SECTORS;

export const STATUSES = ["Ready", "Off-plan"] as const;
/** Web address for a category, and back again: /properties/residential. */
export const categorySlug = (c: Category) => c.toLowerCase();
export const categoryFromSlug = (slug: string): Category | null => CATEGORIES.find((c) => categorySlug(c) === slug.toLowerCase()) ?? null;
export type PropertyStatus = (typeof STATUSES)[number];

export interface Link {
  label: string;
  href: string;
}

export interface Picture {
  src: string;
  alt: string;
}

export interface MediaItem {
  src: string;
  alt: string;
  archived: boolean;
  addedAt: string;
  source: "seed" | "upload";
}

export interface Property {
  id: string;
  slug: string;
  name: string;
  category: Category;
  community: string;
  type: PropertyType;
  status: PropertyStatus;
  /** Asking price in AED. */
  priceAed: number;
  areaSqft: number;
  bedrooms: number | null;
  bathrooms: number | null;
  unitsAvailable: number | null;
  handover: string;
  developer: string;
  /** Media srcs; the first is the cover. */
  images: string[];
  highlights: string[];
  description: string;
  featured: boolean;
  archived: boolean;
  /** Lower first within a category. */
  order: number;
  updatedAt: string;
  /** For sale (default) or to rent; a rent price is per year. */
  listing?: Listing;
  amenities?: string[];
  /** Shown on the property page (feedback 1.9). */
  reraNumber?: string;
  /** Trakheesi advertising permit number, and the QR image the DLD issues with it. */
  permitNumber?: string;
  permitQr?: string | null;
  /** Listed under the Hot Deals filter. */
  hotDeal?: boolean;
}

/** A client's words on the feedback cards (second section). */
export interface Review {
  quote: string;
  name: string;
  /** e.g. "Bought in Dubai Marina". */
  detail: string;
  /** 1 to 5. */
  rating: number;
}

/** The short area guide in an area's pop-up (email of 2026-12-21, §7). An empty line is left out. */
export interface AreaGuide {
  lifestyle: string;
  community: string;
  closeBy: string;
  gettingAround: string;
  leisure: string;
  bestFor: string;
  worthKnowing: string;
}

/** The guide's lines in order, with the heading each is shown under. */
export const AREA_GUIDE_FIELDS: { key: keyof AreaGuide; label: string }[] = [
  { key: "lifestyle", label: "Lifestyle" },
  { key: "community", label: "Community" },
  { key: "closeBy", label: "Close by" },
  { key: "gettingAround", label: "Getting around" },
  { key: "leisure", label: "Leisure" },
  { key: "bestFor", label: "Best suited for" },
  { key: "worthKnowing", label: "Worth knowing" },
];

export const emptyAreaGuide = (): AreaGuide => ({ lifestyle: "", community: "", closeBy: "", gettingAround: "", leisure: "", bestFor: "", worthKnowing: "" });

/** One community in the Areas and Communities section; a click opens its guide, which links to its properties. */
export interface Area {
  name: string;
  image: string;
  /** Matched against a property's community (case-insensitive, contains). Defaults to the name. */
  match: string;
  /** For a photo whose licence asks for a credit (e.g. CC BY): shown, linked, under the section. */
  credit?: { text: string; href: string };
  guide?: AreaGuide;
}

/** One tile in "Spaces for every purpose": a kind of property, opening the listings filtered to it. */
export interface SpaceTile {
  /** "Residential" or "Commercial & Industrial": tiles are grouped under these, in order of first use. */
  group: string;
  label: string;
  image: string;
  /** The listings filter the tile applies. */
  type: PropertyType;
}

/** The listings page filtered to one kind of property. */
export const typeHref = (type: string) => `/properties?type=${encodeURIComponent(type)}`;

/** The trust row under the hero's introduction. */
export interface TrustItem {
  icon: "shield" | "diamond" | "handshake" | "badge" | "award";
  label: string;
}

export interface Partner {
  id: string;
  name: string;
  logo: string | null;
  enabled: boolean;
  archived: boolean;
}

export interface ServiceItem {
  /** Its page is /services/<slug>; made from the title when empty. */
  slug?: string;
  category: string;
  title: string;
  description: string;
  image: string;
  detail: {
    title: string;
    hours: string;
    location: string;
    /** The introduction at the top of the service's page. */
    description: string;
    /** "What's included": the steps within the service, in order. */
    bullets: string[];
    summary: string;
    /** No longer shown (the client asked for the fees wording to go, 2026-12-21); kept for old documents. */
    price: string;
  };
}

/** The address of a service's own page. */
export const serviceSlug = (s: Pick<ServiceItem, "slug" | "title">) => s.slug || slugify(s.title);
export const serviceHref = (s: Pick<ServiceItem, "slug" | "title">) => `/services/${serviceSlug(s)}`;

export interface BookingSettings {
  /** "HH:MM" in the property's zone. */
  slots: string[];
  leadMinutes: number;
  monthsAhead: number;
  durationMinutes: number;
  place: string;
  timezoneLabel: string;
  utcOffsetMinutes: number;
}

export interface SiteContent {
  version: 1;
  updatedAt: string;
  /**
   * The full logo (menu bar) and the mark alone (service cards), both taken from rarproperties.ae.
   * null = the typeset stand-in (a gold R in a ring).
   */
  brand: { logo: string | null; mark: string | null };
  hero: {
    /** The row of trust indicators along the bottom of the hero. */
    trust: TrustItem[];
    /** The small line above the headline ("Dubai Luxury Real Estate"); empty hides it. */
    eyebrow: string;
    headline: [string, string];
    /** The line under the headline ("Curating Dubai's Finest Living & Investments"); empty hides it. */
    subtitle: string;
    /** No longer shown (the client asked for "Based in Dubai // RAR Properties" to go, 2026-12-21). */
    labels: [string, string];
    paragraph: string;
    /** The property search under the introduction. */
    search: { enabled: boolean; button: string };
    link: Link;
    cta: Link;
    mainImage: string;
    leftImage: string;
    rightImage: string;
  };
  work: {
    eyebrow: string;
    heading: string;
    subtitle: string;
    link: Link;
    images: Picture[];
    stats: string[];
    /** The figure at the far end of the header line; it runs up from zero when scrolled to. */
    figure: { enabled: boolean; value: number; suffix: string; label: string };
    /** The feedback cards that drift across the band. */
    reviews: Review[];
  };
  categories: {
    eyebrow: string;
    heading: string;
    /** The panel that ends the row; "{category}" is replaced with the open tab's name (lower case). */
    enquiry: { title: string; text: string; cta: string };
    /** The link beside the tabs; "{count}" and "{category}" are replaced. */
    viewAll: string;
    /** The kinds of property, as tiles under the heading (email of 2026-12-21, §8). */
    tiles: SpaceTile[];
  };
  /** The page that lists every property, at /properties. */
  listings: {
    eyebrow: string;
    heading: string;
    subtitle: string;
    /** Shown when the filters match nothing. */
    empty: string;
  };
  deals: {
    eyebrow: string;
    heading: string;
    /** The property the deal is about; null shows the fallbacks below. */
    propertyId: string | null;
    /** Replaces the property's cover in the photo cell when set. */
    photoOverride: string | null;
    visit: { title: string; description: string };
    pricing: {
      /** null = "From AED <price per sq ft> per sq ft" from the property. */
      title: string | null;
      description: string;
      sizes: string[];
    };
    /** null = the property's photos. */
    gallery: (Picture & { title: string })[] | null;
    booking: BookingSettings;
  };
  services: {
    eyebrow: string;
    heading: string;
    cta: string;
    items: ServiceItem[];
  };
  partners: {
    enabled: boolean;
    eyebrow: string;
    items: Partner[];
  };
  /** The profile after the partners ribbon: portrait left, heading, paragraph, button and figures right. */
  statement: {
    enabled: boolean;
    /** The portrait's name, read out by screen readers as its description. */
    word: string;
    /** The small gold label above the heading; empty hides it. */
    eyebrow: string;
    /** Words between *asterisks* are set in gold. */
    title: string;
    paragraph: string;
    /** The gold button. */
    cta: Link;
    /** The quieter link beside it. */
    secondary: Link;
    /** The portrait. A cut-out on transparency reads best against the black. */
    image: string;
    /** The figures in the box under the button. */
    stats: { value: string; label: string }[];
  };
  /** Areas and Communities: photos either side of the heading, each opening its listings. */
  areas: {
    enabled: boolean;
    eyebrow: string;
    heading: string;
    subtitle: string;
    cta: Link;
    items: Area[];
  };
  visit: {
    heading: string;
    paragraph: string;
    cta: Link;
    images: Picture[];
  };
  footer: {
    collab: { text: string; italic: string };
    /** Words in the marquee, separated by •; the developers' names or logos run between them. */
    marquee: string;
    outline: string;
    copyright: string;
    /** The three headings over the contact columns. */
    labels: { visit: string; call: string; email: string };
  };
  contact: {
    phone: string;
    whatsapp: string;
    /** The agency's RERA registration number, shown in the footer as "RERA No. …". Empty hides it. */
    rera: string;
    email: string;
    address: string;
    /** Where the address links to (Google Maps). */
    mapUrl: string;
    hours: string;
    socials: { name: string; label: string; href: string }[];
  };
  media: MediaItem[];
  properties: Property[];
}

/* ----------------------------------- helpers ------------------------------------------------- */

export const slugify = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^\w\s-]/g, "")
    .trim()
    .replace(/[\s_]+/g, "-")
    .replace(/-+/g, "-");

export const newId = (prefix = "p") => `${prefix}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;

/** "AED 2.95M", "AED 9.8M", "AED 640K", "AED 850" */
export function priceLabel(aed: number): string {
  if (aed >= 1_000_000) return `AED ${Number((aed / 1_000_000).toFixed(2))}M`;
  if (aed >= 1_000) return `AED ${Math.round(aed / 1_000)}K`;
  return `AED ${aed.toLocaleString("en-US")}`;
}

export const pricePerSqft = (p: Pick<Property, "priceAed" | "areaSqft">) => (p.areaSqft > 0 ? Math.round(p.priceAed / p.areaSqft) : 0);

export const sqftLabel = (n: number) => `${n.toLocaleString("en-US")} sq ft`;

/** Live properties of a category, featured first then by order. */
export function propertiesFor(content: Pick<SiteContent, "properties">, category: Category): Property[] {
  return content.properties
    .filter((p) => !p.archived && p.category === category)
    .sort((a, b) => Number(b.featured) - Number(a.featured) || a.order - b.order);
}

export function findProperty(content: Pick<SiteContent, "properties">, idOrSlug: string | null | undefined): Property | null {
  if (!idOrSlug) return null;
  return content.properties.find((p) => p.id === idOrSlug || p.slug === idOrSlug) ?? null;
}

/** Does a property sit in an area ("Dubai Marina", "Jumeirah Village Circle")? */
export const inArea = (p: Pick<Property, "community">, area: string) => p.community.toLowerCase().includes(area.trim().toLowerCase());

/** The listings page filtered to one area. */
export const areaHref = (a: Pick<Area, "name" | "match">) => `/properties?area=${encodeURIComponent(a.match || a.name)}`;

/** Splits "More than *people* and *trust*" into plain and gold runs. */
export function goldRuns(text: string): { text: string; gold: boolean }[] {
  return text.split(/(\*[^*]+\*)/g).filter(Boolean).map((t) => (t.startsWith("*") && t.endsWith("*") ? { text: t.slice(1, -1), gold: true } : { text: t, gold: false }));
}

/** A photo hosted elsewhere; rendered as-is rather than through the image optimiser. */
export const isRemoteImage = (src: string) => /^https?:\/\//i.test(src);

/** Media that pickers may offer (not archived). */
export const liveMedia = (content: Pick<SiteContent, "media">) => content.media.filter((m) => !m.archived);

/** Everywhere a media src is referenced in the document (for "in use" checks before delete or archive). */
export function mediaReferences(c: SiteContent, src: string): string[] {
  const refs: string[] = [];
  const hit = (where: string, v: string | null | undefined) => v === src && refs.push(where);
  hit("Hero main photo", c.hero.mainImage);
  hit("Hero left photo", c.hero.leftImage);
  hit("Hero right photo", c.hero.rightImage);
  hit("Logo", c.brand?.logo);
  hit("Logo mark", c.brand?.mark);
  hit("Profile portrait", c.statement.image);
  c.areas?.items.forEach((a) => hit(`Area: ${a.name}`, a.image));
  c.categories.tiles?.forEach((t) => hit(`Space tile: ${t.label}`, t.image));
  c.properties.forEach((p) => hit(`Property permit QR: ${p.name}`, p.permitQr));
  c.work.images.forEach((p, i) => hit(`Work band image ${i + 1}`, p.src));
  hit("Hot deals photo", c.deals.photoOverride);
  c.deals.gallery?.forEach((p, i) => hit(`Hot deals room ${i + 1}`, p.src));
  c.services.items.forEach((s) => hit(`Service: ${s.title}`, s.image));
  c.partners.items.forEach((p) => hit(`Partner: ${p.name}`, p.logo));
  c.visit.images.forEach((p, i) => hit(`Visit section photo ${i + 1}`, p.src));
  c.properties.forEach((p) => p.images.forEach((img) => hit(`Property: ${p.name}`, img)));
  return refs;
}

