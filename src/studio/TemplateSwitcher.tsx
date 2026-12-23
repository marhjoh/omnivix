"use client";

import { useId, useTransition } from "react";
import { useRouter } from "next/navigation";
import { getTemplates, templateRegistry } from "@/src/templates/registry";
import type { TemplateId } from "@/src/templates/types";
import { studioPath } from "@/src/settings/links";
import {
  DropdownChevron,
  DropdownList,
  DropdownOption,
  DropdownRoot,
} from "@/src/ui/overlays/Dropdown";
import { useDropdown } from "@/src/ui/overlays/useDropdown";
import { highlightFocusClass } from "@/src/ui/classNames";

/** "GitHub Banner" becomes "GitHub" so the name fits the header at every width. */
const shortTitle = (title: string) => title.replace(/ Banner$/, "");

/**
 * The studio header's title, which is also the template picker. Picking a template opens it with
 * its own saved settings. TopBar adds the sliding hover highlight.
 */
export function TemplateSwitcher({ templateId }: { templateId: TemplateId }) {
  const router = useRouter();
  // The next template renders on the server. The spinner shows until it arrives.
  const [switching, startSwitch] = useTransition();
  const dropdown = useDropdown(useId());
  const { open, setOpen, listId, triggerId } = dropdown;
  const templates = getTemplates();
  const { title } = templateRegistry[templateId].meta;
  return (
    <DropdownRoot dropdown={dropdown} className="min-w-0">
      <button
        type="button"
        id={triggerId}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listId : undefined}
        aria-label={`Template: ${title}`}
        aria-busy={switching}
        onClick={() => setOpen((o) => !o)}
        className={`relative z-10 flex h-9 max-w-full min-w-0 items-center gap-1 rounded-full pr-1.5 pl-2.5 text-sm font-semibold text-text ${highlightFocusClass}`}
      >
        {/* Less right padding since the chevron has its own space. Truncates on narrow phones. */}
        <span className="truncate">{shortTitle(title)}</span>
        <DropdownChevron open={open} busy={switching} className="text-muted" />
      </button>
      <DropdownList dropdown={dropdown} label="Templates" floating>
        {templates.map(({ meta }) => (
          <DropdownOption
            key={meta.id}
            selected={meta.id === templateId}
            onSelect={() => {
              dropdown.close();
              if (meta.id !== templateId) startSwitch(() => router.push(studioPath(meta.id)));
            }}
          >
            <span className="whitespace-nowrap">{meta.title}</span>
          </DropdownOption>
        ))}
      </DropdownList>
    </DropdownRoot>
  );
}
