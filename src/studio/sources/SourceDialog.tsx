"use client";

import type { ReactNode } from "react";
import { ThemedIcon } from "@/src/theme/ThemedBrand";
import { Dialog } from "@/src/ui/overlays/Dialog";
import { PREVIEW_ACTION_ID } from "@/src/studio/preview/PreviewMessage";

export function SourceDialog({
  open,
  onCancel,
  titleId,
  title,
  description,
  children,
}: {
  open: boolean;
  onCancel: () => void;
  /** The title's id, so a field can use the title as its name. */
  titleId: string;
  title: string;
  description: ReactNode;
  children: ReactNode;
}) {
  return (
    <Dialog
      open={open}
      onCancel={onCancel}
      labelledBy={titleId}
      fallbackFocusId={PREVIEW_ACTION_ID}
    >
      <div className="mb-6 text-center">
        <ThemedIcon className="mx-auto mb-4 h-10 w-10" size={40} />
        <h2 id={titleId} className="mb-1 text-lg font-bold">
          {title}
        </h2>
        {description}
      </div>
      {children}
    </Dialog>
  );
}

export function SourceDialogActions({
  submitLabel,
  disabled,
  onCancel,
}: {
  submitLabel: string;
  disabled: boolean;
  onCancel: () => void;
}) {
  return (
    <div className="flex flex-col gap-2">
      <button
        type="submit"
        className="btn-primary h-10 w-full justify-center py-0"
        disabled={disabled}
      >
        {submitLabel}
      </button>
      <button
        type="button"
        onClick={onCancel}
        className="btn-secondary h-10 w-full justify-center py-0"
      >
        Cancel
      </button>
    </div>
  );
}
