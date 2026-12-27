import type { Area, AreaGuide, ServiceItem, SpaceTile } from "./schema";

/* ------------------------------------------------------------------------------------------------
 * Copy and contact details the client supplied in "Changes - RAR Properties" (email of
 * 2026-12-21; plan: docs/client-feedback/2026-12-21-plan.md). Data only, with no imports beyond
 * types, so the seed and the one-off migration of data/site.json (scripts/migrate-2026-12-21.ts)
 * read the same words.
 * ---------------------------------------------------------------------------------------------- */

/** §1: the company name is written with spaces between the letters. */
export const BRAND_NAME = "R A R Properties";

/** §1: the hero, as in the client's mockup, with the client's own introduction. */
export const HERO_COPY = {
  eyebrow: "Dubai Luxury Real Estate",
  headline: ["R A R PROPERTIES", ""] as [string, string],
  subtitle: "Curating Dubai\u2019s Finest Living & Investments",
  paragraph: "Buying, investing or settling down? R A R Properties helps you find the right place and make it yours, with homes and commercial spaces in and around Dubai.",
  mainImage: "/images/hero-dubai-skyline.jpg",
  search: { enabled: false, button: "Search" },
};

/** §1: the footer marquee shows only these words (no developers between them). */
export const FOOTER_MARQUEE = "Buy \u2022 Sell \u2022 Rent \u2022 Invest \u2022 Discover";

/** §3 & 2026-12-27 feedback: All communications +971 54 554 4560; Speak with Riyaz +971 54 554 4530. */
export const RIYAZ_WHATSAPP = "https://wa.me/971545544530";
export const CONTACT_DETAILS = {
  phone: "+971 54 554 4560",
  whatsapp: "+971 54 554 4560",
  rera: "29627",
  hours: "",
  socials: [
    { name: "FacebookLogo", label: "Facebook", href: "https://www.facebook.com/rarproperties" },
    { name: "InstagramLogo", label: "Instagram", href: "https://www.instagram.com/rar.properties" },
    { name: "TiktokLogo", label: "TikTok", href: "https://www.tiktok.com/@rar.properties" },
    { name: "WhatsappLogo", label: "WhatsApp", href: "https://wa.me/971545544560" },
    { name: "LinkedinLogo", label: "LinkedIn", href: "https://www.linkedin.com/company/rarproperties/" },
  ],
};

/** Developers taken off the ribbon and the footer marquee at the client's request (2026-12-23). */
export const REMOVED_PARTNERS = ["DAMAC", "Azizi"];

/** §1 and §4: the profile's paragraph with the name spaced; its eyebrow and second link removed. */
export const STORY_PARAGRAPH =
  "Our team at R A R Properties brings together expertise, market insight and a fresh perspective to make every property move count. Together, we\u2019re committed to creating opportunities, building relationships and delivering results that matter.";

/* ----------------------------------- §5 services --------------------------------------------- */

const HOURS = "Sun - Sat, 9:00 - 19:00";
const LOCATION = "Dubai, UAE";

const service = (s: { slug: string; category: string; title: string; image: string; intro: string; steps: string[] }): ServiceItem => ({
  slug: s.slug,
  category: s.category,
  title: s.title,
  description: s.intro,
  image: s.image,
  detail: { title: s.title, hours: HOURS, location: LOCATION, description: s.intro, bullets: s.steps, summary: "", price: "" },
});

/** The eight services, each with its own page (/services/<slug>). Photos are stand-ins from the library. */
export const SERVICES: ServiceItem[] = [
  service({
    slug: "property-sales", category: "Buy", title: "Property Sales", image: "/images/deals-feature.jpg",
    intro: "We guide you through every stage of buying or selling property in Dubai, from identifying the right opportunity to negotiating terms and completing the transaction.",
    steps: ["Personalised property selection", "Viewing arrangements", "Property documentation and ownership checks", "Market research and pricing guidance", "Negotiations and offer handling", "Trustee appointments and ownership transfer assistance"],
  }),
  service({
    slug: "leasing", category: "Rent", title: "Leasing", image: "/images/hero-side-bedroom.jpg",
    intro: "Whether you are a landlord seeking reliable tenants or a tenant searching for the right property, we simplify the rental process from initial enquiries to contract completion.",
    steps: ["Property selection and recommendations", "Professional property marketing", "Viewing arrangements", "Tenant screening and application coordination", "Rental negotiations", "Tenancy contract and Ejari guidance", "Move-in coordination"],
  }),
  service({
    slug: "property-management", category: "Own", title: "Property Management", image: "/images/gallery-birch-lane.png",
    intro: "Protect your property investment with professional management designed to maintain your asset, support tenants and simplify day-to-day operations.",
    steps: ["Property onboarding and assessment", "Tenant communication and management", "Rent collection and monitoring", "Maintenance coordination", "Lease renewals and administration", "Property inspections", "Financial statements and management updates"],
  }),
  service({
    slug: "mortgage-advice", category: "Finance", title: "Mortgage Advice", image: "/images/service-construction-consultation.jpg",
    intro: "Navigate the UAE property financing process with guidance on mortgage options, lender requirements and the steps involved in securing your property purchase.",
    steps: ["Financial requirements assessment", "Mortgage eligibility guidance", "Suitable lender introductions", "Pre-approval assistance", "Documentation guidance", "Application coordination", "Final approval and completion support"],
  }),
  service({
    slug: "off-plan-investment", category: "Invest", title: "Off-Plan Investment", image: "/images/service-3d-visualization.jpg",
    intro: "Discover opportunities in Dubai\u2019s property market through carefully selected off-plan developments, informed project comparisons and investment-focused guidance.",
    steps: ["Project selection based on investment goals", "Developer and project assessment", "Unit and layout comparisons", "Payment plan guidance", "Project specifications and contractual review guidance", "Booking and reservation assistance", "Handover process guidance"],
  }),
  service({
    slug: "property-valuation", category: "Value", title: "Property Valuation", image: "/images/cta-quote-bg.png",
    intro: "Make informed property decisions with market-based assessments supported by comparable transactions, location insights and current market conditions.",
    steps: ["Property information assessment", "Property specifications and condition review", "Comparable transaction analysis", "Location and community assessment", "Sale and rental market research", "Recommended asking or rental price", "Valuation summary and pricing guidance"],
  }),
  service({
    slug: "golden-visa-support", category: "Reside", title: "Golden Visa Support", image: "/images/areas/downtown-dubai.jpg",
    intro: "Explore UAE Golden Visa opportunities through property investment with guidance on eligibility requirements, supporting documentation and the application process.",
    steps: ["Initial eligibility assessment", "Investment requirement guidance", "Property ownership document review", "Supporting documentation assistance", "Coordination with authorised service providers", "Application process guidance", "Application follow-up assistance"],
  }),
  service({
    slug: "interior-design-fit-out", category: "Finish", title: "Interior Design & Fit-Out", image: "/images/service-interior-design.png",
    intro: "Enhance the functionality, appearance and appeal of your property with tailored interior solutions designed around your preferences, space and intended use.",
    steps: ["Initial consultation and property assessment", "Design concepts and space planning", "Material and colour selection", "Furniture and interior recommendations", "Fit-out planning and coordination", "Finishing and installation", "Final inspection and handover"],
  }),
];

/* ----------------------------------- §7 areas ------------------------------------------------ */

const guide = (g: AreaGuide) => g;

/** The six area guides, keyed by the area's match (its community name). */
export const AREA_GUIDES: Record<string, AreaGuide> = {
  "Dubai Marina": guide({
    lifestyle: "Dubai Marina offers a lively, walkable waterfront lifestyle with caf\u00e9s, restaurants, fitness facilities and yachting.",
    community: "Residents are largely expatriate professionals and couples, alongside some families and a steady flow of short-stay visitors.",
    closeBy: "Marina Mall, JBR Beach, The Walk and Bluewaters Island are nearby, as are JLT, Media City and Internet City.",
    gettingAround: "The area is served by the Metro and tram, with road access via Sheikh Zayed Road.",
    leisure: "Residents enjoy the Marina promenade, the beach, water sports and dining cruises.",
    bestFor: "It is well suited to professionals and couples who value waterfront living and an active social scene.",
    worthKnowing: "Buyers should allow for traffic, busy weekends and periodic construction or event noise.",
  }),
  "Downtown Dubai": guide({
    lifestyle: "Downtown Dubai offers a refined city lifestyle centred on fine dining, retail, culture and major events.",
    community: "The area attracts executives, affluent expatriates, international second-home owners and visitors.",
    closeBy: "Dubai Mall, Burj Khalifa, Dubai Fountain, Dubai Opera, Souk Al Bahar and DIFC are all close at hand.",
    gettingAround: "Residents can use the Metro or travel by car, with convenient access to Sheikh Zayed Road.",
    leisure: "Popular options include the fountain shows, performances at Dubai Opera, Burj Park and a wide choice of restaurants.",
    bestFor: "It is well suited to executives and second-home buyers seeking a prestigious central address.",
    worthKnowing: "Crowds and road closures are common around New Year and other large events.",
  }),
  "Business Bay": guide({
    lifestyle: "Business Bay combines work and city living, with canal walks, hotel dining, caf\u00e9s and fitness facilities.",
    community: "The community consists mainly of young professionals, couples and business owners.",
    closeBy: "The Dubai Water Canal, Bay Avenue, Downtown Dubai, Dubai Mall and DIFC are within easy reach.",
    gettingAround: "The area has Metro access and road links via Al Khail Road and Sheikh Zayed Road.",
    leisure: "Residents can enjoy the canal promenade, jogging routes and hotel pools and restaurants.",
    bestFor: "It is well suited to professionals who want to live close to central business districts.",
    worthKnowing: "Walkability and green space vary by location, and construction continues in parts of the district.",
  }),
  "Jumeirah Village Circle": guide({
    lifestyle: "JVC offers a quieter, practical and value-focused lifestyle with local parks and neighbourhood shops.",
    community: "Residents include young professionals, small families and many pet owners.",
    closeBy: "Circle Mall, Dubai Sports City and Motor City are nearby, with Mall of the Emirates reachable by car.",
    gettingAround: "Travel is mainly by car, using Al Khail Road and Sheikh Mohammed bin Zayed Road.",
    leisure: "Everyday options include community parks, residential pools and gyms, and casual caf\u00e9s.",
    bestFor: "It is well suited to budget-conscious residents and first-time buyers.",
    worthKnowing: "There is no Metro station within the community, and some streets are still being developed.",
  }),
  "Palm Jumeirah": guide({
    lifestyle: "Palm Jumeirah provides resort-style living with beaches, pools, beach clubs and hotel dining.",
    community: "The area attracts affluent families, couples, second-home owners and holidaymakers.",
    closeBy: "Nakheel Mall, West Beach, Atlantis and Dubai Marina are among the nearby destinations.",
    gettingAround: "Residents travel mainly by car or taxi, and the Palm Monorail serves the central trunk.",
    leisure: "Popular activities include beach clubs, boardwalk strolls, water park visits and spa treatments.",
    bestFor: "It is well suited to high-net-worth buyers seeking a premium beachfront lifestyle.",
    worthKnowing: "Access points to the island are limited, so peak-hour traffic should be considered.",
  }),
  "Dubai Hills Estate": guide({
    lifestyle: "Dubai Hills Estate offers a calm, green and family-oriented lifestyle built around parks and golf.",
    community: "Residents are largely families and professionals who intend to stay for the longer term.",
    closeBy: "Dubai Hills Mall, Dubai Hills Park, the golf club and King\u2019s College Hospital are within the community.",
    gettingAround: "Travel is mainly by car, with access via Al Khail Road and Umm Suqeim Street.",
    leisure: "Residents can enjoy golf, parks, children\u2019s play areas and cycling and jogging tracks.",
    bestFor: "It is well suited to families and long-term residents who value space and greenery.",
    worthKnowing: "A car is usually needed, and families should confirm school places early.",
  }),
};

/** The six areas in the client's order, with their guides. */
export const AREAS: Area[] = [
  // Area photos from Wikimedia Commons (sources and licences: docs/image-credits.md). JVC and Dubai
  // Hills Estate have no free photo yet and use property photos as stand-ins.
  { name: "Dubai Marina", image: "/images/areas/dubai-marina.jpg", match: "Dubai Marina" },
  { name: "Downtown Dubai", image: "/images/areas/downtown-dubai.jpg", match: "Downtown Dubai" },
  {
    name: "Business Bay",
    image: "/images/areas/business-bay.jpg",
    match: "Business Bay",
    credit: { text: "Business Bay photo: Iwona Rege, CC BY-SA 4.0", href: "https://commons.wikimedia.org/wiki/File:Dubai_Water_Canal_Business_Bay.jpg" },
  },
  { name: "Jumeirah Village Circle (JVC)", image: "/images/properties/binghatti-heights/01.jpg", match: "Jumeirah Village Circle" },
  { name: "Palm Jumeirah", image: "/images/areas/palm-jumeirah.jpg", match: "Palm Jumeirah" },
  { name: "Dubai Hills Estate", image: "/images/deals-feature.jpg", match: "Dubai Hills Estate" },
].map((a) => ({ ...a, guide: { ...AREA_GUIDES[a.match] } }));

/* ----------------------------------- §8 spaces for every purpose ----------------------------- */

/** The 11 property category tiles with the client's dedicated photos (2026-12-27). */
export const SPACE_TILES: SpaceTile[] = [
  { group: "Residential", label: "Studios", type: "Studio", image: "/images/categories/studio.jpg" },
  { group: "Residential", label: "Apartments / Flats", type: "Apartment", image: "/images/categories/apartment.jpg" },
  { group: "Residential", label: "Penthouses", type: "Penthouse", image: "/images/categories/penthouse.jpg" },
  { group: "Residential", label: "Townhouses", type: "Townhouse", image: "/images/categories/townhouse.jpg" },
  { group: "Residential", label: "Villas", type: "Villa", image: "/images/categories/villa.jpg" },
  { group: "Residential", label: "Holiday Homes / Short-Term Rentals", type: "Holiday Home", image: "/images/categories/holiday-homes.jpg" },
  { group: "Commercial & Industrial", label: "Offices (Shell & Core, Fitted, Serviced)", type: "Office", image: "/images/categories/office.jpg" },
  { group: "Commercial & Industrial", label: "Retail Spaces / Shops", type: "Retail", image: "/images/categories/retail-shops.jpg" },
  { group: "Commercial & Industrial", label: "Showrooms", type: "Showroom", image: "/images/categories/showrooms.jpg" },
  { group: "Commercial & Industrial", label: "Warehouses", type: "Warehouse", image: "/images/categories/warehouses.jpg" },
  { group: "Commercial & Industrial", label: "Labour Camps / Staff Accommodation", type: "Staff Accommodation", image: "/images/categories/labour-camps-staff-accommodation.jpg" },
];
