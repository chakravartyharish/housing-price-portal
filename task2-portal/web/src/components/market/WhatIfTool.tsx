"use client";

import { useState } from "react";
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
import { TrendingDown, TrendingUp } from "lucide-react";
import type { FeatureKey } from "@/lib/features";
import { DEFAULT_PROPERTY } from "@/lib/features";
import { formatPrice } from "@/lib/format";
import { useWhatIf } from "@/hooks/useWhatIf";
import { Alert, Button, Card, CardHeader, StatCard } from "@/components/ui";

// Practical slider ranges for the what-if tool. These stay well within the
// backend's validation bounds while keeping the sliders usable.
interface SliderMeta {
  key: FeatureKey;
  label: string;
  min: number;
  max: number;
  step: number;
  unit?: string;
}

const SLIDERS: SliderMeta[] = [
  { key: "square_footage", label: "Square footage", min: 600, max: 5000, step: 10, unit: "sq ft" },
  { key: "bedrooms", label: "Bedrooms", min: 1, max: 6, step: 1 },
  { key: "bathrooms", label: "Bathrooms", min: 1, max: 5, step: 0.5 },
  { key: "year_built", label: "Year built", min: 1950, max: 2025, step: 1 },
  { key: "lot_size", label: "Lot size", min: 1000, max: 20000, step: 100, unit: "sq ft" },
  { key: "distance_to_city_center", label: "Distance to center", min: 0, max: 30, step: 0.1, unit: "mi" },
  { key: "school_rating", label: "School rating", min: 0, max: 10, step: 0.1 },
];

/**
 * Interactive what-if pricing: drag the sliders, hit Analyze, and the Java
 * backend runs the hypothetical property through the ML model and positions it
 * against the live market.
 */
export function WhatIfTool() {
  const [values, setValues] = useState<Record<FeatureKey, number>>({
    ...DEFAULT_PROPERTY,
  });
  const { result, loading, error, run } = useWhatIf();

  const setValue = (key: FeatureKey, value: number) =>
    setValues((v) => ({ ...v, [key]: value }));

  const reset = () => setValues({ ...DEFAULT_PROPERTY });

  const above = result ? result.deltaVsMarket >= 0 : false;

  const chartData = result
    ? [
        { name: "This property", value: result.predictedPrice },
        { name: "Market average", value: result.marketAvgPrice },
      ]
    : [];

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_1.1fr]">
      <Card>
        <CardHeader
          title="Hypothetical property"
          subtitle="Adjust the features and analyze"
        />
        <form
          className="space-y-5 px-5 py-4"
          onSubmit={(e) => {
            e.preventDefault();
            run(values);
          }}
        >
          {SLIDERS.map((s) => (
            <div key={s.key}>
              <div className="flex items-baseline justify-between">
                <label htmlFor={s.key} className="text-sm font-medium">
                  {s.label}
                </label>
                <span className="text-sm tabular-nums text-[var(--primary)]">
                  {values[s.key]}
                  {s.unit ? ` ${s.unit}` : ""}
                </span>
              </div>
              <input
                id={s.key}
                type="range"
                min={s.min}
                max={s.max}
                step={s.step}
                value={values[s.key]}
                onChange={(e) => setValue(s.key, Number(e.target.value))}
                className="mt-2 w-full accent-[var(--primary)]"
                aria-valuetext={`${values[s.key]}${s.unit ? ` ${s.unit}` : ""}`}
              />
            </div>
          ))}

          <div className="flex gap-2 pt-2">
            <Button type="submit" disabled={loading}>
              {loading ? "Analyzing…" : "Analyze"}
            </Button>
            <Button type="button" variant="ghost" onClick={reset}>
              Reset
            </Button>
          </div>
        </form>
      </Card>

      <div className="space-y-6">
        {error && <Alert tone="danger">{error}</Alert>}

        {!result && !error && (
          <Card className="grid place-items-center p-12 text-center">
            <p className="text-sm text-[var(--muted)]">
              Set the property features and click <strong>Analyze</strong> to see
              how the model prices it against the market.
            </p>
          </Card>
        )}

        {result && (
          <>
            <Card className="overflow-hidden">
              <div className="bg-gradient-to-r from-[var(--primary)] to-[var(--accent)] px-6 py-8 text-white">
                <p className="text-sm font-medium opacity-90">Predicted price</p>
                <p className="mt-1 font-serif text-4xl font-bold tracking-tight">
                  {formatPrice(result.predictedPrice)}
                </p>
                <p className="mt-2 flex items-center gap-1 text-sm opacity-90">
                  {above ? <TrendingUp size={16} /> : <TrendingDown size={16} />}
                  {above ? "+" : ""}
                  {formatPrice(result.deltaVsMarket)} vs market average
                </p>
              </div>
            </Card>

            <div className="grid gap-4 sm:grid-cols-3">
              <StatCard
                label="% of market avg"
                value={`${result.percentOfMarketAvg}%`}
              />
              <StatCard
                label="Market percentile"
                value={`${result.percentileInMarket}%`}
                hint="priced above this share"
              />
              <StatCard
                label="Price / sq ft"
                value={formatPrice(result.pricePerSqft)}
              />
            </div>

            <Card>
              <CardHeader title="Predicted vs market average" />
              <div className="h-56 px-2 py-4">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData} margin={{ left: 12, right: 16 }}>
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
                    <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                      <Cell fill="var(--chart-1)" />
                      <Cell fill="var(--muted-foreground)" />
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Card>
          </>
        )}
      </div>
    </div>
  );
}
