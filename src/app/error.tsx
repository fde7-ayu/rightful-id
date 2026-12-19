"use client";

import { PortalShell } from "@/components/portal-shell";

/** Generic error boundary for the portal. */
export default function PortalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <PortalShell>
      <div className="card error-box">
        <p className="eyebrow">Rightful ID</p>
        <h1 className="title">Something went wrong</h1>
        <p className="tagline">{error.message || "An unexpected error occurred."}</p>
      </div>
      <button type="button" className="btn btn-ghost" onClick={reset}>
        Try again
      </button>
    </PortalShell>
  );
}
