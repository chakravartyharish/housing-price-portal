"use client";

import { useMemo, useState } from "react";
import { ArrowDown, ArrowUp, Download, FileText, X } from "lucide-react";
import {
  PropertyFilters,
  useMarketProperties,
} from "@/hooks/useMarketProperties";
import { exportPropertiesCsv, exportPropertiesPdf } from "@/lib/export";
import { formatNumber, formatPrice } from "@/lib/format";
import type { MarketProperty, SortKey } from "@/lib/types";
import { Alert, Button, Card, CardHeader, Spinner } from "@/components/ui";

interface Column {
  key: SortKey;
  label: string;
  render: (p: MarketProperty) => string;
  align?: "right";
}

const COLUMNS: Column[] = [
  { key: "squareFootage", label: "Sq ft", render: (p) => formatNumber(p.squareFootage), align: "right" },
  { key: "bedrooms", label: "Beds", render: (p) => String(p.bedrooms), align: "right" },
  { key: "yearBuilt", label: "Year", render: (p) => String(p.yearBuilt), align: "right" },
  { key: "schoolRating", label: "School", render: (p) => p.schoolRating.toFixed(1), align: "right" },
  {
    key: "pricePerSqft",
    label: "$ / sq ft",
    render: (p) => formatPrice(p.squareFootage > 0 ? p.price / p.squareFootage : 0),
    align: "right",
  },
  { key: "price", label: "Price", render: (p) => formatPrice(p.price), align: "right" },
];

/**
 * The full property table: a filter bar, server-driven sorting, and CSV/PDF
 * export. Filters and sort are sent to the Java backend (single source of
 * truth) via the {@link useMarketProperties} hook; the RSC-provided `initial`
 * list renders instantly on first paint.
 */
export function PropertiesExplorer({
  initial,
}: {
  initial: MarketProperty[];
}) {
  const [minPrice, setMinPrice] = useState<string>("");
  const [maxPrice, setMaxPrice] = useState<string>("");
  const [bedrooms, setBedrooms] = useState<string>("");
  const [sortBy, setSortBy] = useState<SortKey>("price");
  const [order, setOrder] = useState<"asc" | "desc">("asc");

  const filters: PropertyFilters = useMemo(
    () => ({
      minPrice: minPrice ? Number(minPrice) : undefined,
      maxPrice: maxPrice ? Number(maxPrice) : undefined,
      bedrooms: bedrooms ? Number(bedrooms) : undefined,
      sortBy,
      order,
    }),
    [minPrice, maxPrice, bedrooms, sortBy, order]
  );

  const { data, loading, error } = useMarketProperties(filters, initial);

  const toggleSort = (key: SortKey) => {
    if (sortBy === key) {
      setOrder((o) => (o === "asc" ? "desc" : "asc"));
    } else {
      setSortBy(key);
      setOrder("asc");
    }
  };

  const clearFilters = () => {
    setMinPrice("");
    setMaxPrice("");
    setBedrooms("");
  };

  const hasFilters = minPrice || maxPrice || bedrooms;

  return (
    <div className="space-y-6">
      {/* Filter bar */}
      <Card>
        <CardHeader
          title="Filters"
          subtitle="Narrow the market — applied on the server"
          action={
            <div className="flex gap-2">
              <Button variant="secondary" onClick={() => exportPropertiesCsv(data)}>
                <Download size={15} /> CSV
              </Button>
              <Button variant="secondary" onClick={() => exportPropertiesPdf(data)}>
                <FileText size={15} /> PDF
              </Button>
            </div>
          }
        />
        <div className="flex flex-wrap items-end gap-4 px-5 py-4">
          <Field label="Min price">
            <input
              type="number"
              inputMode="numeric"
              value={minPrice}
              onChange={(e) => setMinPrice(e.target.value)}
              placeholder="0"
              className="field"
            />
          </Field>
          <Field label="Max price">
            <input
              type="number"
              inputMode="numeric"
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
              placeholder="any"
              className="field"
            />
          </Field>
          <Field label="Bedrooms">
            <select
              value={bedrooms}
              onChange={(e) => setBedrooms(e.target.value)}
              className="field"
            >
              <option value="">Any</option>
              {[2, 3, 4].map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </select>
          </Field>
          {hasFilters && (
            <Button variant="ghost" onClick={clearFilters}>
              <X size={15} /> Clear
            </Button>
          )}
          <span className="ml-auto text-sm text-[var(--muted)]">
            {loading ? <Spinner /> : `${data.length} properties`}
          </span>
        </div>
      </Card>

      {error && <Alert tone="danger">{error}</Alert>}

      {/* Sortable table */}
      <Card>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <caption className="sr-only">
              Property listings, sortable by column
            </caption>
            <thead>
              <tr className="border-b border-[var(--border)] text-[var(--muted)]">
                <th scope="col" className="px-4 py-2 text-left font-medium">#</th>
                {COLUMNS.map((c) => {
                  const active = sortBy === c.key;
                  return (
                    <th
                      key={c.key}
                      scope="col"
                      aria-sort={active ? (order === "asc" ? "ascending" : "descending") : "none"}
                      className={`px-4 py-2 font-medium ${c.align === "right" ? "text-right" : "text-left"}`}
                    >
                      <button
                        type="button"
                        onClick={() => toggleSort(c.key)}
                        className={`inline-flex items-center gap-1 hover:text-[var(--foreground)] ${
                          c.align === "right" ? "flex-row-reverse" : ""
                        } ${active ? "text-[var(--primary)]" : ""}`}
                      >
                        {c.label}
                        {active &&
                          (order === "asc" ? <ArrowUp size={13} /> : <ArrowDown size={13} />)}
                      </button>
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody>
              {data.map((p) => (
                <tr key={p.id} className="border-b border-[var(--border)] last:border-0 hover:bg-[var(--secondary)]">
                  <td className="px-4 py-2 text-left text-[var(--muted)] tabular-nums">{p.id}</td>
                  {COLUMNS.map((c) => (
                    <td
                      key={c.key}
                      className={`px-4 py-2 tabular-nums ${c.align === "right" ? "text-right" : "text-left"}`}
                    >
                      {c.render(p)}
                    </td>
                  ))}
                </tr>
              ))}
              {data.length === 0 && !loading && (
                <tr>
                  <td colSpan={COLUMNS.length + 1} className="px-4 py-8 text-center text-[var(--muted)]">
                    No properties match these filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="flex flex-col gap-1 text-sm">
      <span className="font-medium text-[var(--muted)]">{label}</span>
      {children}
    </label>
  );
}
