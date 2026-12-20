import { PanelHeader } from "@/components/page-header";
import { MfaSection } from "@/components/mfa-section";
import { PasswordForm } from "@/components/password-form";
import { PasswordlessSection } from "@/components/passwordless-section";

export const dynamic = "force-dynamic";
export const metadata = { title: "Security" };

/** Security page: password change, MFA and passwordless sign-in. */
export default function SecurityPage() {
  return (
    <>
      <PanelHeader
        title="Security"
        description="Keep your Rightful ID safe: password, two-factor authentication, passkeys and passwordless sign-in."
      />
      <div className="space-y-6">
        <PasswordForm />
        <MfaSection />
        <PasswordlessSection />
      </div>
    </>
  );
}