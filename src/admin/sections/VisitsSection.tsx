import { BarList } from "@/src/admin/charts/BarList";
import { Funnel } from "@/src/admin/charts/Funnel";
import { Split } from "@/src/admin/charts/Split";
import { countryFlag } from "@/src/admin/labels";
import { Section } from "@/src/admin/sections/Section";
import { partsOf, rowsOf, type Totals } from "@/src/admin/summary";
import { visitorsField } from "@/src/analytics/counters";
import { SERIES } from "@/src/analytics/series";

export function VisitsSection({ totals }: { totals: Totals }) {
  const landingViews = totals[`${SERIES.page}:/`] ?? 0;
  return (
    <Section title="Visits" columns={3}>
      <Funnel
        title="From visit to export"
        steps={[
          { label: "Visited", count: totals[visitorsField("site")] ?? 0 },
          { label: "Opened the studio", count: totals[visitorsField("studio")] ?? 0 },
          { label: "Downloaded or copied", count: totals[visitorsField("export")] ?? 0 },
        ]}
      />
      <BarList title="Sources" rows={rowsOf(totals, SERIES.referrer)} />
      <BarList
        title="Countries"
        rows={rowsOf(totals, SERIES.country, (code) => ({ icon: countryFlag(code) }))}
      />
      <Split
        title="Devices"
        parts={partsOf(totals, SERIES.device, ["desktop", "mobile", "tablet"])}
      />
      <Split
        title="Entry pages"
        parts={[
          { label: "Landing page", count: landingViews },
          { label: "Studio", count: (totals[SERIES.views] ?? 0) - landingViews },
        ]}
      />
      <BarList title="Browsers" rows={rowsOf(totals, SERIES.browser)} />
    </Section>
  );
}
