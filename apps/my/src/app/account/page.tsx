import { redirect } from "next/navigation";
import { PanelHeader } from "@/components/page-header";
import { ContactSection } from "@/components/contact-section";
import { DeleteAccountCard } from "@/components/delete-account-card";
import { ProfileForm, type ProfileData } from "@/components/profile-form";
import Link from "next/link";
import { CalendarIcon, KeyIcon, MailIcon, PhoneIcon, ShieldIcon } from "@/components/icons";
import { buttonCls, Notice, StatTile } from "@/components/ui";
import { getSessionUser } from "@/lib/session";
import { getUser, getMetadata } from "@/lib/zitadel";

export const dynamic = "force-dynamic";
export const metadata = { title: "Profile" };

const HEADER = {
  title: "Profile",
  description: "Your name, photo and contact details, shared with every app you sign in to with Rightful ID.",
};

function formatDate(value: string): string {
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? "—" : d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

/** Account landing page: overview tiles, profile, contact methods and danger zone. */
export default async function AccountPage() {
  const session = await getSessionUser();
  if (!session) redirect("/login");

  let data: ProfileData;
  let contact = { email: "", emailVerified: false, phone: "", phoneVerified: false };
  try {
    const [res, meta] = await Promise.all([getUser(session), getMetadata(session).catch(() => ({}) as Record<string, string>)]);
    const u = res.user;
    data = {
      givenName: u.human?.profile?.givenName ?? "",
      familyName: u.human?.profile?.familyName ?? "",
      nickName: u.human?.profile?.nickName ?? "",
      preferredLanguage: u.human?.profile?.preferredLanguage ?? "",
      gender: u.human?.profile?.gender ?? "",
      email: u.human?.email?.email ?? session.email ?? "",
      emailVerified: u.human?.email?.isVerified ?? false,
      userId: u.userId,
      createdAt: u.details?.creationDate ?? "",
      passwordChanged: u.human?.passwordChanged ?? "",
      avatar: meta["avatar"] ?? null,
    };
    contact = {
      email: data.email,
      emailVerified: data.emailVerified,
      phone: u.human?.phone?.phone ?? "",
      phoneVerified: u.human?.phone?.isVerified ?? false,
    };
  } catch (err) {
    console.error("account page: failed to load profile:", err instanceof Error ? err.message : err);
    return (
      <>
        <PanelHeader {...HEADER} />
        <Notice tone="error" title="Could not load your profile">
          Please reload the page in a moment. If this keeps happening, sign out and sign in again.
        </Notice>
      </>
    );
  }

  return (
    <>
      <PanelHeader
        {...HEADER}
        actions={
          <Link href="/account/security" className={buttonCls.primary}>
            <ShieldIcon className="h-4 w-4" />
            Security settings
          </Link>
        }
      >
        <div className="grid grid-cols-1 gap-3 min-[420px]:grid-cols-2 xl:grid-cols-4">
          <StatTile
            icon={<MailIcon className="h-[18px] w-[18px]" />}
            tone={contact.emailVerified ? "accent" : "warn"}
            label="Email"
            value={contact.emailVerified ? "Verified" : "Not verified"}
            hint={contact.email || "No email"}
          />
          <StatTile
            icon={<PhoneIcon className="h-[18px] w-[18px]" />}
            tone={contact.phone ? (contact.phoneVerified ? "accent" : "warn") : "neutral"}
            label="Phone"
            value={contact.phone ? (contact.phoneVerified ? "Verified" : "Not verified") : "Not added"}
            hint={contact.phone || "Optional, for SMS codes"}
          />
          <StatTile
            icon={<KeyIcon className="h-[18px] w-[18px]" />}
            label="Password"
            value={data.passwordChanged ? formatDate(data.passwordChanged) : "Never changed"}
            hint="Last changed"
          />
          <StatTile
            icon={<CalendarIcon className="h-[18px] w-[18px]" />}
            label="Member since"
            value={data.createdAt ? formatDate(data.createdAt) : "—"}
            hint="Account created"
          />
        </div>
      </PanelHeader>
      <div className="space-y-6">
        <ProfileForm initial={data} />
        <ContactSection initial={contact} />
        <DeleteAccountCard />
      </div>
    </>
  );
}