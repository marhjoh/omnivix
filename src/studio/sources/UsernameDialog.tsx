"use client";

import { useState } from "react";
import { ExternalLink } from "lucide-react";
import { usernameFromProfileLink } from "@/src/github/githubUsername";
import { PrefixedInput } from "@/src/ui/PrefixedInput";
import { SourceDialog, SourceDialogActions } from "@/src/studio/sources/SourceDialog";

const TITLE_ID = "username-dialog-title";

const externalActionClass = "btn-secondary h-9 px-3 py-0";

interface UsernameFormProps {
  /** Prefills the field each time the dialog opens. */
  currentUsername: string;
  showContributionsTip: boolean;
  onSubmit: (username: string) => void;
  onCancel: () => void;
}

export function UsernameDialog({ open, ...form }: { open: boolean } & UsernameFormProps) {
  return (
    <SourceDialog
      open={open}
      onCancel={form.onCancel}
      titleId={TITLE_ID}
      title="Set your GitHub username"
      description={
        <p className="text-sm text-muted">
          We&apos;ll use your <strong className="text-text">public data</strong> to personalize your
          banner.
        </p>
      }
    >
      <UsernameForm {...form} />
    </SourceDialog>
  );
}

function UsernameForm({
  currentUsername,
  showContributionsTip,
  onSubmit,
  onCancel,
}: UsernameFormProps) {
  const [value, setValue] = useState(currentUsername);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = value.trim();
    if (trimmed) onSubmit(trimmed);
  }

  return (
    <form onSubmit={handleSubmit}>
      <div className={showContributionsTip ? "mb-3" : "mb-6"}>
        <PrefixedInput
          prefix="https://github.com/"
          placeholder="username"
          autoComplete="username"
          aria-labelledby={TITLE_ID}
          value={value}
          onChange={(e) => setValue(usernameFromProfileLink(e.target.value))}
          clearLabel="Clear username"
          onClear={() => setValue("")}
        />
      </div>

      {showContributionsTip && (
        <div className="mb-6 text-xs">
          <p className="text-center text-muted">
            <strong className="font-semibold text-text">Tip:</strong> turn on private contributions
            to get a more complete banner.
          </p>

          <div className="mt-2 flex flex-wrap justify-center gap-2">
            <a
              href="https://github.com/settings/profile#:~:text=Include%20private%20contributions%20on%20my%20profile"
              target="_blank"
              rel="noopener noreferrer"
              className={externalActionClass}
            >
              <ExternalLink className="h-4 w-4 shrink-0 text-muted" aria-hidden />
              GitHub settings
            </a>

            <a
              href="https://docs.github.com/en/account-and-profile/setting-up-and-managing-your-github-profile/managing-contribution-settings-on-your-profile/showing-your-private-contributions-and-achievements-on-your-profile"
              target="_blank"
              rel="noopener noreferrer"
              className={externalActionClass}
            >
              <ExternalLink className="h-4 w-4 shrink-0 text-muted" aria-hidden />
              GitHub docs
            </a>
          </div>
        </div>
      )}

      <SourceDialogActions
        submitLabel="Set username"
        disabled={!value.trim()}
        onCancel={onCancel}
      />
    </form>
  );
}
