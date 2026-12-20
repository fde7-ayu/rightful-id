"use client";

import { StatusScreen } from "@/components/status-screen";

/** Error boundary for the portal. Never shows the raw error text: it can
 *  carry internal details. The digest lets support find the server log line. */
export default function PortalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <StatusScreen
      tone="error"
      title="Something went wrong"
      message="We could not show this page. Please try again in a moment."
      detail={error.digest ? `Reference: ${error.digest}` : undefined}
      action={{ label: "Try again", onClick: reset }}
      secondary={{ label: "Go to my account", href: "/account" }}
    />
  );
}
