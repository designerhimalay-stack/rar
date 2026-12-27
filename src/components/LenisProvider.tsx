"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import { layoutTop } from "@/lib/motion";

/* ------------------------------------------------------------------------------------------------
 * Global smooth scrolling.
 *
 * Lenis on <html>; framer-motion's useScroll reads the window scroll Lenis drives, so every
 * scroll-linked animation stays in sync.
 *
 * The feel is taken from the project reference (measured 2026-09-19 from its live
 * Locomotive Scroll instance, `document.querySelector(".js-page-content").scroller`):
 *
 * - lerp 0.06 (Locomotive's and Lenis's default is 0.1). Each frame closes 6% of the remaining
 *   distance, so a flick keeps gliding for about 1.5s instead of 1s: 50% of the way at ~0.2s, 90%
 *   at ~0.65s, 99% at ~1.3s.
 * - Wheel steps are scaled by 0.4 of the browser's LEGACY wheel delta (virtual-scroll's
 *   `mouseMultiplier: 0.4` on `wheelDeltaY`), not of the pixel delta. The legacy delta is 120 per
 *   mouse notch and 3 per pixel on trackpads, so a notch moves 48px (less than native) while a
 *   trackpad swipe moves 1.2x its native distance: "scroll a little and it carries on". Lenis only
 *   exposes the pixel delta, so the rule is applied in `virtualScroll`, which runs before Lenis
 *   consumes an event. Browsers without the legacy delta (Firefox) get the pixel delta x 1.2 x 0.4.
 * - Touch stays native (Lenis's default). The source smooths touch too (`smartphone: {smooth:
 *   true}`, touchMultiplier 2); flip `syncTouch` on here to match if wanted.
 * - `respectReducedMotion` (Lenis default) drops the smoothing for users who asked for less motion.
 *
 * In-page anchors (`<a href="#id">`) are handled here rather than with Lenis's own `anchors`
 * option: several sections are pinned with `position: sticky`, and a stuck section's bounding box
 * is not where it lives in the document, so the target is resolved with `layoutTop()` (sticky-safe)
 * and scrolled to over ANCHOR_DURATION. `pauseScroll()` lets overlays (the enquiry drawer) hold the
 * page still while they are open.
 *
 * Transition snap (added on 2026-12-22; client's email of 2026-12-21, §1: "the page transition stops
 * halfway instead of scrolling fully to the next section"). Sections register the scroll ranges in
 * which they are part-way through a transition (`registerSnapZone`): the hero's shrink, each stepped
 * panel's rise over the one before, the areas' spread. When the visitor stops scrolling inside one,
 * the page carries on to the end of that range in the direction they were going (back to its start
 * when they were scrolling up), so a transition never rests half done. The check runs SNAP_IDLE ms
 * after the last wheel or key input, against where Lenis is heading (its target), so the glide simply
 * bends to the range's end; for other input (scrollbar drag) it runs once the scroll comes to rest.
 * Desktop only (phones keep their native momentum), off for reduced motion and while an overlay
 * holds the page; new input during a snap takes over at once.
 * ---------------------------------------------------------------------------------------------- */

/** Per-frame interpolation toward the target (source: 0.06). */
const LERP = 0.06;
/** Scale applied to the legacy wheel delta (source: virtual-scroll `mouseMultiplier: 0.4`). */
const WHEEL_MULTIPLIER = 0.4;
/** Legacy delta per pixel when the browser gives none: 120 per 100px notch. */
const LEGACY_PER_PIXEL = 1.2;
/** Anchor travel time (s), with an expo-out settle. */
const ANCHOR_DURATION = 1.4;
const anchorEase = (t: number) => 1 - Math.pow(1 - t, 4);

type LegacyWheelEvent = WheelEvent & { wheelDeltaX?: number; wheelDeltaY?: number };

/** Wait after the last wheel or key input before checking for a half-done transition (ms). */
const SNAP_IDLE = 140;
/** Same, after the scroll comes to rest from any other input (ms). */
const SNAP_REST = 220;
/** Inside a zone means more than this far from both of its ends (px). */
const SNAP_EDGE = 4;
const SNAP_QUERY = "(min-width: 1200px)";
const snapEase = (t: number) => 1 - Math.pow(1 - t, 3);

/** A transition's scroll range in document px, read when needed (layouts move), or null when off. */
export type SnapZone = () => { start: number; end: number } | null;
const zones = new Set<SnapZone>();

/** Register a transition range the page should never rest inside; returns the unregister function. */
export function registerSnapZone(zone: SnapZone): () => void {
  zones.add(zone);
  return () => {
    zones.delete(zone);
  };
}

let instance: Lenis | null = null;

/** Stop the page scrolling (e.g. behind a drawer); returns the function that resumes it. */
export function pauseScroll(): () => void {
  instance?.stop();
  return () => instance?.start();
}

/**
 * Smooth-scroll to an in-page target, sticky-safe. A target may carry `data-anchor-offset="64"` to
 * land that far below the viewport top, so its first line is not left under the fixed navbar; the
 * pinned panels need none because they already hold that space open themselves.
 */
export function scrollToAnchor(target: string | HTMLElement) {
  const el = typeof target === "string" ? document.getElementById(target.replace(/^#/, "")) : target;
  if (!el) return false;
  const offset = Number(el.dataset.anchorOffset ?? 0) || 0;
  const top = el.id === "top" ? 0 : Math.max(0, layoutTop(el) - offset);
  if (instance) instance.scrollTo(top, { duration: ANCHOR_DURATION, easing: anchorEase });
  else window.scrollTo({ top, behavior: "smooth" });
  return true;
}

export function LenisProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    if ("scrollRestoration" in window.history) {
      window.history.scrollRestoration = "manual";
    }
    const nav = performance.getEntriesByType?.("navigation")?.[0] as PerformanceNavigationTiming | undefined;
    const isReload = nav?.type === "reload";
    const startAtTop = isReload || !window.location.hash;
    if (isReload && window.location.hash) {
      window.history.replaceState(null, "", window.location.pathname + window.location.search);
    }
    if (startAtTop) {
      window.scrollTo(0, 0);
    }

    const lenis = new Lenis({
      autoRaf: true,
      lerp: LERP,
      smoothWheel: true,
      virtualScroll: (data) => {
        if (data.event.type !== "wheel") return true;
        const e = data.event as LegacyWheelEvent;
        // Locomotive/virtual-scroll: delta = (wheelDelta || -pixelDelta) * mouseMultiplier, sign flipped.
        data.deltaY = (e.wheelDeltaY ? -e.wheelDeltaY : data.deltaY * LEGACY_PER_PIXEL) * WHEEL_MULTIPLIER;
        data.deltaX = (e.wheelDeltaX ? -e.wheelDeltaX : data.deltaX * LEGACY_PER_PIXEL) * WHEEL_MULTIPLIER;
        return true;
      },
    });
    instance = lenis;

    let rafTop = 0;
    let hashTimer = 0;
    if (startAtTop) {
      lenis.scrollTo(0, { immediate: true, force: true });
      rafTop = window.requestAnimationFrame(() => {
        window.scrollTo(0, 0);
        lenis.scrollTo(0, { immediate: true, force: true });
      });
    } else if (window.location.hash.length > 1) {
      hashTimer = window.setTimeout(() => {
        scrollToAnchor(window.location.hash);
      }, 120);
    }
    const onBeforeUnload = () => {
      window.scrollTo(0, 0);
    };
    window.addEventListener("beforeunload", onBeforeUnload);

    // Same-page anchors: resolve the target's true document position and glide there.
    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const a = (event.target as HTMLElement | null)?.closest?.("a[href*='#']") as HTMLAnchorElement | null;
      if (!a) return;
      // Only same-page targets ("#work" or "/#work" while on "/"); other pages navigate normally.
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin || url.pathname !== location.pathname || url.hash.length < 2) return;
      if (scrollToAnchor(url.hash)) {
        event.preventDefault();
        history.replaceState(null, "", url.hash);
      }
    };
    document.addEventListener("click", onClick);

    // Transition snap (see the header).
    const desktop = window.matchMedia(SNAP_QUERY);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let snapping = false;
    let direction: 1 | -1 = 1;
    let timer = 0;
    const check = (position: number) => {
      if (snapping || !desktop.matches || reduced.matches || lenis.isStopped) return;
      for (const zone of zones) {
        const range = zone();
        if (!range || range.end - range.start < SNAP_EDGE * 4) continue;
        if (position <= range.start + SNAP_EDGE || position >= range.end - SNAP_EDGE) continue;
        const to = direction > 0 ? range.end : range.start;
        const distance = Math.abs(to - position);
        snapping = true;
        lenis.scrollTo(to, {
          duration: Math.min(1.2, Math.max(0.5, (distance / window.innerHeight) * 1.1)),
          easing: snapEase,
          onComplete: () => {
            snapping = false;
          },
        });
        return;
      }
    };
    const schedule = (delay: number, read: () => number) => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => check(read()), delay);
    };
    // Wheel and keys: decide early, against where the glide is heading.
    const onWheel = (event: WheelEvent) => {
      if (Math.abs(event.deltaY) < 1) return;
      snapping = false; // new input takes over a snap in progress
      direction = event.deltaY > 0 ? 1 : -1;
      schedule(SNAP_IDLE, () => lenis.targetScroll);
    };
    const KEYS: Record<string, 1 | -1> = { ArrowDown: 1, PageDown: 1, " ": 1, ArrowUp: -1, PageUp: -1 };
    const onKey = (event: KeyboardEvent) => {
      const dir = KEYS[event.key];
      if (!dir || (event.target as HTMLElement | null)?.closest?.("input, textarea, select, [contenteditable]")) return;
      snapping = false;
      direction = event.key === " " && event.shiftKey ? -1 : dir;
      schedule(SNAP_IDLE + 200, () => lenis.targetScroll);
    };
    // Anything else (scrollbar, programmatic scrolls end in place): once the scroll is at rest.
    const onScroll = () => {
      if (snapping || lenis.isScrolling === "smooth") return;
      if (lenis.direction) direction = lenis.direction > 0 ? 1 : -1;
      schedule(SNAP_REST, () => lenis.actualScroll);
    };
    window.addEventListener("wheel", onWheel, { passive: true });
    window.addEventListener("keydown", onKey);
    const offScroll = lenis.on("scroll", onScroll);

    return () => {
      window.cancelAnimationFrame(rafTop);
      window.clearTimeout(hashTimer);
      window.removeEventListener("beforeunload", onBeforeUnload);
      document.removeEventListener("click", onClick);
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("keydown", onKey);
      offScroll();
      window.clearTimeout(timer);
      lenis.destroy();
      instance = null;
    };
  }, []);
  return <>{children}</>;
}
