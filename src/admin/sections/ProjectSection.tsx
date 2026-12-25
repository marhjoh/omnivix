import { AreaChart } from "@/src/admin/charts/AreaChart";
import { BarList } from "@/src/admin/charts/BarList";
import { Card, NotMeasured } from "@/src/admin/charts/Card";
import { formatCount } from "@/src/admin/charts/format";
import { Ring } from "@/src/admin/charts/Ring";
import { Trend } from "@/src/admin/charts/Trend";
import { Section } from "@/src/admin/sections/Section";
import { latestMeasurements, measurements, type Measurement } from "@/src/admin/summary";
import styles from "@/src/admin/charts/charts.module.css";
import type { DailyCounts } from "@/src/analytics/counters";
import {
  COVERAGE_FIELD,
  LIGHTHOUSE_CATEGORIES,
  LIGHTHOUSE_PAGES,
  lighthouseField,
  STARS_FIELD,
} from "@/src/analytics/quality";

const percent = (value: number) => `${Math.round(value * 10) / 10}%`;

export function ProjectSection({ days }: { days: DailyCounts[] }) {
  return (
    <Section title="Project" columns={2} startsClosed>
      {/* The New stars tile already shows the change. */}
      <OverTime title="GitHub stars" points={measurements(days, STARS_FIELD)} />
      <OverTime
        title="Test coverage"
        points={measurements(days, COVERAGE_FIELD)}
        format={percent}
        changeUnit="pts"
      />
      <Lighthouse days={days} />
      {/* Least covered first, to show where the tests are missing. */}
      <BarList
        title="Test coverage by folder"
        rows={latestMeasurements(days, COVERAGE_FIELD)}
        max={100}
        format={percent}
        rowsShown={7}
        empty={<NotMeasured />}
      />
    </Section>
  );
}

/** A measurement's latest value and its curve. */
function OverTime({
  title,
  points,
  format = formatCount,
  changeUnit,
}: {
  title: string;
  points: Measurement[];
  format?: (value: number) => string;
  /** Shows the change over the period beside the title, in this unit. */
  changeUnit?: string;
}) {
  const latest = points.at(-1)?.value;
  return (
    <Card
      title={title}
      aside={
        changeUnit !== undefined &&
        latest !== undefined && (
          <Trend
            change={{
              difference: Math.round((latest - points[0].value) * 10) / 10,
              percent: null,
            }}
            unit={changeUnit}
          />
        )
      }
    >
      {latest === undefined ? (
        <NotMeasured />
      ) : (
        <>
          <p className="text-3xl font-semibold tabular-nums">{format(latest)}</p>
          {points.length > 1 && (
            <AreaChart points={points} format={format} className="mt-3 min-h-24 flex-1" />
          )}
        </>
      )}
    </Card>
  );
}

const PAGE_LABELS: Record<keyof typeof LIGHTHOUSE_PAGES, string> = {
  landing: "Landing page",
  studio: "Studio",
};

const CATEGORY_LABELS: Record<(typeof LIGHTHOUSE_CATEGORIES)[number], string> = {
  performance: "Performance",
  accessibility: "Accessibility",
  "best-practices": "Best practices",
  seo: "SEO",
};

/** https://developer.chrome.com/docs/lighthouse/performance/performance-scoring#color-coding */
function scoreColor(score: number): string {
  if (score >= 90) return styles.good;
  return score >= 50 ? styles.warning : styles.bad;
}

function Lighthouse({ days }: { days: DailyCounts[] }) {
  const pages = (Object.keys(LIGHTHOUSE_PAGES) as (keyof typeof LIGHTHOUSE_PAGES)[])
    .map((page) => ({
      page,
      scores: LIGHTHOUSE_CATEGORIES.flatMap((category) => {
        const score = measurements(days, lighthouseField(page, category)).at(-1)?.value;
        return score === undefined ? [] : [{ category, score }];
      }),
    }))
    .filter(({ scores }) => scores.length);
  return (
    <Card title="Lighthouse (Phone)">
      {pages.length ? (
        <div className="space-y-6">
          {pages.map(({ page, scores }) => (
            <div key={page}>
              <h4 className="mb-3 text-sm font-medium">{PAGE_LABELS[page]}</h4>
              <ul className="grid grid-cols-4 gap-2">
                {scores.map(({ category, score }) => (
                  <li key={category} className="flex flex-col items-center gap-2 text-center">
                    <Ring
                      className="size-16"
                      parts={[{ percent: score, className: scoreColor(score) }]}
                    >
                      <span className="font-semibold">{score}</span>
                    </Ring>
                    <span className="text-xs text-muted">{CATEGORY_LABELS[category]}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      ) : (
        <NotMeasured />
      )}
    </Card>
  );
}
