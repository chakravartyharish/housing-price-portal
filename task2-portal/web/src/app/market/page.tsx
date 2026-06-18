import { APP2_SERVER_URL } from "@/lib/api";
import { formatNumber, formatPrice } from "@/lib/format";
import type { MarketStats } from "@/lib/types";
import {
  Alert,
  Card,
  CardHeader,
  StatCard,
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/components/ui";
import { Building2, DollarSign, ArrowUpDown, Ruler } from "lucide-react";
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
          icon={<Building2 size={18} aria-hidden />}
        />
        <StatCard
          label="Average price"
          value={formatPrice(priceStats.mean)}
          hint={`median ${formatPrice(priceStats.median)}`}
          icon={<DollarSign size={18} aria-hidden />}
        />
        <StatCard
          label="Price range"
          value={`${formatPrice(priceStats.min)} – ${formatPrice(priceStats.max)}`}
          hint="lowest to highest"
          icon={<ArrowUpDown size={18} aria-hidden />}
        />
        <StatCard
          label="Avg price / sq ft"
          value={formatPrice(stats.avgPricePerSqft)}
          hint={`avg size ${formatNumber(Math.round(sqftStats.mean))} sq ft`}
          icon={<Ruler size={18} aria-hidden />}
        />
      </div>

      <DashboardCharts stats={stats} />

      {/* Feature summary table */}
      <Card>
        <CardHeader
          title="Feature summary"
          subtitle="Descriptive statistics across the market"
        />
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead>Feature</TableHead>
              <TableHead className="text-right">Min</TableHead>
              <TableHead className="text-right">Mean</TableHead>
              <TableHead className="text-right">Median</TableHead>
              <TableHead className="text-right">Max</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {stats.featureSummaries.map((s) => (
              <TableRow key={s.name}>
                <TableCell className="font-medium text-foreground">
                  {prettyFeature(s.name)}
                </TableCell>
                <TableCell className="text-right">{formatNumber(s.min)}</TableCell>
                <TableCell className="text-right">{formatNumber(round1(s.mean))}</TableCell>
                <TableCell className="text-right">{formatNumber(round1(s.median))}</TableCell>
                <TableCell className="text-right">{formatNumber(s.max)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>

      <p className="text-xs text-muted-foreground">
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
