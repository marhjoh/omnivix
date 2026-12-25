import { BarList } from "@/src/admin/charts/BarList";
import { Section } from "@/src/admin/sections/Section";
import { rowsOf, type Totals } from "@/src/admin/summary";
import { SERIES } from "@/src/analytics/series";

export function AgentsSection({ totals }: { totals: Totals }) {
  return (
    <Section title="AI agents" columns={2} startsClosed>
      <BarList title="llms.txt readers" rows={rowsOf(totals, SERIES.llmsReader)} />
      <BarList title="Page visits" rows={rowsOf(totals, SERIES.agentVisit)} />
    </Section>
  );
}
