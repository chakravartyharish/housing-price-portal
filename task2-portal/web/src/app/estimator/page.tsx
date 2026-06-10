import { EstimatorWorkspace } from "@/components/estimator/EstimatorWorkspace";
import { APP1_SERVER_URL } from "@/lib/api";
import type { ModelInfo } from "@/lib/types";

// Render per-request so model metadata comes from the live backend, not from a
// build-time snapshot (the backend isn't reachable during the Docker build).
export const dynamic = "force-dynamic";

// React Server Component: load model metadata server-side for the initial render.
async function getModelInfo(): Promise<ModelInfo | null> {
  try {
    const res = await fetch(`${APP1_SERVER_URL}/model-info`, {
      next: { revalidate: 300 },
    });
    if (!res.ok) return null;
    return (await res.json()) as ModelInfo;
  } catch {
    return null;
  }
}

export default async function EstimatorPage() {
  const modelInfo = await getModelInfo();
  return <EstimatorWorkspace modelInfo={modelInfo} />;
}
