import { PanelHeader } from "@/components/account-shell";
import { MfaSection } from "@/components/mfa-section";
import { PasswordForm } from "@/components/password-form";
import { PasswordlessSection } from "@/components/passwordless-section";

export const dynamic = "force-dynamic";
export const metadata = { title: "Security" };

/** Security page: password change, MFA and passwordless sign-in. */
export default function SecurityPage() {
  return (
    <>
      <PanelHeader title="Security" description="Password, two-factor authentication and passkeys." />
      <div className="space-y-8">
        <PasswordForm />
        <MfaSection />
        <PasswordlessSection />
      </div>
    </>
  );
}