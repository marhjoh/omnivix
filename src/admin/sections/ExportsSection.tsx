import { BarList } from "@/src/admin/charts/BarList";
import { Split } from "@/src/admin/charts/Split";
import { ExportTime } from "@/src/admin/sections/ExportTime";
import { Section, Stack } from "@/src/admin/sections/Section";
import { TemplateUse } from "@/src/admin/sections/TemplateUse";
import { partsOf, rowsOf, type Totals } from "@/src/admin/summary";
import { SERIES } from "@/src/analytics/series";

export function ExportsSection({ totals }: { totals: Totals }) {
  return (
    <Section title="Exports">
      <Stack>
        <Split
          title="Export method"
          parts={partsOf(totals, SERIES.source, ["download", "copy", "api", "image-url"])}
        />
        <TemplateUse totals={totals} />
      </Stack>
      <Stack>
        <ExportTime totals={totals} />
        <Split
          title="File types"
          parts={partsOf(totals, SERIES.fileType, ["png", "jpeg", "transparent"])}
        />
        <BarList title="Formats" rows={rowsOf(totals, SERIES.format)} />
      </Stack>
    </Section>
  );
}
