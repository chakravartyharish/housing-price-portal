"use client";

import Link from "next/link";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useEstimateHistory } from "@/components/estimator/HistoryProvider";
import { FEATURES } from "@/lib/features";
import { formatPrice } from "@/lib/format";
import { Card, CardHeader } from "@/components/ui";

const COLORS = ["var(--chart-1)", "var(--chart-2)", "var(--chart-3)", "var(--chart-4)"];

export default function ComparePage() {
  const { records, selectedIds } = useEstimateHistory();
  const selected = records.filter((r) => selectedIds.includes(r.id));

  if (selected.length < 2) {
    return (
      <Card className="grid place-items-center p-12 text-center">
        <p className="text-sm text-[var(--muted)]">
          Select at least two estimates on the{" "}
          <Link href="/estimator/history" className="text-[var(--primary)] underline">
            History
          </Link>{" "}
          tab to compare them.
        </p>
      </Card>
    );
  }

  const priceData = selected.map((r, i) => ({
    name: `#${i + 1}`,
    price: r.predictedPrice,
  }));

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader title="Side-by-side comparison" subtitle={`${selected.length} properties`} />
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[var(--border)] text-left text-[var(--muted)]">
                <th className="px-4 py-2 font-medium">Feature</th>
                {selected.map((r, i) => (
                  <th key={r.id} className="px-4 py-2 text-right font-medium">
                    <span
                      className="mr-1 inline-block h-2.5 w-2.5 rounded-full align-middle"
                      style={{ background: COLORS[i % COLORS.length] }}
                    />
                    #{i + 1}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {FEATURES.map((f) => (
                <tr key={f.key} className="border-b border-[var(--border)]">
                  <th scope="row" className="px-4 py-2 text-left font-normal">
                    {f.label}
                  </th>
                  {selected.map((r) => (
                    <td key={r.id} className="px-4 py-2 text-right tabular-nums">
                      {r.features[f.key]}
                    </td>
                  ))}
                </tr>
              ))}
              <tr className="bg-secondary font-semibold">
                <th scope="row" className="px-4 py-2 text-left">Estimated price</th>
                {selected.map((r) => (
                  <td key={r.id} className="px-4 py-2 text-right text-[var(--primary)]">
                    {formatPrice(r.predictedPrice)}
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </Card>

      <Card>
        <CardHeader title="Price comparison" />
        <div className="h-64 px-2 py-4">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={priceData} margin={{ left: 12, right: 12 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="name" fontSize={12} />
              <YAxis
                fontSize={12}
                tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`}
              />
              <Tooltip formatter={(v) => formatPrice(Number(v))} />
              <Legend />
              <Bar dataKey="price" name="Estimated price" radius={[4, 4, 0, 0]} fill="var(--chart-1)" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>
    </div>
  );
}
