"use client";

import { usePrediction } from "@/hooks/usePrediction";
import { useEstimateHistory } from "./HistoryProvider";
import { EstimatorForm } from "./EstimatorForm";
import { ResultPanel } from "./ResultPanel";
import type { PropertyInput } from "@/lib/validation";
import type { ModelInfo, PropertyFeatures } from "@/lib/types";
import { Alert, Badge, Card, CardHeader } from "@/components/ui";

export function EstimatorWorkspace({ modelInfo }: { modelInfo: ModelInfo | null }) {
  const { predict, loading, error, fieldErrors, result } = usePrediction();
  const { addEstimate } = useEstimateHistory();

  async function handleSubmit(values: PropertyInput) {
    const data = await predict(values as PropertyFeatures);
    if (data) addEstimate(data.features, data.predicted_price);
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <div className="space-y-4">
        <Card>
          <CardHeader
            title="Property details"
            subtitle="All fields are validated before submission"
            action={
              modelInfo ? (
                <Badge tone="accent">{modelInfo.model_type}</Badge>
              ) : null
            }
          />
          <div className="p-5">
            <EstimatorForm
              onSubmit={handleSubmit}
              loading={loading}
              fieldErrors={fieldErrors}
            />
          </div>
        </Card>

        {error && <Alert tone="danger">{error}</Alert>}

        {modelInfo && (
          <p className="text-xs text-[var(--muted)]">
            Model R²:{" "}
            <span className="font-medium text-[var(--foreground)]">
              {modelInfo.metrics.test_split.r2.toFixed(3)}
            </span>{" "}
            · trained on {String(modelInfo.metadata.n_samples ?? "—")} properties
          </p>
        )}
      </div>

      <div aria-live="polite">
        {result ? (
          <div className="fade-in">
            <ResultPanel price={result.predicted_price} features={result.features} />
          </div>
        ) : (
          <Card className="grid h-full min-h-64 place-items-center p-10 text-center">
            <p className="text-sm text-[var(--muted)]">
              Fill in the form and select <strong>Estimate price</strong> to see a
              prediction here.
            </p>
          </Card>
        )}
      </div>
    </div>
  );
}
