import Link from "next/link";
import { PanelHeader, SectionLinks } from "@/components/page-header";
import { ActivityIcon } from "@/components/icons";
import { MfaSection } from "@/components/mfa-section";
import { PasswordForm } from "@/components/password-form";
import { PasswordlessSection } from "@/components/passwordless-section";
import { buttonCls } from "@/components/ui";

export const dynamic = "force-dynamic";
export const metadata = { title: "Security" };

/** Security page: password change, MFA and passwordless sign-in. */
export default function SecurityPage() {
  return (
    <>
      <PanelHeader
        title="Security"
        description="Keep your Rightful ID safe: password, two-factor authentication, passkeys and passwordless sign-in."
        actions={
          <Link href="/account/activity" className={buttonCls.secondary}>
            <ActivityIcon className="h-4 w-4" />
            Where I&apos;m signed in
          </Link>
        }
      >
        <SectionLinks
          links={[
            { href: "#password", label: "Password" },
            { href: "#two-factor", label: "Two-factor" },
            { href: "#passwordless", label: "Passwordless" },
          ]}
        />
      </PanelHeader>
      <div className="space-y-6">
        <PasswordForm />
        <MfaSection />
        <PasswordlessSection />
      </div>
    </>
  );
}
