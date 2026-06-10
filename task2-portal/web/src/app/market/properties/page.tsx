import { APP2_SERVER_URL } from "@/lib/api";
import type { MarketProperty } from "@/lib/types";
import { PropertiesExplorer } from "@/components/market/PropertiesExplorer";

// Fetch the seed list per-request so it reflects the live backend.
export const dynamic = "force-dynamic";

// RSC: seed the initial (unfiltered, price-sorted) list so the table paints
// immediately; the client hook takes over once the user filters/sorts.
async function getProperties(): Promise<MarketProperty[]> {
  try {
    const res = await fetch(
      `${APP2_SERVER_URL}/api/market/properties?sortBy=price&order=asc`,
      { next: { revalidate: 300 } }
    );
    if (!res.ok) return [];
    return (await res.json()) as MarketProperty[];
  } catch {
    return [];
  }
}

export default async function PropertiesPage() {
  const initial = await getProperties();
  return <PropertiesExplorer initial={initial} />;
}
