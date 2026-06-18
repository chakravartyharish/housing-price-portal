"use client";

import Link from "next/link";
import { Trash2, GitCompare } from "lucide-react";
import { useEstimateHistory } from "@/components/estimator/HistoryProvider";
import { FEATURES } from "@/lib/features";
import { formatPrice } from "@/lib/format";
import { Button, Card, CardHeader, Badge } from "@/components/ui";

export default function HistoryPage() {
  const { records, selectedIds, toggleSelect, removeEstimate, clear, maxCompare } =
    useEstimateHistory();

  if (records.length === 0) {
    return (
      <Card className="grid place-items-center p-12 text-center">
        <p className="text-sm text-[var(--muted)]">
          No estimates yet. Create one on the{" "}
          <Link href="/estimator" className="text-[var(--primary)] underline">
            Estimate
          </Link>{" "}
          tab.
        </p>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader
        title="Estimate history"
        subtitle={`${records.length} saved · select up to ${maxCompare} to compare`}
        action={
          <div className="flex items-center gap-2">
            <Link href="/estimator/compare">
              <Button variant="secondary" disabled={selectedIds.length < 2}>
                <GitCompare size={16} aria-hidden /> Compare ({selectedIds.length})
              </Button>
            </Link>
            <Button variant="ghost" onClick={clear}>
              Clear all
            </Button>
          </div>
        }
      />
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-[var(--border)] text-left text-[var(--muted)]">
              <th className="px-4 py-2 font-medium">Compare</th>
              <th className="px-4 py-2 font-medium">When</th>
              {FEATURES.map((f) => (
                <th key={f.key} className="px-4 py-2 text-right font-medium">
                  {f.label}
                </th>
              ))}
              <th className="px-4 py-2 text-right font-medium">Price</th>
              <th className="px-4 py-2" />
            </tr>
          </thead>
          <tbody>
            {records.map((r) => {
              const selected = selectedIds.includes(r.id);
              const disabled = !selected && selectedIds.length >= maxCompare;
              return (
                <tr key={r.id} className="border-b border-[var(--border)] last:border-0">
                  <td className="px-4 py-2">
                    <input
                      type="checkbox"
                      checked={selected}
                      disabled={disabled}
                      onChange={() => toggleSelect(r.id)}
                      aria-label={`Select estimate from ${new Date(r.createdAt).toLocaleString()}`}
                    />
                  </td>
                  <td className="whitespace-nowrap px-4 py-2 text-[var(--muted)]">
                    {new Date(r.createdAt).toLocaleString()}
                  </td>
                  {FEATURES.map((f) => (
                    <td key={f.key} className="px-4 py-2 text-right tabular-nums">
                      {r.features[f.key]}
                    </td>
                  ))}
                  <td className="px-4 py-2 text-right">
                    <Badge tone="success">{formatPrice(r.predictedPrice)}</Badge>
                  </td>
                  <td className="px-4 py-2 text-right">
                    <button
                      onClick={() => removeEstimate(r.id)}
                      className="text-muted-foreground hover:text-red-600"
                      aria-label="Remove estimate"
                    >
                      <Trash2 size={16} />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
