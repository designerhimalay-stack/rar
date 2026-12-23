import type { RefObject } from "react";

/**
 * A form field people never see or reach (off screen, out of the tab order, hidden from screen
 * readers) but that form-filling bots tend to complete. /api/enquiry quietly drops any submission
 * that has it filled.
 */
export function Honeypot({ inputRef }: { inputRef: RefObject<HTMLInputElement | null> }) {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute -left-[10000px] top-0 h-px w-px overflow-hidden">
      <label>
        Website
        <input ref={inputRef} type="text" name="website" tabIndex={-1} autoComplete="off" defaultValue="" />
      </label>
    </div>
  );
}
