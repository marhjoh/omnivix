"use client";

import { Fragment, useState } from "react";
import { Check, Copy } from "lucide-react";
import { encodeAiUsage } from "@/src/templates/ai-usage/aiUsage";
import { CCUSAGE_COMMAND, readCcusage } from "@/src/templates/ai-usage/ccusage";
import { SourceDialog, SourceDialogActions } from "@/src/studio/sources/SourceDialog";

interface UsageFormProps {
  onSubmit: (usage: string) => void;
  onCancel: () => void;
  onError: (message: string) => void;
}

/** Only the `usage` setting made from the paste is kept, not the JSON. */
export function UsageDialog({ open, ...form }: { open: boolean } & UsageFormProps) {
  return (
    <SourceDialog
      open={open}
      onCancel={form.onCancel}
      titleId="usage-dialog-title"
      title="Set your AI usage"
      description={
        <p className="text-sm text-muted">
          Run this in your <strong className="text-text">terminal</strong>, then paste the output.
        </p>
      }
    >
      <UsageForm {...form} />
    </SourceDialog>
  );
}

/** Mounts each time the dialog opens, so the field starts empty. */
function UsageForm({ onSubmit, onCancel, onError }: UsageFormProps) {
  const [draft, setDraft] = useState("");
  const [copied, setCopied] = useState(false);

  function copyCommand() {
    // The command stays on screen to select by hand if the clipboard is blocked.
    navigator.clipboard.writeText(CCUSAGE_COMMAND).then(
      () => setCopied(true),
      () => {},
    );
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const result = readCcusage(draft);
    if (result.ok) onSubmit(encodeAiUsage(result.usage));
    else onError(result.message);
  }

  return (
    <form onSubmit={handleSubmit}>
      <div className="mb-3 flex items-center gap-2 rounded-lg border border-border px-3 py-2">
        <code className="min-w-0 flex-1 text-xs">
          {/* Wraps only between words, not at the dashes in --by-agent. */}
          {CCUSAGE_COMMAND.split(" ").map((word, i) => (
            <Fragment key={word}>
              {i > 0 && " "}
              <span className="whitespace-nowrap">{word}</span>
            </Fragment>
          ))}
        </code>
        <button
          type="button"
          onClick={copyCommand}
          aria-label={copied ? "Command copied" : "Copy command"}
          className="btn-ghost shrink-0 rounded p-1"
        >
          {copied ? (
            <Check className="h-4 w-4 text-accent" aria-hidden />
          ) : (
            <Copy className="h-4 w-4 text-muted" aria-hidden />
          )}
        </button>
      </div>

      <textarea
        rows={6}
        spellCheck={false}
        placeholder="Paste the output here"
        aria-label="ccusage output"
        className="field-input mb-6 block resize-y font-mono text-xs"
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
      />

      <SourceDialogActions submitLabel="Set usage" disabled={!draft.trim()} onCancel={onCancel} />
    </form>
  );
}
