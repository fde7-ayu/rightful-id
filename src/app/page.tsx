import Link from "next/link";
import { redirect } from "next/navigation";
import { PortalShell } from "@/components/portal-shell";
import { getSessionUser } from "@/lib/session";

export const dynamic = "force-dynamic";

/**
 * Landing page. With a valid session, go straight to the account; otherwise
 * show the branded landing with the sign-in call to action.
 */
const ERROR_MESSAGES: Record<string, string> = {
  invalid_request: "The sign-in request was invalid. Please try again.",
  state_mismatch: "The sign-in session expired. Please try again.",
  login_failed: "Sign-in could not be completed. Please try again.",
};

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
  const errorCode = typeof params.error === "string" ? params.error : undefined;
  const errorMessage = errorCode ? ERROR_MESSAGES[errorCode] ?? "Sign-in failed. Please try again." : undefined;

  return (
    <PortalShell>
      <div className="card">
        <p className="eyebrow">Rightful ID</p>
        <h1 className="title">One identity for everything you build.</h1>
        <p className="tagline">
          Sign in to manage your Rightful ID account — profile, email verification, and access to
          your connected applications.
        </p>
      </div>
      {errorMessage && (
        <div className="card error-box">
          <p className="tagline" style={{ marginTop: 0 }}>
            {errorMessage}
          </p>
        </div>
      )}
      <Link href="/login" className="btn btn-primary">
        Sign in
      </Link>
      <p className="footnote">
        Secured by Rightful ID. By signing in you agree to our terms of service and privacy
        policy.
      </p>
    </PortalShell>
  );
}
