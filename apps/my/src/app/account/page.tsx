import { redirect } from "next/navigation";
import { PanelHeader } from "@/components/account-shell";
import { ContactSection } from "@/components/contact-section";
import { DeleteAccountCard } from "@/components/delete-account-card";
import { ProfileForm, type ProfileData } from "@/components/profile-form";
import { Notice } from "@/components/ui";
import { getSessionUser } from "@/lib/session";
import { getUser, getMetadata } from "@/lib/zitadel";

export const dynamic = "force-dynamic";
export const metadata = { title: "Account Settings" };

/** Account settings landing page: profile, contact methods and danger zone. */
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
        <PanelHeader title="Account Settings" description="Your name, photo and contact details." />
        <Notice tone="error" title="Could not load your profile">
          Please reload the page in a moment. If this keeps happening, sign out and sign in again.
        </Notice>
      </>
    );
  }

  return (
    <>
      <PanelHeader title="Account Settings" description="Your name, photo and contact details." />
      <div className="space-y-6">
        <ProfileForm initial={data} />
        <ContactSection initial={contact} />
        <DeleteAccountCard />
      </div>
    </>
  );
}