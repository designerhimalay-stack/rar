"use client";

import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import { AnimatePresence } from "framer-motion";
import { EnquiryDrawer } from "@/components/enquiry/EnquiryDrawer";
import type { EnquiryOpen } from "@/types/content";

/* ------------------------------------------------------------------------------------------------
 * One enquiry drawer for the whole page. Any section opens it with `useEnquiry().open(...)`:
 * - with nothing, or a subject ("Residential", a category), it shows the client's heading
 *   (feedback 1.4) and starts on "Buy";
 * - with an EnquiryOpen (ENQUIRY_LISTING, enquiryForProperty, enquiryForService in content.ts), it
 *   shows that heading and starts on that choice.
 * The subject appears as a "Regarding" chip and is sent with the message.
 * ---------------------------------------------------------------------------------------------- */

interface EnquiryApi {
  open: (request?: string | EnquiryOpen) => void;
  close: () => void;
  isOpen: boolean;
}

const EnquiryContext = createContext<EnquiryApi | null>(null);

export function EnquiryProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<{ open: boolean; request: EnquiryOpen }>({ open: false, request: {} });
  const open = useCallback((request?: string | EnquiryOpen) => setState({ open: true, request: typeof request === "string" ? { subject: request } : request ?? {} }), []);
  const close = useCallback(() => setState((s) => ({ ...s, open: false })), []);
  const api = useMemo(() => ({ open, close, isOpen: state.open }), [open, close, state.open]);
  return (
    <EnquiryContext.Provider value={api}>
      {children}
      <AnimatePresence>{state.open && <EnquiryDrawer key="enquiry" request={state.request} onClose={close} />}</AnimatePresence>
    </EnquiryContext.Provider>
  );
}

export function useEnquiry(): EnquiryApi {
  const api = useContext(EnquiryContext);
  if (!api) throw new Error("useEnquiry must be used inside EnquiryProvider");
  return api;
}
