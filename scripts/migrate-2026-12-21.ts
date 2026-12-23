// Applies the client's email of 2026-12-21 (docs/client-feedback/2026-12-21-plan.md) to a content
// document, keeping everything else in it (admin edits, properties, uploads) as it is.
//
//   node scripts/migrate-2026-12-21.ts [path/to/site.json]      (default: data/site.json)
//
// Safe to run more than once. Run it on the server too: its data/site.json holds the admin's edits
// and is not replaced by a deploy.
import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { AREA_GUIDES, CONTACT_DETAILS, FOOTER_MARQUEE, HERO_COPY, REMOVED_PARTNERS, SERVICES, SPACE_TILES, STORY_PARAGRAPH } from "../src/lib/cms/client-content.ts";

const file = path.resolve(process.argv[2] ?? "data/site.json");
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const doc: any = JSON.parse(readFileSync(file, "utf8"));
const done: string[] = [];
const note = (s: string) => done.push(s);

// §1 hero: the mockup's lines, the client's introduction, the new background, no labels, the search
doc.hero = {
  ...doc.hero,
  eyebrow: doc.hero.eyebrow ?? HERO_COPY.eyebrow,
  headline: HERO_COPY.headline,
  subtitle: doc.hero.subtitle ?? HERO_COPY.subtitle,
  labels: ["", ""],
  paragraph: HERO_COPY.paragraph,
  search: doc.hero.search ?? HERO_COPY.search,
  mainImage: HERO_COPY.mainImage,
};
note("hero: eyebrow, headline, subtitle, introduction, background, search; labels removed");

// §1 footer marquee: only the words
doc.footer.marquee = FOOTER_MARQUEE;
note("footer marquee: words only");

// §3 contact details and profiles
doc.contact = { ...doc.contact, phone: CONTACT_DETAILS.phone, whatsapp: CONTACT_DETAILS.whatsapp, rera: CONTACT_DETAILS.rera, socials: CONTACT_DETAILS.socials };
note(`contact: ${CONTACT_DETAILS.phone}, RERA ${CONTACT_DETAILS.rera}, four profiles`);

// developers removed from the ribbon (and so from the footer marquee)
const before = doc.partners.items.length;
doc.partners.items = doc.partners.items.filter((p: { name: string }) => !REMOVED_PARTNERS.some((r) => r.toLowerCase() === p.name.toLowerCase()));
note(`partners: ${before - doc.partners.items.length} removed (${REMOVED_PARTNERS.join(", ")})`);

// §4 profile: no eyebrow, no second link, the spaced name
doc.statement = { ...doc.statement, eyebrow: "", paragraph: STORY_PARAGRAPH, secondary: { ...doc.statement.secondary, label: "" } };
note("profile: eyebrow and second link removed");

// §5 services: the client's eight, each with its own page
doc.services.items = SERVICES;
note(`services: ${SERVICES.length} replaced with the client's copy`);

// §7 areas: the guides, and JVC's full name
doc.areas.items = doc.areas.items.map((a: { name: string; match: string; guide?: unknown }) => {
  const key = a.match || a.name;
  const guide = AREA_GUIDES[key] ?? Object.entries(AREA_GUIDES).find(([k]) => k.toLowerCase() === key.toLowerCase())?.[1];
  return { ...a, name: a.name === "JVC" ? "Jumeirah Village Circle (JVC)" : a.name, guide: a.guide ?? (guide ? { ...guide } : undefined) };
});
note("areas: guides added");

// §8 spaces for every purpose: the tiles
doc.categories.tiles = doc.categories.tiles ?? SPACE_TILES;
note(`categories: ${doc.categories.tiles.length} tiles`);

// the name, spaced, where the copy uses it
if (doc.deals?.booking?.place) doc.deals.booking.place = doc.deals.booking.place.replace(/\ban RAR\b/, "an R A R");
for (const m of doc.media) if (typeof m.alt === "string") m.alt = m.alt.replace(/^RAR Properties/, "R A R Properties");

// the studio listing is a studio (the Studios tile filters on it)
for (const p of doc.properties) if (p.slug === "jvc-studio" && p.type === "Apartment") p.type = "Studio";

// new images, so the admin's pickers offer them
const NOW = new Date().toISOString();
const MEDIA = [
  { src: "/images/hero-penthouse-terrace.jpg", alt: "Penthouse terrace with an infinity pool over Dubai Marina and the Burj Khalifa at dusk" },
  { src: "/brand/rar-properties-logo-dark.png", alt: "R A R Properties logo, dark lettering" },
  { src: "/brand/rar-monogram.png", alt: "R A R Properties monogram" },
  { src: "/images/service-construction-consultation.jpg", alt: "Signing over a set of floor plans" },
  { src: "/images/service-3d-visualization.jpg", alt: "Masterplan of a development seen from above" },
  { src: "/images/service-interior-design.png", alt: "Dining room with a long timber table and garden views" },
  { src: "/images/cta-quote-bg.png", alt: "Modern villa terrace overlooking the city" },
];
const known = new Set(doc.media.map((m: { src: string }) => m.src));
const added = MEDIA.filter((m) => !known.has(m.src));
doc.media.push(...added.map((m) => ({ ...m, archived: false, addedAt: NOW, source: "seed" })));
note(`media: ${added.length} added`);

doc.updatedAt = NOW;
writeFileSync(file, JSON.stringify(doc, null, 2), "utf8");
console.log(`${file}\n- ${done.join("\n- ")}`);
