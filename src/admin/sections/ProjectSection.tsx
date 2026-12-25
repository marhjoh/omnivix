import { AreaChart } from "@/src/admin/charts/AreaChart";
import { Card, NotMeasured } from "@/src/admin/charts/Card";
import { formatCount } from "@/src/admin/charts/format";
import { Ring } from "@/src/admin/charts/Ring";
import { Trend } from "@/src/admin/charts/Trend";
import { Section, Stack } from "@/src/admin/sections/Section";
import { measurements } from "@/src/admin/summary";
import styles from "@/src/admin/charts/charts.module.css";
import type { DailyCounts } from "@/src/analytics/counters";
import {
  COVERAGE_FIELD,
  LIGHTHOUSE_CATEGORIES,
  LIGHTHOUSE_PAGES,
  lighthouseField,
  STARS_FIELD,
} from "@/src/analytics/quality";

export function ProjectSection({ days }: { days: DailyCounts[] }) {
  return (
    <Section title="Project" startsClosed>
      <Stack>
        <Stars days={days} />
        <Coverage days={days} />
      </Stack>
      <Lighthouse days={days} />
    </Section>
  );
}

function Stars({ days }: { days: DailyCounts[] }) {
  const points = measurements(days, STARS_FIELD);
  return (
    <Card title="GitHub stars">
      {points.length ? (
        <div className="space-y-3">
          <p className="text-3xl font-semibold">{formatCount(points.at(-1)!.value)}</p>
          {points.length > 1 && <AreaChart points={points} />}
        </div>
      ) : (
        <NotMeasured />
      )}
    </Card>
  );
}

function Coverage({ days }: { days: DailyCounts[] }) {
  const points = measurements(days, COVERAGE_FIELD);
  const latest = points.at(-1)?.value;
  return (
    <Card title="Test coverage">
      {latest === undefined ? (
        <NotMeasured />
      ) : (
        <div className="flex items-center gap-6">
          <Ring className="size-24" parts={[{ percent: latest, className: styles.color1 }]}>
            <span className="text-lg font-semibold">{latest}%</span>
          </Ring>
          <Trend
            change={{
              difference: Math.round((latest - points[0].value) * 10) / 10,
              percent: null,
            }}
          />
        </div>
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
    <Card title="Lighthouse on a phone">
      {pages.length ? (
        <div className="space-y-6">
          {pages.map(({ page, scores }) => (
            <div key={page}>
              <h4 className="mb-3 text-sm text-muted">{PAGE_LABELS[page]}</h4>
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
