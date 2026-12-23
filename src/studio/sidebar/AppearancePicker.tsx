"use client";

import { Moon, Sun } from "lucide-react";
import { TileGroup } from "@/src/studio/fields/TileGroup";
import { useTheme } from "@/src/theme/ThemeProvider";
import type { Theme } from "@/src/theme/theme";
import controls from "@/src/studio/controls.module.css";

const APPEARANCES: Array<{ value: Theme; label: string; icon: typeof Sun }> = [
  { value: "light", label: "Light", icon: Sun },
  { value: "dark", label: "Dark", icon: Moon },
];

/**
 * Light or dark mode for the whole app, including the banner's text and panels. It isn't a
 * template setting. It's saved in the theme cookie and shows in every template's Style group.
 */
export function AppearancePicker() {
  const { theme, setTheme } = useTheme();
  return (
    <TileGroup
      label="Appearance"
      columns={2}
      tileClassName={controls.appearanceTile}
      options={APPEARANCES}
      value={theme}
      onChange={setTheme}
    >
      {({ label, icon: Icon }) => (
        <>
          <Icon className="h-[18px] w-[18px] text-muted" aria-hidden />
          <span>{label}</span>
        </>
      )}
    </TileGroup>
  );
}
