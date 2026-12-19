import { redirect } from "next/navigation";
import { AuthLanding } from "@/components/auth-landing";
import { getSessionUser } from "@/lib/session";

export const dynamic = "force-dynamic";

const ERROR_MESSAGES: Record<string, string> = {
  invalid_request: "The sign-in request was invalid. Please try again.",
  state_mismatch: "The sign-in session expired. Please try again.",
  login_failed: "Sign-in could not be completed. Please try again.",
};

/**
 * Landing / sign-in page. With a valid session, go straight to the account;
 * otherwise show the split-screen auth page with the sign-in form.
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

  return <AuthLanding errorMessage={errorMessage} />;
}