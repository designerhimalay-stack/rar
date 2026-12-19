import Image from "next/image";
import Link from "next/link";
import { FadeUp } from "@/components/motion/FadeUp";
import { BLOG_SECTION, dateLabel, readingMinutes, sortedPosts, type BlogPost } from "@/lib/blog";
import { CONTENT, HEADING_SECTION, LABEL, PAD_TOP } from "@/lib/design";

/* ------------------------------------------------------------------------------------------------
 * BlogSection: the journal on the home page, between the statement and the invitation to visit.
 *
 * Cream, ink type, gold-ink labels and dashed hairlines, the property page's language. Three cards
 * in a row from tablet up (one column on a phone): photo, topic and date, title, excerpt. Each card
 * is one link to its article; the photo eases in a touch on hover and the title turns gold.
 * The posts live in src/lib/blog.ts.
 * ---------------------------------------------------------------------------------------------- */

const GOLD = "var(--color-gold-ink)";
const INK = "var(--color-ink)";
const INK_SOFT = "var(--color-ink-2)";
export const BLOG_LINE = "rgba(79, 71, 66, 0.22)";

export function BlogCard({ post, priority = false }: { post: BlogPost; priority?: boolean }) {
  return (
    <Link href={`/blog/${post.slug}`} className="group flex h-full flex-col gap-5 outline-none">
      <span className="relative block aspect-[4/3] w-full overflow-hidden bg-black/5">
        <Image
          src={post.cover.src}
          alt={post.cover.alt}
          fill
          priority={priority}
          sizes="(min-width: 810px) 33vw, 100vw"
          className="object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04] group-focus-visible:scale-[1.04]"
        />
      </span>
      <span className="flex flex-col gap-3">
        <span className={`${LABEL} flex items-center gap-2`} style={{ color: GOLD }}>
          {post.topic}
          <span aria-hidden="true" className="block h-1 w-1 rounded-full" style={{ backgroundColor: GOLD }} />
          <span style={{ color: INK_SOFT }}>
            {dateLabel(post.date)} · {readingMinutes(post)} min read
          </span>
        </span>
        <span className="font-display text-[26px] font-normal leading-[1.15] tracking-[-0.02em] transition-colors duration-300 group-hover:text-[var(--color-gold-ink)] group-focus-visible:text-[var(--color-gold-ink)] tablet:text-[28px]" style={{ color: INK }}>
          {post.title}
        </span>
        <span className="font-inter text-[15px] leading-[1.55]" style={{ color: INK_SOFT }}>
          {post.excerpt}
        </span>
      </span>
    </Link>
  );
}

export function BlogGrid({ posts, priority = false }: { posts: BlogPost[]; priority?: boolean }) {
  return (
    <ul className="grid grid-cols-1 gap-x-8 gap-y-14 tablet:grid-cols-3">
      {posts.map((post, i) => (
        <li key={post.slug}>
          <FadeUp delay={i * 0.08} className="h-full">
            <BlogCard post={post} priority={priority && i === 0} />
          </FadeUp>
        </li>
      ))}
    </ul>
  );
}

export function BlogSection() {
  const posts = sortedPosts().slice(0, 3);
  if (!posts.length) return null;

  return (
    <section id="journal" aria-label="Journal" className={`w-full bg-cream ${PAD_TOP} pb-20 tablet:pb-28`}>
      <div className={`${CONTENT} flex flex-col gap-12 tablet:gap-16`}>
        <div className="flex flex-col gap-6 border-b border-dashed pb-8 tablet:flex-row tablet:items-end tablet:justify-between" style={{ borderColor: BLOG_LINE }}>
          <FadeUp className="flex max-w-[720px] flex-col gap-4">
            <p className={LABEL} style={{ color: GOLD }}>{BLOG_SECTION.eyebrow}</p>
            <h2 className={HEADING_SECTION} style={{ color: INK }}>{BLOG_SECTION.heading}</h2>
            <p className="max-w-[520px] font-inter text-[15px] leading-[1.55]" style={{ color: INK_SOFT }}>{BLOG_SECTION.subtitle}</p>
          </FadeUp>
          <FadeUp delay={0.1}>
            <Link href="/blog" className={`${LABEL} hit-slop inline-flex items-center gap-2 py-1 outline-none transition-colors hover:text-[var(--color-gold-ink)] focus-visible:text-[var(--color-gold-ink)]`} style={{ color: INK }}>
              {BLOG_SECTION.viewAll}
              <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true"><path d="M4 2l4 4-4 4" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" /></svg>
            </Link>
          </FadeUp>
        </div>
        <BlogGrid posts={posts} />
      </div>
    </section>
  );
}

export default BlogSection;
