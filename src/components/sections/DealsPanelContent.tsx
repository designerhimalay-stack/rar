"use client";

import { DealsCards } from "@/components/sections/DealsCards";
import { TextReveal } from "@/components/motion/TextReveal";
import { useSiteContent } from "@/lib/cms/context";

/**
 * Content of the fourth section's black panel: a header on the right (the panel's notch is
 * top-left, so the right part keeps the full height) and, below it, the hot-deals bento in the card
 * language taken from the project reference. The header uses the third section's type, in white.
 * The property's name under the heading was removed at the client's request (feedback §5); the
 * details card in the bento links to the property instead.
 */
export function DealsPanelContent() {
  const { deals } = useSiteContent();
  return (
    <div className="flex w-full flex-col items-stretch gap-10 tablet:gap-14">
      <div className="flex w-full flex-col items-end gap-4 text-right tablet:ml-auto tablet:max-w-[calc(50%-10px)]">
        <p className="font-inter text-[11px] font-medium uppercase leading-[14px] tracking-[0.44px] text-white/50">
          {deals.eyebrow}
        </p>
        <TextReveal
          as="h2"
          text={deals.heading}
          className="font-display text-[32px] font-normal uppercase leading-[1.1] tracking-[-0.02em] text-white/70 tablet:text-[50px] tablet:leading-[55px]"
        />
      </div>
      <DealsCards />
    </div>
  );
}

export default DealsPanelContent;
