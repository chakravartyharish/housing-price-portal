"use client";

import { useCallback, useState } from "react";
import { APP1_PUBLIC_URL, ApiError, apiFetch } from "@/lib/api";
import type { PropertyFeatures } from "@/lib/types";

interface EstimateResponse {
  predicted_price: number;
  currency: string;
  features: PropertyFeatures;
}

/**
 * Custom hook that calls the Python BFF /estimate endpoint and tracks
 * loading/error/result state for the Estimator form.
 */
export function usePrediction() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [result, setResult] = useState<EstimateResponse | null>(null);

  const predict = useCallback(async (features: PropertyFeatures) => {
    setLoading(true);
    setError(null);
    setFieldErrors({});
    try {
      const data = await apiFetch<EstimateResponse>(`${APP1_PUBLIC_URL}/estimate`, {
        method: "POST",
        body: JSON.stringify(features),
      });
      setResult(data);
      return data;
    } catch (e) {
      if (e instanceof ApiError) {
        setError(e.message);
        if (e.fields) {
          setFieldErrors(
            Object.fromEntries(e.fields.map((f) => [f.field, f.message]))
          );
        }
      } else {
        setError("Unexpected error");
      }
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  return { predict, loading, error, fieldErrors, result };
}
