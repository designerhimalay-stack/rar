"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { BrandMark, DEFAULT_LOGO } from "@/components/ui/BrandMark";
import { useSiteContent } from "@/lib/cms/context";

/**
 * OpeningSplash
 *
 * Plays once when a visitor opens or refreshes the website link: a solid black screen with the
 * RAR logo drawing itself in immediately (house outline, roof-peak gold glint, rising monogram,
 * wordmark wipe), followed by a crisp fade reveal into the homepage.
 */
let splashShownInSession = false;

const HOLD_MS = 2150;
const REDUCED_HOLD_MS = 400;

export function OpeningSplash() {
  const { brand } = useSiteContent();
  const reduced = useReducedMotion();
  const [visible, setVisible] = useState(() => !splashShownInSession);

  useEffect(() => {
    if (!visible) return;
    const prevOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";

    const timer = window.setTimeout(
      () => {
        splashShownInSession = true;
        setVisible(false);
        document.documentElement.style.overflow = prevOverflow;
      },
      reduced ? REDUCED_HOLD_MS : HOLD_MS,
    );

    return () => {
      window.clearTimeout(timer);
      document.documentElement.style.overflow = prevOverflow;
    };
  }, [visible, reduced]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="opening-splash"
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-[100] flex flex-col items-center justify-center bg-black"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        >
          <div
            className="pointer-events-none absolute h-[340px] w-[480px] max-w-[90vw] rounded-full opacity-40 blur-3xl"
            style={{ background: "radial-gradient(circle, rgba(201,169,98,0.34) 0%, rgba(0,0,0,0) 70%)" }}
          />
          <motion.div
            initial={reduced ? false : { scale: 0.96, opacity: 0.95 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 1.4, ease: [0.16, 1, 0.3, 1] }}
            className="relative flex flex-col items-center gap-7"
          >
            <BrandMark logo={brand?.logo ?? DEFAULT_LOGO} size="splash" animated alwaysFromBlank speedScale={0.82} />
            <div className="h-px w-36 overflow-hidden bg-white/10 tablet:w-48">
              <motion.div
                className="h-full w-full origin-left"
                style={{ background: "linear-gradient(90deg, rgba(201,169,98,0.2) 0%, var(--color-gold-light) 60%, rgba(201,169,98,0.2) 100%)" }}
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: reduced ? 0.3 : 1.85, ease: [0.22, 1, 0.36, 1] }}
              />
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default OpeningSplash;
