import { HistoryProvider } from "@/components/estimator/HistoryProvider";
import { EstimatorTabs } from "@/components/estimator/EstimatorTabs";

export default function EstimatorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <HistoryProvider>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            Property Value Estimator
          </h1>
          <p className="text-sm text-[var(--muted)]">
            Python · FastAPI backend integrating the ML model
          </p>
        </div>

        <EstimatorTabs />

        <div className="fade-in">{children}</div>
      </div>
    </HistoryProvider>
  );
}
