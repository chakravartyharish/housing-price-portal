import { Spinner } from "@/components/ui";

export default function MarketLoading() {
  return (
    <div className="grid place-items-center py-20">
      <Spinner label="Loading market data…" />
    </div>
  );
}
