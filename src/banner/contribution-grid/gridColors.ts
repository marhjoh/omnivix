import type { Theme } from "@/src/theme/theme";

/** Contribution cell colors, from no contributions to the most. */
export type GridLevels = readonly [string, string, string, string, string];

/** A preset for the "Grid colors" setting, saved as `gridColors`. */
export interface GridColorPreset {
  id: string;
  label: string;
  /** The light ones run from light to dark. Empty days are dark enough to show on a pale photo. */
  gridLevels: Record<Theme, GridLevels>;
}

export const GRID_COLOR_PRESETS = [
  {
    id: "default",
    label: "Default",
    gridLevels: {
      dark: ["#1a222c", "#064320", "#008c38", "#1fb950", "#45f87a"],
      light: ["#d3dae1", "#9be9a8", "#40c463", "#30a14e", "#216e39"],
    },
  },
  {
    id: "alternate",
    label: "Alternate",
    gridLevels: {
      dark: ["#352028", "#6a2535", "#a3384a", "#e04d5c", "#ff7a7a"],
      light: ["#e3d6d9", "#ffb3b3", "#f0717a", "#cf3f50", "#8e2434"],
    },
  },
  {
    id: "ocean",
    label: "Ocean",
    gridLevels: {
      dark: ["#152535", "#1e5580", "#2890d8", "#58a6ff", "#8ecbff"],
      light: ["#d0dae4", "#a3d1ff", "#58a6ff", "#1f7ad1", "#0b4a85"],
    },
  },
  {
    id: "sunset",
    label: "Sunset",
    gridLevels: {
      dark: ["#3d2a45", "#6c3560", "#a04578", "#d8568a", "#ff8fb8"],
      light: ["#e0d5de", "#ffb3cf", "#ee7fae", "#c04a86", "#7d2c5c"],
    },
  },
  // For the AI usage banner. Level 3 is the brand's own color in both versions.
  {
    id: "claude",
    label: "Claude",
    gridLevels: {
      dark: ["#2c2320", "#5e3324", "#9b4c33", "#d97757", "#f5a98a"],
      light: ["#e2dbd7", "#fbbfa3", "#ec9a78", "#d97757", "#97452a"],
    },
  },
  {
    id: "openai",
    label: "OpenAI",
    gridLevels: {
      dark: ["#1b2622", "#0b4a3b", "#0e7a60", "#10a37f", "#5fd4b0"],
      light: ["#d0dad7", "#9fdfca", "#56c2a3", "#10a37f", "#0a5a46"],
    },
  },
] as const satisfies readonly GridColorPreset[];

export type GridColorsId = (typeof GRID_COLOR_PRESETS)[number]["id"];

export const GRID_COLOR_IDS: readonly GridColorsId[] = GRID_COLOR_PRESETS.map(
  (preset) => preset.id,
);

export const DEFAULT_GRID_COLORS_ID: GridColorsId = "default";

export function gridColorsById(id: unknown): GridColorPreset {
  return GRID_COLOR_PRESETS.find((preset) => preset.id === id) ?? GRID_COLOR_PRESETS[0];
}
