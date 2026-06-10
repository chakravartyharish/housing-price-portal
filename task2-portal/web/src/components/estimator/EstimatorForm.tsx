"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { FEATURES, DEFAULT_PROPERTY } from "@/lib/features";
import { propertySchema, type PropertyInput } from "@/lib/validation";
import { Button } from "@/components/ui";

export function EstimatorForm({
  onSubmit,
  loading,
  fieldErrors,
}: {
  onSubmit: (values: PropertyInput) => void;
  loading: boolean;
  fieldErrors?: Record<string, string>;
}) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<PropertyInput>({
    resolver: zodResolver(propertySchema),
    defaultValues: DEFAULT_PROPERTY,
    mode: "onBlur",
  });

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="grid grid-cols-1 gap-4 sm:grid-cols-2"
    >
      {FEATURES.map((f) => {
        const clientErr = errors[f.key]?.message as string | undefined;
        const serverErr = fieldErrors?.[f.key];
        const err = clientErr ?? serverErr;
        return (
          <div key={f.key} className="flex flex-col gap-1">
            <label htmlFor={f.key} className="text-sm font-medium">
              {f.label}
              {f.unit && (
                <span className="ml-1 text-xs font-normal text-[var(--muted)]">
                  ({f.unit})
                </span>
              )}
            </label>
            <input
              id={f.key}
              type="number"
              step={f.step}
              inputMode="decimal"
              aria-invalid={!!err}
              aria-describedby={err ? `${f.key}-error` : `${f.key}-desc`}
              className={`rounded-lg border px-3 py-2 text-sm shadow-sm focus:border-[var(--primary)] ${
                err ? "border-red-400" : "border-[var(--border)]"
              }`}
              {...register(f.key, { valueAsNumber: true })}
            />
            {err ? (
              <p id={`${f.key}-error`} role="alert" className="text-xs text-red-600">
                {err}
              </p>
            ) : (
              <p id={`${f.key}-desc`} className="text-xs text-[var(--muted)]">
                {f.description}
              </p>
            )}
          </div>
        );
      })}

      <div className="col-span-full mt-2 flex gap-3">
        <Button type="submit" disabled={loading}>
          {loading && <Loader2 size={16} className="animate-spin" aria-hidden />}
          {loading ? "Estimating…" : "Estimate price"}
        </Button>
        <Button
          type="button"
          variant="secondary"
          onClick={() => reset(DEFAULT_PROPERTY)}
          disabled={loading}
        >
          Reset
        </Button>
      </div>
    </form>
  );
}
