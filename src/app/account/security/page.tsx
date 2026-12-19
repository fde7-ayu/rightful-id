import { PanelHeader } from "@/components/account-shell";
import { PasswordForm } from "@/components/password-form";

export const dynamic = "force-dynamic";
export const metadata = { title: "Security" };

/** Security page: password change (with strength meter). */
export default function SecurityPage() {
  return (
    <>
      <PanelHeader title="Security" backHref="/account" />
      <PasswordForm />
    </>
  );
}