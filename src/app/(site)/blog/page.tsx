import type { Metadata } from "next";
import { FadeUp } from "@/components/motion/FadeUp";
import { TextReveal } from "@/components/motion/TextReveal";
import { BlogGrid } from "@/components/sections/BlogSection";
import { Navbar } from "@/components/sections/Navbar";
import { SiteFooter } from "@/components/sections/SiteFooter";
import { BLOG_SECTION, sortedPosts } from "@/lib/blog";
import { CONTENT, HEADING_PAGE, LABEL } from "@/lib/design";

/** The site layout reads the content document per request, so this page renders per request too. */
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Journal — R A R Properties",
  description: "Practical notes on viewing, buying off-plan and renting in Dubai, from the R A R Properties team.",
  alternates: { canonical: "/blog" },
};

export default function BlogIndexPage() {
  return (
    <main id="top" className="flex w-full flex-col items-center overflow-clip bg-cream">
      <Navbar solid />
      <div className={`${CONTENT} flex flex-col gap-14 pb-20 pt-24 tablet:pb-28 tablet:pt-28`}>
        <div className="flex flex-col gap-4">
          <FadeUp onMount>
            <p className={LABEL} style={{ color: "var(--color-gold-ink)" }}>{BLOG_SECTION.eyebrow}</p>
          </FadeUp>
          <TextReveal as="h1" preset="hero-heading" startOnMount delay={0.1} text={BLOG_SECTION.heading} className={`text-ink ${HEADING_PAGE}`} />
          <FadeUp onMount delay={0.2}>
            <p className="max-w-[560px] font-inter text-[16px] font-medium leading-[1.5] tracking-[-0.2px] text-ink-2">{BLOG_SECTION.subtitle}</p>
          </FadeUp>
        </div>
        <BlogGrid posts={sortedPosts()} priority />
      </div>
      <SiteFooter />
    </main>
  );
}
