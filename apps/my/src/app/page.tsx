import { redirect } from "next/navigation";
import { config } from "@/lib/config";
import { getSessionUser } from "@/lib/session";

export const dynamic = "force-dynamic";

const ERROR_MESSAGES: Record<string, string> = {
  invalid_request: "The sign-in request was invalid. Please try again.",
  state_mismatch: "The sign-in session expired. Please try again.",
  login_failed: "Sign-in could not be completed. Please try again.",
};

/**
 * Portal entry point. Sign-in itself lives on the hosted login
 * (auth.rightfulstack.com) — this page only shows a friendly error when the
 * OIDC round-trip failed, and otherwise sends the user straight to the
 * hosted login. With a valid session we go straight to the account.
 */
export default async function LandingPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await getSessionUser();
  if (user) {
    redirect("/account");
  }

  const params = await searchParams;
  const raw = typeof params.error === "string" ? params.error : undefined;
  const errorMessage = raw ? ERROR_MESSAGES[raw] ?? "Sign-in failed. Please try again." : undefined;

  redirect(`/login?redirect=${encodeURIComponent(`${config.publicOrigin}/account`)}`);
}