"use client";

import type { ReactNode } from "react";
import { X } from "lucide-react";
import { AnimatePresence, motion, MotionConfig } from "framer-motion";
import { useDialog } from "@/src/ui/overlays/useDialog";

/** The close button's size plus a gap. Content that reaches the top right corner should leave it. */
export const CLOSE_BUTTON_ROOM = 52;

/**
 * Covers the screen with `children` for a closer look. A tap anywhere or the close button closes
 * it, and so does what cancels any dialog (`useDialog`).
 */
export function FullScreenDialog({
  open,
  onClose,
  label,
  children,
}: {
  open: boolean;
  onClose: () => void;
  label: string;
  children: ReactNode;
}) {
  const dialogRef = useDialog<HTMLDivElement>(open, onClose);

  return (
    <MotionConfig reducedMotion="user">
      <AnimatePresence>
        {open && (
          <motion.div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-label={label}
            className="fixed inset-0 z-50 bg-bg p-4"
            onClick={onClose}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.25 }}
          >
            {children}
            {/* Needs no handler of its own: the dialog closes on every click. */}
            <button
              type="button"
              aria-label="Close"
              className="btn-secondary absolute top-4 right-4 h-11 w-11 p-0"
            >
              <X size={18} aria-hidden />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </MotionConfig>
  );
}
