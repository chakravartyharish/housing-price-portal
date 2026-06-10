import { MarketTabs } from "@/components/market/MarketTabs";

export default function MarketLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">
          Property Market Analysis
        </h1>
        <p className="text-sm text-[var(--muted)]">
          Java · Spring Boot backend with cached aggregate statistics
        </p>
      </div>

      <MarketTabs />

      <div className="fade-in">{children}</div>
    </div>
  );
}
