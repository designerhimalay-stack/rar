"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ChevronLeft, ChevronRight, Expand, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { isRemoteImage } from "@/lib/cms/schema";
import { pauseScroll } from "@/components/LenisProvider";

/* ------------------------------------------------------------------------------------------------
 * PhotoAlbum: a slideshow with album transitions, and a full-screen viewer behind a click.
 *
 * - The stage shows one photo at a time. Changing photo slides the new one in from the side it
 *   comes from while the old one drifts out and fades, with a slight settle in scale: a page turned
 *   in an album rather than a cut. Arrows, thumbnails, swipe (drag) and, once focused, the arrow
 *   keys move through it; `autoplay` advances on its own and pauses while hovered or open.
 * - Clicking the photo opens it full screen (Lightbox): the same transitions, arrow keys, Escape to
 *   close, a counter, and the page's smooth scroll paused while it is open.
 * - Reduced motion: crossfades only, no autoplay.
 * Used by the property page (feedback 1.9) and the hot-deal slideshow (feedback §5).
 * ---------------------------------------------------------------------------------------------- */

export interface AlbumPhoto { src: string; alt: string }

const EASE = [0.22, 1, 0.36, 1] as const;

function slide(reduce: boolean | null) {
  return {
    enter: (dir: number) => (reduce ? { opacity: 0 } : { x: `${dir * 18}%`, opacity: 0, scale: 1.04 }),
    center: { x: "0%", opacity: 1, scale: 1 },
    exit: (dir: number) => (reduce ? { opacity: 0 } : { x: `${dir * -10}%`, opacity: 0, scale: 0.98 }),
  };
}

function useAlbum(count: number, start = 0) {
  const [[index, dir], setState] = useState<[number, number]>([start, 0]);
  const go = useCallback((by: number) => setState(([i]) => [(i + by + count) % count, by >= 0 ? 1 : -1]), [count]);
  const to = useCallback((n: number) => setState(([i]) => [n, n >= i ? 1 : -1]), []);
  return { index: Math.min(index, Math.max(0, count - 1)), dir, go, to };
}

function NavButton({ side, onClick, label, tone }: { side: "left" | "right"; onClick: () => void; label: string; tone: "light" | "dark" }) {
  const Icon = side === "left" ? ChevronLeft : ChevronRight;
  return (
    <button
      type="button"
      aria-label={label}
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
      className={cn(
        "absolute top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full outline-none backdrop-blur-md transition-colors",
        side === "left" ? "left-3" : "right-3",
        tone === "dark" ? "bg-black/55 text-white hover:bg-[var(--color-gold)] hover:text-black focus-visible:bg-[var(--color-gold)] focus-visible:text-black" : "bg-white/80 text-black hover:bg-white",
      )}
    >
      <Icon className="h-5 w-5" strokeWidth={1.5} />
    </button>
  );
}

/* ----------------------------------- lightbox ------------------------------------------------ */

export function Lightbox({ photos, start, onClose }: { photos: AlbumPhoto[]; start: number; onClose: () => void }) {
  const reduce = useReducedMotion();
  const { index, dir, go } = useAlbum(photos.length, start);
  const closeRef = useRef<HTMLButtonElement>(null);
  const variants = slide(reduce);

  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    closeRef.current?.focus({ preventScroll: true });
    const resume = pauseScroll();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      resume();
      opener?.focus({ preventScroll: true });
    };
  }, [go, onClose]);

  if (typeof document === "undefined") return null;
  const photo = photos[index];
  return createPortal(
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label="Photo viewer"
      data-lenis-prevent
      className="fixed inset-0 z-[80] flex items-center justify-center bg-black/95"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.35, ease: EASE }}
      onClick={onClose}
    >
      <div className="absolute inset-x-0 top-0 z-10 flex items-center justify-between p-4 tablet:p-6">
        <p className="font-inter text-[12px] font-medium uppercase tracking-[0.44px] text-white/70" aria-live="polite">
          {index + 1} / {photos.length}
        </p>
        <button ref={closeRef} type="button" aria-label="Close" onClick={onClose} className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full bg-white/10 text-white outline-none transition-colors hover:bg-white/20">
          <X className="h-5 w-5" strokeWidth={1.5} />
        </button>
      </div>
      <div className="relative h-[78vh] w-[92vw] overflow-hidden" onClick={(e) => e.stopPropagation()}>
        <AnimatePresence initial={false} custom={dir} mode="popLayout">
          <motion.div
            key={index}
            custom={dir}
            variants={variants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: 0.7, ease: EASE }}
            className="absolute inset-0"
            drag={photos.length > 1 ? "x" : false}
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.2}
            onDragEnd={(_, info) => info.offset.x < -60 ? go(1) : info.offset.x > 60 ? go(-1) : undefined}
          >
            <Image src={photo.src} alt={photo.alt} fill sizes="92vw" quality={90} unoptimized={isRemoteImage(photo.src)} className="object-contain" draggable={false} />
          </motion.div>
        </AnimatePresence>
        {photos.length > 1 && (
          <>
            <NavButton side="left" tone="dark" label="Previous photo" onClick={() => go(-1)} />
            <NavButton side="right" tone="dark" label="Next photo" onClick={() => go(1)} />
          </>
        )}
      </div>
    </motion.div>,
    document.body,
  );
}

/* ----------------------------------- album --------------------------------------------------- */

export function PhotoAlbum({ photos, aspect = "aspect-[16/10]", autoplay = 0, thumbs = true, swipe = true, tone = "dark", sizes = "(min-width: 1200px) 900px, 100vw", className }: { photos: AlbumPhoto[]; aspect?: string; autoplay?: number; thumbs?: boolean; /** Off inside a swipe carousel, whose own swipe must win. */ swipe?: boolean; tone?: "light" | "dark"; sizes?: string; className?: string }) {
  const reduce = useReducedMotion();
  const { index, dir, go, to } = useAlbum(photos.length);
  const [open, setOpen] = useState(false);
  const [hover, setHover] = useState(false);
  const variants = slide(reduce);

  useEffect(() => {
    if (!autoplay || reduce || hover || open || photos.length < 2) return;
    const t = window.setTimeout(() => go(1), autoplay);
    return () => window.clearTimeout(t);
  }, [autoplay, reduce, hover, open, photos.length, index, go]);

  if (!photos.length) return null;
  const photo = photos[index];

  return (
    <div className={cn("flex w-full flex-col gap-3", className)}>
      <div
        className={cn("group relative w-full overflow-hidden", aspect, tone === "dark" ? "bg-white/5" : "bg-black/5")}
        onPointerEnter={() => setHover(true)}
        onPointerLeave={() => setHover(false)}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") go(1);
          if (e.key === "ArrowLeft") go(-1);
        }}
      >
        <AnimatePresence initial={false} custom={dir} mode="popLayout">
          <motion.button
            key={index}
            type="button"
            aria-label={`Open ${photo.alt || "photo"} full screen (${index + 1} of ${photos.length})`}
            custom={dir}
            variants={variants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: 0.8, ease: EASE }}
            className="absolute inset-0 cursor-zoom-in outline-none"
            onClick={() => setOpen(true)}
            drag={swipe && photos.length > 1 ? "x" : false}
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.15}
            onDragEnd={(_, info) => info.offset.x < -50 ? go(1) : info.offset.x > 50 ? go(-1) : undefined}
          >
            <Image src={photo.src} alt={photo.alt} fill sizes={sizes} quality={90} unoptimized={isRemoteImage(photo.src)} className="object-cover" draggable={false} />
          </motion.button>
        </AnimatePresence>
        <span aria-hidden className="pointer-events-none absolute bottom-3 right-3 z-10 flex items-center gap-2 rounded-full bg-black/60 px-3 py-1.5 font-inter text-[11px] font-medium uppercase tracking-[0.44px] text-white backdrop-blur-md">
          <Expand className="h-3.5 w-3.5" strokeWidth={1.75} />
          {index + 1} / {photos.length}
        </span>
        {photos.length > 1 && (
          <>
            <NavButton side="left" tone={tone} label="Previous photo" onClick={() => go(-1)} />
            <NavButton side="right" tone={tone} label="Next photo" onClick={() => go(1)} />
          </>
        )}
      </div>

      {thumbs && photos.length > 1 && (
        <div className="no-scrollbar flex gap-2 overflow-x-auto" role="group" aria-label="Photos">
          {photos.map((p, i) => (
            <button
              key={`${p.src}-${i}`}
              type="button"
              aria-label={`Show photo ${i + 1}`}
              aria-current={i === index ? "true" : undefined}
              onClick={() => to(i)}
              className={cn("relative h-16 w-24 shrink-0 cursor-pointer overflow-hidden outline-none transition-opacity duration-300", i === index ? "opacity-100" : "opacity-45 hover:opacity-80")}
            >
              <Image src={p.src} alt="" fill sizes="96px" unoptimized={isRemoteImage(p.src)} className="object-cover" draggable={false} />
              {i === index && <span aria-hidden className="absolute inset-0 border-2" style={{ borderColor: "var(--color-gold)" }} />}
            </button>
          ))}
        </div>
      )}

      <AnimatePresence>{open && <Lightbox photos={photos} start={index} onClose={() => setOpen(false)} />}</AnimatePresence>
    </div>
  );
}

export default PhotoAlbum;
