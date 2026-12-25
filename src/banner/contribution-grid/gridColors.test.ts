import { expect, it } from "vitest";
import { GRID_COLOR_PRESETS } from "./gridColors";

const brightness = (hex: string) => {
  const [red, green, blue] = [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16));
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
};

it.each(GRID_COLOR_PRESETS)(
  "$label gets brighter with more contributions in dark and darker in light",
  ({ gridLevels }) => {
    const dark = gridLevels.dark.map(brightness);
    const light = gridLevels.light.map(brightness);
    expect(dark).toEqual(dark.toSorted((a, b) => a - b));
    expect(light).toEqual(light.toSorted((a, b) => b - a));
  },
);
