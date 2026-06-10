"use client";

import { useCallback, useEffect, useState } from "react";
import { APP2_PUBLIC_URL } from "@/lib/api";
import type { MarketProperty, SortKey } from "@/lib/types";

export interface PropertyFilters {
  minPrice?: number;
  maxPrice?: number;
  bedrooms?: number;
  sortBy?: SortKey;
  order?: "asc" | "desc";
}

interface State {
  data: MarketProperty[];
  loading: boolean;
  error: string | null;
}

/** Builds the query string for the Java `/api/market/properties` endpoint. */
export function buildQuery(filters: PropertyFilters): string {
  const params = new URLSearchParams();
  if (filters.minPrice != null) params.set("minPrice", String(filters.minPrice));
  if (filters.maxPrice != null) params.set("maxPrice", String(filters.maxPrice));
  if (filters.bedrooms != null) params.set("bedrooms", String(filters.bedrooms));
  if (filters.sortBy) params.set("sortBy", filters.sortBy);
  if (filters.order) params.set("order", filters.order);
  const qs = params.toString();
  return qs ? `?${qs}` : "";
}

/**
 * Fetches the property list with server-side filtering and sorting. Sorting
 * and filtering happen on the Java backend so the contract is shared and the
 * client stays thin. `initial` seeds the first render from the RSC payload to
 * avoid a loading flash.
 */
export function useMarketProperties(
  filters: PropertyFilters,
  initial: MarketProperty[] = []
): State & { refetch: () => void } {
  const [state, setState] = useState<State>({
    data: initial,
    loading: false,
    error: null,
  });

  const query = buildQuery(filters);

  const load = useCallback(
    async (signal?: AbortSignal) => {
      setState((s) => ({ ...s, loading: true, error: null }));
      try {
        const res = await fetch(
          `${APP2_PUBLIC_URL}/api/market/properties${query}`,
          { signal }
        );
        if (!res.ok) throw new Error(`Request failed (${res.status})`);
        const data = (await res.json()) as MarketProperty[];
        setState({ data, loading: false, error: null });
      } catch (err) {
        if ((err as Error).name === "AbortError") return;
        setState((s) => ({
          ...s,
          loading: false,
          error: "Couldn't load properties. Is the market backend running?",
        }));
      }
    },
    [query]
  );

  useEffect(() => {
    const controller = new AbortController();
    load(controller.signal);
    return () => controller.abort();
  }, [load]);

  return { ...state, refetch: () => load() };
}
