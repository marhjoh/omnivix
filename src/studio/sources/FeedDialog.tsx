"use client";

import { useState } from "react";
import { FEED_LINK_MAX_LENGTH, feedLinkFrom } from "@/src/feeds/feed";
import { PrefixedInput } from "@/src/ui/PrefixedInput";
import { SourceDialog, SourceDialogActions } from "@/src/studio/sources/SourceDialog";

/** The field shows `https://` in front, so a pasted link loses its own. */
function withoutScheme(link: string): string {
  return link.replace(/^\s*https?:\/\//i, "");
}

interface FeedFormProps {
  /** Prefills the field each time the dialog opens. */
  currentFeed: string;
  onSubmit: (feed: string) => void;
  onCancel: () => void;
  /** Shows a link it can't use in a toast. */
  onError: (message: string) => void;
}

/**
 * Asks for a feed link, like UsernameDialog asks for a username. A profile link on dev.to, Medium,
 * Hashnode or Substack is saved as its feed link.
 */
export function FeedDialog({ open, ...form }: { open: boolean } & FeedFormProps) {
  return (
    <SourceDialog
      open={open}
      onCancel={form.onCancel}
      titleId="feed-dialog-title"
      title="Add your feed"
      description={
        <p className="text-sm text-balance text-muted">
          We&apos;ll show the newest posts from your{" "}
          <strong className="text-text">blog&apos;s feed</strong>.
        </p>
      }
    >
      <FeedForm {...form} />
    </SourceDialog>
  );
}

/** Mounts each time the dialog opens, so the field starts from the current feed. */
function FeedForm({ currentFeed, onSubmit, onCancel, onError }: FeedFormProps) {
  const [draft, setDraft] = useState(() => withoutScheme(currentFeed));

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const result = feedLinkFrom(`https://${draft.trim()}`);
    if (result.ok) onSubmit(result.link);
    else onError(result.message);
  }

  return (
    <form onSubmit={handleSubmit}>
      <div className="mb-3">
        <PrefixedInput
          prefix="https://"
          inputMode="url"
          autoComplete="url"
          maxLength={FEED_LINK_MAX_LENGTH}
          placeholder="blog.com/rss.xml"
          aria-label="Feed link"
          value={draft}
          onChange={(e) => setDraft(withoutScheme(e.target.value))}
          clearLabel="Clear feed link"
          onClear={() => setDraft("")}
        />
      </div>

      <p className="mb-6 text-center text-xs text-muted">
        <strong className="font-semibold text-text">Tip:</strong> a dev.to, Medium, Hashnode or
        Substack profile link works too.
      </p>

      <SourceDialogActions submitLabel="Use feed" disabled={!draft.trim()} onCancel={onCancel} />
    </form>
  );
}
