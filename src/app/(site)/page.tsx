import { Navbar } from "@/components/sections/Navbar";
import { HeroSection } from "@/components/sections/HeroSection";
import { ProjectMarqueeSection } from "@/components/sections/ProjectMarqueeSection";
import { SteppedPanelSection } from "@/components/sections/SteppedPanelSection";
import { CategoryPanelContent } from "@/components/sections/CategoryPanelContent";
import { DealsPanelContent } from "@/components/sections/DealsPanelContent";
import { ServicesRail } from "@/components/sections/ServicesRail";
import { AreasSection } from "@/components/sections/AreasSection";
import { PartnersRibbon } from "@/components/sections/PartnersRibbon";
import { StatementSection } from "@/components/sections/StatementSection";
import { SiteFooter } from "@/components/sections/SiteFooter";

/**
 * Page assembly, in the client's order (email of 2026-12-21, §10):
 * Hero with the search bar → Browse by category ("Spaces for every purpose") → Featured properties
 * and hot deals → Our services → Areas and communities → Testimonials → Our story and team
 * ("Speak with Riyaz") → the contact footer. The journal ("Things we tell our clients") was taken
 * off the page at the client's request (§9); BlogSection and the /blog pages are kept.
 *
 * The nav + hero block is full-bleed: the hero fills the viewport edge to edge and the navbar is laid
 * over its top edge (absolute). On desktop the hero header is 200dvh + 450px tall (it shrinks, then
 * holds) and the first stepped panel rises over it with -100dvh, z-10 keeping it above the hero's
 * own z-[3]/z-[4] layers. The three stepped panels share one block so every pin releases when it
 * ends: the categories (white, notch top-right, holding for a beat once landed), the hot deals
 * (black, notch top-left) rising over it, then the services (straight edge) rising over those.
 * After the block: the areas (photos that scatter as their stage is scrolled through; each opens
 * its guide), the testimonials band (as an ordinary section now, no longer pinned over the hero),
 * the developers ribbon, the profile and the footer.
 */
/** Rendered at request time so a save in the admin is live on the next load. */
export const dynamic = "force-dynamic";

export default function Home() {
  return (
    <main id="top" className="flex w-full flex-col items-center overflow-clip">
      <div className="relative w-full">
        <Navbar />
        <HeroSection />
      </div>
      <div className="relative w-full">
        {/* Browse by category: the property tiles, each opening the listings filtered to its type.
            Below 1200px the hero does not pin behind it, so its notch and margins show black, the
            hero's own colour, rather than the page's cream. */}
        <SteppedPanelSection id="categories" pinned dwell={1} dwellPhone={0.6} fade="content" className="z-10 bg-black desktop:-mt-[100dvh] desktop:bg-transparent" aria-label="Browse by category">
          <CategoryPanelContent />
        </SteppedPanelSection>
        {/* Featured properties and hot deals: the panel mirrored and black, rising over the categories. */}
        <SteppedPanelSection id="hot-deals" notch="left" notchScale={0.6} tone="black" pinned fade="content" className="z-30" aria-label="Hot deals">
          <DealsPanelContent />
        </SteppedPanelSection>
        {/* Our services: the video stage and the rail; each card opens /services/<slug>. */}
        <SteppedPanelSection id="services" notch="none" className="z-40" contentClassName="relative" aria-label="Services">
          <ServicesRail />
        </SteppedPanelSection>
      </div>
      {/* Areas and communities: each photo opens the area's guide. */}
      <AreasSection />
      {/* Testimonials: the clients' feedback cards and the stats ribbon. */}
      <ProjectMarqueeSection standalone />
      {/* Developers we work with, a quiet ribbon of names managed in the admin; the profile rises into its padding. */}
      <PartnersRibbon />
      {/* Our story and team: portrait before gold stripes, the heading with gold words, "Speak with Riyaz". */}
      <StatementSection />
      <SiteFooter />
    </main>
  );
}
