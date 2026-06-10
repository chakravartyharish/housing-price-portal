import { APP2_SERVER_URL } from "@/lib/api";
import { formatNumber, formatPrice } from "@/lib/format";
import type { MarketStats } from "@/lib/types";
import { Alert, Card, CardHeader, StatCard } from "@/components/ui";
import { DashboardCharts } from "@/components/market/DashboardCharts";

// Render per-request (not at build time) so the dashboard always reflects the
// live backend. The heavy aggregation is cached on the Java side, so this stays
// fast despite being dynamic.
export const dynamic = "force-dynamic";

// React Server Component: the aggregate stats are fetched server-side and the
// Java backend caches them, so this render is cheap and fast.
async function getStats(): Promise<MarketStats | null> {
  try {
    const res = await fetch(`${APP2_SERVER_URL}/api/market/stats`, {
      next: { revalidate: 300 },
    });
    if (!res.ok) return null;
    return (await res.json()) as MarketStats;
  } catch {
    return null;
  }
}

export default async function MarketDashboardPage() {
  const stats = await getStats();

  if (!stats) {
    return (
      <Alert tone="danger">
        Couldn&apos;t load market statistics. Make sure the Java market-analysis
        backend is running on port 8080.
      </Alert>
    );
  }

  const { priceStats, sqftStats } = stats;

  return (
    <div className="space-y-6">
      {/* KPI cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Properties"
          value={formatNumber(stats.totalProperties)}
          hint="in the dataset"
        />
        <StatCard
          label="Average price"
          value={formatPrice(priceStats.mean)}
          hint={`median ${formatPrice(priceStats.median)}`}
        />
        <StatCard
          label="Price range"
          value={`${formatPrice(priceStats.min)} – ${formatPrice(priceStats.max)}`}
          hint="lowest to highest"
        />
        <StatCard
          label="Avg price / sq ft"
          value={formatPrice(stats.avgPricePerSqft)}
          hint={`avg size ${formatNumber(Math.round(sqftStats.mean))} sq ft`}
        />
      </div>

      <DashboardCharts stats={stats} />

      {/* Feature summary table */}
      <Card>
        <CardHeader
          title="Feature summary"
          subtitle="Descriptive statistics across the market"
        />
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[var(--border)] text-left text-[var(--muted)]">
                <th scope="col" className="px-5 py-2 font-medium">Feature</th>
                <th scope="col" className="px-5 py-2 text-right font-medium">Min</th>
                <th scope="col" className="px-5 py-2 text-right font-medium">Mean</th>
                <th scope="col" className="px-5 py-2 text-right font-medium">Median</th>
                <th scope="col" className="px-5 py-2 text-right font-medium">Max</th>
              </tr>
            </thead>
            <tbody>
              {stats.featureSummaries.map((s) => (
                <tr key={s.name} className="border-b border-[var(--border)] last:border-0">
                  <th scope="row" className="px-5 py-2 text-left font-normal">
                    {prettyFeature(s.name)}
                  </th>
                  <td className="px-5 py-2 text-right tabular-nums">{formatNumber(s.min)}</td>
                  <td className="px-5 py-2 text-right tabular-nums">{formatNumber(round1(s.mean))}</td>
                  <td className="px-5 py-2 text-right tabular-nums">{formatNumber(round1(s.median))}</td>
                  <td className="px-5 py-2 text-right tabular-nums">{formatNumber(s.max)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <p className="text-xs text-[var(--muted)]">
        Generated {new Date(stats.generatedAt).toLocaleString()} · served from the
        Spring Boot cache
      </p>
    </div>
  );
}

function round1(n: number): number {
  return Math.round(n * 10) / 10;
}

function prettyFeature(name: string): string {
  return name
    .split("_")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}
