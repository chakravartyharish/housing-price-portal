"use client";

import { useEffect } from "react";
import { Alert, Button } from "@/components/ui";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="mx-auto max-w-lg space-y-4 py-16">
      <Alert tone="danger">
        Something went wrong: {error.message || "Unexpected error."}
      </Alert>
      <Button onClick={reset}>Try again</Button>
    </div>
  );
}
