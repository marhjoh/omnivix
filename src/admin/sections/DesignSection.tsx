import { BarList } from "@/src/admin/charts/BarList";
import { Split } from "@/src/admin/charts/Split";
import { Section } from "@/src/admin/sections/Section";
import { partsOf, rowsOf, type Totals } from "@/src/admin/summary";
import { SERIES } from "@/src/analytics/series";
import { GRID_COLOR_PRESETS } from "@/src/banner/contribution-grid/gridColors";

/** The preset's own color, as banners draw a busy day in the light and the dark theme. */
function gridColor(id: string): string | undefined {
  const levels = GRID_COLOR_PRESETS.find((preset) => preset.id === id)?.gridLevels;
  return levels && `light-dark(${levels.light[3]}, ${levels.dark[3]})`;
}

export function DesignSection({ totals }: { totals: Totals }) {
  return (
    <Section title="Design" columns={2} startsClosed>
      <Split title="App theme" parts={partsOf(totals, SERIES.uiTheme, ["dark", "light"])} />
      <Split title="Credit" parts={partsOf(totals, SERIES.credit, ["none", "chip", "stacked"])} />
      <BarList title="Backgrounds" rows={rowsOf(totals, SERIES.background)} />
      {/* Only three templates have a grid, so the shares say more than the counts. */}
      <BarList
        title="Grid colors"
        rows={rowsOf(totals, SERIES.gridColors, (id) => ({ color: gridColor(id) }))}
        showShares
      />
    </Section>
  );
}
