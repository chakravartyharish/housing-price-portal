"use client";

import { useState } from "react";
import { APP2_PUBLIC_URL } from "@/lib/api";
import type { FeatureKey } from "@/lib/features";
import type { WhatIfResponse } from "@/lib/types";

/** Maps the frontend snake_case feature keys to the Java request's camelCase. */
function toRequestBody(values: Record<FeatureKey, number>) {
  return {
    squareFootage: values.square_footage,
    bedrooms: values.bedrooms,
    bathrooms: values.bathrooms,
    yearBuilt: values.year_built,
    lotSize: values.lot_size,
    distanceToCityCenter: values.distance_to_city_center,
    schoolRating: values.school_rating,
  };
}

interface State {
  result: WhatIfResponse | null;
  loading: boolean;
  error: string | null;
}

/**
 * Runs a what-if analysis against the Java backend, which proxies the ML model
 * and contextualises the prediction against the market.
 */
export function useWhatIf() {
  const [state, setState] = useState<State>({
    result: null,
    loading: false,
    error: null,
  });

  async function run(values: Record<FeatureKey, number>) {
    setState((s) => ({ ...s, loading: true, error: null }));
    try {
      const res = await fetch(`${APP2_PUBLIC_URL}/api/market/what-if`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(toRequestBody(values)),
      });
      if (!res.ok) {
        let message = `Request failed (${res.status})`;
        try {
          const body = await res.json();
          message = body.detail ?? body.title ?? message;
        } catch {
          /* ignore parse errors */
        }
        throw new Error(message);
      }
      const result = (await res.json()) as WhatIfResponse;
      setState({ result, loading: false, error: null });
    } catch (err) {
      setState({
        result: null,
        loading: false,
        error: (err as Error).message || "Something went wrong.",
      });
    }
  }

  return { ...state, run };
}
