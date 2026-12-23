"use client";

import { TileGroup } from "@/src/studio/fields/TileGroup";
import { GRID_COLOR_PRESETS } from "@/src/banner/contribution-grid/gridColors";
import controls from "@/src/studio/controls.module.css";

export function GridColorsPicker({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (id: string) => void;
}) {
  return (
    <TileGroup
      label={label}
      columns={2}
      tileClassName={controls.colorTile}
      options={GRID_COLOR_PRESETS.map((preset) => ({ ...preset, value: preset.id }))}
      value={value}
      onChange={onChange}
    >
      {(preset) => (
        <>
          <span className={controls.colorStrip} aria-hidden>
            {preset.gridLevels.slice(1).map((color) => (
              <span key={color} style={{ backgroundColor: color }} />
            ))}
          </span>
          <span className="truncate text-left">{preset.label}</span>
        </>
      )}
    </TileGroup>
  );
}
