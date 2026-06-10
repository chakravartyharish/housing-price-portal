/**
 * Central API configuration.
 *
 * Server components (RSC) run inside the `web` container in Docker, so they use
 * the internal service hostnames. Client components run in the browser and use
 * the public localhost URLs. For local `npm run dev` both default to localhost.
 */

// Used by server components / route handlers (server-side fetches).
export const APP1_SERVER_URL =
  process.env.APP1_API_URL ?? "http://localhost:8001";
export const APP2_SERVER_URL =
  process.env.APP2_API_URL ?? "http://localhost:8080";

// Used by client components (browser fetches).
export const APP1_PUBLIC_URL =
  process.env.NEXT_PUBLIC_APP1_URL ?? "http://localhost:8001";
export const APP2_PUBLIC_URL =
  process.env.NEXT_PUBLIC_APP2_URL ?? "http://localhost:8080";

export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
    public fields?: { field: string; message: string }[]
  ) {
    super(message);
    this.name = "ApiError";
  }
}

/** Thin fetch wrapper with typed JSON + normalised error handling. */
export async function apiFetch<T>(
  url: string,
  init?: RequestInit & { next?: { revalidate?: number } }
): Promise<T> {
  let res: Response;
  try {
    res = await fetch(url, {
      ...init,
      headers: { "Content-Type": "application/json", ...(init?.headers ?? {}) },
    });
  } catch {
    throw new ApiError(
      "Unable to reach the service. Is the backend running?",
      503
    );
  }

  if (!res.ok) {
    let detail: unknown;
    try {
      detail = await res.json();
    } catch {
      detail = undefined;
    }
    const { message, fields } = parseError(detail, res.status);
    throw new ApiError(message, res.status, fields);
  }

  return (await res.json()) as T;
}

function parseError(detail: unknown, status: number) {
  // FastAPI 422 shape: { detail: [ { loc, msg } ] }
  if (detail && typeof detail === "object" && "detail" in detail) {
    const d = (detail as { detail: unknown }).detail;
    if (Array.isArray(d)) {
      const fields = d.map((e: { loc?: unknown[]; msg?: string }) => ({
        field: Array.isArray(e.loc) ? String(e.loc[e.loc.length - 1]) : "",
        message: e.msg ?? "Invalid value",
      }));
      return { message: "Validation failed", fields };
    }
    if (typeof d === "string") return { message: d, fields: undefined };
  }
  return { message: `Request failed (${status})`, fields: undefined };
}
