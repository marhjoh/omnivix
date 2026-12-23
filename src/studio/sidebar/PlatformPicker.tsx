"use client";

import { useId } from "react";
import {
  BANNER_FORMAT_IDS,
  BANNER_FORMATS,
  type PlatformId,
  platformOf,
} from "@/src/banner/formats";
import {
  DropdownGroupLabel,
  DropdownList,
  DropdownOption,
  DropdownRoot,
  DropdownTrigger,
} from "@/src/ui/overlays/Dropdown";
import { useDropdown } from "@/src/ui/overlays/useDropdown";
import { PlatformIcon } from "@/src/banner/PlatformIcon";
import { FieldWrapper } from "@/src/ui/FieldLabel";
import type { StudioSettings } from "@/src/templates/types";

/**
 * The platform the banner is for. Platforms are grouped by banner format, and every platform in a
 * group gets the same image.
 */
export function PlatformPicker({
  label,
  settings,
  onChange,
}: {
  label: string;
  settings: StudioSettings;
  onChange: (platform: PlatformId) => void;
}) {
  const id = useId();
  const dropdown = useDropdown(id);
  const current = platformOf(settings);
  return (
    <FieldWrapper label={label} htmlFor={id}>
      <DropdownRoot dropdown={dropdown} className="relative">
        <DropdownTrigger dropdown={dropdown}>
          <span className="flex min-w-0 items-center gap-2">
            <span className="text-muted">
              <PlatformIcon icon={current.id} size={14} />
            </span>
            <span className="truncate">
              {current.name} ({BANNER_FORMATS[settings.format].label})
            </span>
          </span>
        </DropdownTrigger>
        <DropdownList dropdown={dropdown} label={label}>
          {BANNER_FORMAT_IDS.map((key) => {
            const format = BANNER_FORMATS[key];
            return (
              <div key={key}>
                <DropdownGroupLabel>
                  {format.label}{" "}
                  <span className="font-normal text-muted">
                    ({format.width} × {format.height})
                  </span>
                </DropdownGroupLabel>
                {format.platforms.map((platform) => (
                  <DropdownOption
                    key={platform.id}
                    selected={platform.id === current.id}
                    onSelect={() => {
                      onChange(platform.id);
                      dropdown.close();
                    }}
                  >
                    {/* In the name, not the check's column, so the selected one keeps its icon. */}
                    <span className="flex items-center gap-2">
                      <span className="text-muted">
                        <PlatformIcon icon={platform.id} />
                      </span>
                      {platform.name}
                    </span>
                  </DropdownOption>
                ))}
              </div>
            );
          })}
        </DropdownList>
      </DropdownRoot>
    </FieldWrapper>
  );
}
