import { BarList } from "@/src/admin/charts/BarList";
import { Split } from "@/src/admin/charts/Split";
import { Section, Stack } from "@/src/admin/sections/Section";
import { partsOf, rowsOf, type Totals } from "@/src/admin/summary";
import { SERIES } from "@/src/analytics/series";

export function DesignSection({ totals }: { totals: Totals }) {
  return (
    <Section title="Design" startsClosed>
      <Stack>
        <Split title="App theme" parts={partsOf(totals, SERIES.uiTheme, ["dark", "light"])} />
        <BarList title="Backgrounds" rows={rowsOf(totals, SERIES.background)} />
      </Stack>
      <Stack>
        <Split title="Credit" parts={partsOf(totals, SERIES.credit, ["none", "chip", "stacked"])} />
        <BarList title="Grid colors" rows={rowsOf(totals, SERIES.gridColors)} />
      </Stack>
    </Section>
  );
}
