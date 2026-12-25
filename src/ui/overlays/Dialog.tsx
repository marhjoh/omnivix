"use client";

import type { ReactNode } from "react";
import { motion, AnimatePresence, MotionConfig } from "framer-motion";
import { useDialog } from "@/src/ui/overlays/useDialog";

/** A dialog in a card. Clicks outside it cancel, and so does what cancels any dialog (`useDialog`). */
export function Dialog({
  open,
  onCancel,
  labelledBy,
  fallbackFocusId,
  children,
}: {
  open: boolean;
  onCancel: () => void;
  labelledBy: string;
  fallbackFocusId: string;
  children: ReactNode;
}) {
  const dialogRef = useDialog<HTMLDivElement>(open, onCancel, fallbackFocusId);

  return (
    <MotionConfig reducedMotion="user">
      {/* Skip the fade when the dialog is open on load (a first visit). It then shows with the first
          paint instead of waiting for JavaScript. Opening it later still fades in. */}
      <AnimatePresence initial={false}>
        {open && (
          // Scrolls when the dialog is taller than the window (short phones, landscape).
          <motion.div
            className="fixed inset-0 z-50 overflow-y-auto"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            <div className="fixed inset-0 bg-black/60 backdrop-blur-xs" />
            {/* Clicks on the area around the dialog (not inside it) cancel, like the backdrop. */}
            <div
              className="relative flex min-h-full items-center justify-center p-4"
              onClick={(e) => e.target === e.currentTarget && onCancel()}
            >
              <motion.div
                ref={dialogRef}
                role="dialog"
                aria-modal="true"
                aria-labelledby={labelledBy}
                className="relative z-10 w-full max-w-md rounded-2xl border border-border bg-surface p-6 sm:p-8"
                initial={{ opacity: 0, scale: 0.95, y: 10 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 10 }}
                transition={{ duration: 0.25 }}
              >
                {children}
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </MotionConfig>
  );
}
