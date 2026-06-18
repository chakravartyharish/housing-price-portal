"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { formatNumber, formatPrice } from "@/lib/format";
import type { MarketStats } from "@/lib/types";
import { Card, CardHeader } from "@/components/ui";

const BAR_COLORS = [
  "var(--chart-1)",
  "var(--chart-2)",
  "var(--chart-3)",
  "var(--chart-4)",
  "var(--chart-5)",
  "var(--primary-hover)",
];

/**
 * The dashboard's visual layer: a price-distribution histogram and a
 * by-bedroom average-price comparison. Kept as a client component because
 * recharts needs the browser, while the data arrives from the RSC parent.
 */
export function DashboardCharts({ stats }: { stats: MarketStats }) {
  const histogram = stats.priceHistogram.map((b) => ({
    name: b.label,
    count: b.count,
  }));

  const segments = stats.bedroomSegments.map((s) => ({
    name: s.label,
    avgPrice: s.avgPrice,
    avgPricePerSqft: s.avgPricePerSqft,
  }));

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card>
        <CardHeader
          title="Price distribution"
          subtitle="How many properties fall in each price band"
        />
        <div className="h-64 px-2 py-4">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={histogram} margin={{ left: 8, right: 16 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" />
              <XAxis dataKey="name" fontSize={11} interval={0} angle={-15} dy={8} height={48} stroke="var(--muted-foreground)" tick={{ fill: "var(--muted-foreground)", fontSize: 12 }} />
              <YAxis allowDecimals={false} fontSize={12} stroke="var(--muted-foreground)" tick={{ fill: "var(--muted-foreground)", fontSize: 12 }} />
              <Tooltip
                formatter={(v) => [formatNumber(Number(v)), "Properties"]}
                contentStyle={{
                  background: "var(--card)",
                  border: "1px solid var(--border)",
                  borderRadius: "0.65rem",
                  fontSize: "12px",
                }}
              />
              <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                {histogram.map((_, i) => (
                  <Cell key={i} fill={BAR_COLORS[i % BAR_COLORS.length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>

      <Card>
        <CardHeader
          title="Average price by bedrooms"
          subtitle="Segment comparison"
        />
        <div className="h-64 px-2 py-4">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={segments} margin={{ left: 12, right: 16 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" />
              <XAxis dataKey="name" fontSize={12} stroke="var(--muted-foreground)" tick={{ fill: "var(--muted-foreground)", fontSize: 12 }} />
              <YAxis
                fontSize={12}
                tickFormatter={(v) => `$${(Number(v) / 1000).toFixed(0)}k`}
                stroke="var(--muted-foreground)"
                tick={{ fill: "var(--muted-foreground)", fontSize: 12 }}
              />
              <Tooltip
                formatter={(v) => formatPrice(Number(v))}
                contentStyle={{
                  background: "var(--card)",
                  border: "1px solid var(--border)",
                  borderRadius: "0.65rem",
                  fontSize: "12px",
                }}
              />
              <Bar dataKey="avgPrice" name="Avg price" radius={[4, 4, 0, 0]} fill="var(--chart-1)" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>

      <Card className="lg:col-span-2">
        <CardHeader
          title="Price per sq ft by bedroom count"
          subtitle="Does adding bedrooms improve value density?"
        />
        <div className="h-64 px-2 py-4">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={segments} margin={{ left: 12, right: 16 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="name" fontSize={12} stroke="var(--muted-foreground)" tick={{ fill: "var(--muted-foreground)", fontSize: 12 }} />
              <YAxis fontSize={12} tickFormatter={(v) => `$${Number(v).toFixed(0)}`} stroke="var(--muted-foreground)" tick={{ fill: "var(--muted-foreground)", fontSize: 12 }} />
              <Tooltip
                formatter={(v) => [formatPrice(Number(v)), "Price / sq ft"]}
                contentStyle={{
                  background: "var(--card)",
                  border: "1px solid var(--border)",
                  borderRadius: "0.65rem",
                  fontSize: "12px",
                }}
              />
              <Legend />
              <Line
                type="monotone"
                dataKey="avgPricePerSqft"
                name="Avg price / sq ft"
                stroke="var(--chart-2)"
                strokeWidth={2}
                dot={{ r: 4 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </Card>
    </div>
  );
}
