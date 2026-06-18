"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { FEATURES } from "@/lib/features";
import { formatPrice } from "@/lib/format";
import type { PropertyFeatures } from "@/lib/types";
import { Card, CardHeader } from "@/components/ui";

/**
 * Shows a prediction two ways (per the brief): a feature table and a visual
 * chart. The chart plots the standardised feature profile so the shape of the
 * property is easy to read at a glance.
 */
export function ResultPanel({
  price,
  features,
}: {
  price: number;
  features: PropertyFeatures;
}) {
  const chartData = FEATURES.map((f) => {
    const value = features[f.key];
    const pct = Math.max(0, Math.min(1, (value - f.min) / (f.max - f.min)));
    return { name: f.label, value, normalized: Math.round(pct * 100) };
  });

  return (
    <div className="space-y-6">
      <Card className="overflow-hidden">
        <div className="bg-gradient-to-r from-primary to-accent px-6 py-8 text-white">
          <p className="text-sm font-medium opacity-90">Estimated price</p>
          <p className="mt-1 font-serif text-4xl font-bold tracking-tight">
            {formatPrice(price)}
          </p>
        </div>
      </Card>

      <Card>
        <CardHeader title="Feature breakdown" subtitle="The inputs used for this estimate" />
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <caption className="sr-only">Property features used for the estimate</caption>
            <thead>
              <tr className="border-b border-[var(--border)] text-left text-[var(--muted)]">
                <th scope="col" className="px-5 py-2 font-medium">Feature</th>
                <th scope="col" className="px-5 py-2 text-right font-medium">Value</th>
              </tr>
            </thead>
            <tbody>
              {FEATURES.map((f) => (
                <tr key={f.key} className="border-b border-[var(--border)] last:border-0">
                  <th scope="row" className="px-5 py-2 text-left font-normal">
                    {f.label}
                  </th>
                  <td className="px-5 py-2 text-right tabular-nums">
                    {features[f.key]}
                    {f.unit ? ` ${f.unit}` : ""}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Card>
        <CardHeader
          title="Property profile"
          subtitle="Each feature shown as a % of its range"
        />
        <div className="h-64 px-2 py-4">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} layout="vertical" margin={{ left: 24, right: 24 }}>
              <CartesianGrid strokeDasharray="3 3" horizontal={false} />
              <XAxis type="number" domain={[0, 100]} unit="%" fontSize={12} />
              <YAxis type="category" dataKey="name" width={130} fontSize={12} />
              <Tooltip
                formatter={(v, _n, item) => [
                  `${item?.payload?.value} (${Number(v)}% of range)`,
                  "Value",
                ]}
              />
              <Bar dataKey="normalized" radius={[0, 4, 4, 0]}>
                {chartData.map((_, i) => (
                  <Cell key={i} fill={i % 2 ? "var(--chart-2)" : "var(--chart-1)"} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>
    </div>
  );
}
