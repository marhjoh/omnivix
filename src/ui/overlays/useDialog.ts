import { useEffect, useEffectEvent, useRef } from "react";

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), summary, [tabindex]:not([tabindex="-1"])';

/** Put on an element that stays usable while a dialog is open, like the toasts. */
export const ABOVE_DIALOGS = { "data-above-dialogs": "" };

/** Makes everything outside the dialog inert, for the mouse, the keyboard and screen readers. */
function makeOthersInert(dialog: HTMLElement): () => void {
  const madeInert: HTMLElement[] = [];
  for (let inside = dialog; inside.parentElement; inside = inside.parentElement) {
    for (const outside of inside.parentElement.children) {
      if (!(outside instanceof HTMLElement) || outside === inside || outside.inert) continue;
      if ("aboveDialogs" in outside.dataset) continue;
      outside.inert = true;
      madeInert.push(outside);
    }
  }
  return () => {
    for (const element of madeInert) element.inert = false;
  };
}

// TypeScript's DOM types don't have it yet: https://developer.mozilla.org/docs/Web/API/CloseWatcher
declare global {
  interface Window {
    CloseWatcher: new () => EventTarget & { destroy(): void };
  }
}

/**
 * Makes the element with the returned ref a dialog while `open`. The rest of the page is
 * inert, Escape and Android's back button cancel, and Tab stays inside it. Its first field gets the
 * focus, with the cursor at the end, or its first button when it has no field. Focus goes back to
 * where it was when it closes.
 */
export function useDialog<T extends HTMLElement>(
  open: boolean,
  onCancel: () => void,
  /** Gets the focus on close when nothing had it before, like for a dialog that's open on load. */
  fallbackFocusId?: string,
) {
  const ref = useRef<T>(null);
  // Not a dependency below, so a new onCancel doesn't move the focus again.
  const cancel = useEffectEvent(onCancel);

  useEffect(() => {
    if (!open || !ref.current) return;
    const dialog = ref.current;
    // Read this before focusing the field. autoFocus would run first and lose it.
    const returnFocusTo = document.activeElement as HTMLElement | null;
    const undoInert = makeOthersInert(dialog);
    const field = dialog.querySelector<HTMLInputElement | HTMLTextAreaElement>("input, textarea");
    if (field) {
      field.focus();
      field.setSelectionRange(field.value.length, field.value.length);
    } else {
      dialog.querySelector<HTMLElement>(FOCUSABLE)?.focus();
    }
    // Hears Escape and Android's back button. Safari lacks it, so Escape is also read as a key.
    const closeWatcher = "CloseWatcher" in window ? new window.CloseWatcher() : null;
    closeWatcher?.addEventListener("close", cancel);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !closeWatcher) {
        cancel();
        return;
      }
      if (e.key !== "Tab") return;
      const focusable = dialog.querySelectorAll<HTMLElement>(FOCUSABLE);
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last?.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first?.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      closeWatcher?.destroy();
      // Before the focus goes back, since an inert element can't take it.
      undoInert();
      const fallback = fallbackFocusId ? document.getElementById(fallbackFocusId) : null;
      (returnFocusTo === document.body ? fallback : returnFocusTo)?.focus();
    };
  }, [open, fallbackFocusId]);

  return ref;
}
