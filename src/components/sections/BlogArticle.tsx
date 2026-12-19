import Image from "next/image";
import Link from "next/link";
import { FadeUp } from "@/components/motion/FadeUp";
import { TextReveal } from "@/components/motion/TextReveal";
import { BLOG_LINE, BlogGrid } from "@/components/sections/BlogSection";
import { dateLabel, parseBody, readingMinutes, sortedPosts, type BlogPost } from "@/lib/blog";
import { CONTENT, HEADING_PAGE, LABEL } from "@/lib/design";

/* ------------------------------------------------------------------------------------------------
 * BlogArticle: one journal post at /blog/[slug].
 *
 * The property page's cover (photo, darkening gradient, label and title over it), then a single
 * reading column on cream: the byline and date, the body set at a comfortable measure, and the
 * other posts underneath.
 * ---------------------------------------------------------------------------------------------- */

const GOLD = "var(--color-gold-ink)";
const INK = "var(--color-ink)";
const INK_SOFT = "var(--color-ink-2)";

export function BlogArticle({ post }: { post: BlogPost }) {
  const blocks = parseBody(post.body);
  const more = sortedPosts().filter((p) => p.slug !== post.slug).slice(0, 3);

  return (
    <article className="w-full bg-cream">
      {/* cover */}
      <div className="relative h-[60svh] min-h-[440px] w-full overflow-hidden bg-black">
        <Image src={post.cover.src} alt={post.cover.alt} fill priority sizes="100vw" className="object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/45 to-black/25" />
        <div className="absolute inset-x-0 bottom-0 mx-auto flex w-full max-w-[1600px] flex-col gap-4 px-5 pb-10 tablet:px-10 tablet:pb-14">
          <FadeUp onMount delay={0.2}>
            <Link href="/blog" className={`${LABEL} hit-slop inline-flex items-center gap-2 py-1 text-white/70 outline-none transition-colors hover:text-white focus-visible:text-white`}>
              <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true" style={{ transform: "scaleX(-1)" }}><path d="M4 2l4 4-4 4" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" /></svg>
              Journal
            </Link>
          </FadeUp>
          <p className={LABEL} style={{ color: "var(--color-gold-light)" }}>{post.topic}</p>
          <TextReveal as="h1" preset="hero-heading" startOnMount delay={0.15} text={post.title} className={`max-w-[1100px] text-white ${HEADING_PAGE}`} />
        </div>
      </div>

      {/* body */}
      <div className={`${CONTENT} py-14 desktop:py-20`}>
        <div className="mx-auto flex w-full max-w-[680px] flex-col">
          <p className={`${LABEL} flex flex-wrap items-center gap-x-2 gap-y-1 border-b border-dashed pb-5`} style={{ color: INK_SOFT, borderColor: BLOG_LINE }}>
            <span style={{ color: GOLD }}>{post.author}</span>
            <span aria-hidden="true">·</span>
            <time dateTime={post.date}>{dateLabel(post.date)}</time>
            <span aria-hidden="true">·</span>
            <span>{readingMinutes(post)} min read</span>
          </p>

          <div className="flex flex-col pt-8">
            {blocks.map((block, i) =>
              block.type === "h2" ? (
                <h2 key={i} className="mb-4 mt-10 font-display text-[26px] font-medium leading-[1.2] tracking-[-0.02em] tablet:text-[30px]" style={{ color: INK }}>
                  {block.text}
                </h2>
              ) : (
                <p key={i} className="mb-6 font-inter text-[17px] leading-[1.7] tablet:text-[18px]" style={{ color: INK }}>
                  {block.text}
                </p>
              ),
            )}
          </div>
        </div>
      </div>

      {/* more */}
      {more.length > 0 && (
        <div className={`${CONTENT} border-t border-dashed pb-20 pt-14 tablet:pb-28`} style={{ borderColor: BLOG_LINE }}>
          <p className={`${LABEL} mb-10`} style={{ color: GOLD }}>More from the journal</p>
          <BlogGrid posts={more} />
        </div>
      )}
    </article>
  );
}

export default BlogArticle;
