import { redirect } from "next/navigation";
import { StatusScreen } from "@/components/status-screen";
import { getSessionUser } from "@/lib/session";

export const dynamic = "force-dynamic";

const ERROR_MESSAGES: Record<string, string> = {
  invalid_request: "The sign-in request was incomplete. Please try again.",
  state_mismatch: "Your sign-in took too long or was opened in another tab. Please try again.",
  login_failed: "Sign-in could not be completed. Please try again.",
  access_denied: "Sign-in was cancelled.",
};

/**
 * Portal entry point. Sign-in itself lives on the hosted login — this page
 * sends the user there, or to /account when already signed in. When the OIDC
 * round trip failed it shows the reason with a retry button instead of
 * redirecting again (which would loop on a persistent error).
 */
export default async function LandingPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await getSessionUser();
  if (user) redirect("/account");

  const params = await searchParams;
  const raw = typeof params.error === "string" ? params.error : undefined;
  if (!raw) redirect("/login?redirect=/account");

  return (
    <StatusScreen
      tone="error"
      title="Could not sign you in"
      message={ERROR_MESSAGES[raw] ?? "Sign-in failed. Please try again."}
      action={{ label: "Sign in again", href: "/login?redirect=/account" }}
    />
  );
}
