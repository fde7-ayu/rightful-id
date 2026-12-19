import { redirect } from "next/navigation";
import { PanelHeader } from "@/components/account-shell";
import { ProfileForm, type ProfileData } from "@/components/profile-form";
import { getSessionUser } from "@/lib/session";
import { getUser, getMetadata } from "@/lib/zitadel";

export const dynamic = "force-dynamic";
export const metadata = { title: "Account Settings" };

/** Account settings landing page: user information + profile photo. */
export default async function AccountPage() {
  const session = await getSessionUser();
  if (!session) redirect("/login");

  let data: ProfileData;
  try {
    const [res, meta] = await Promise.all([getUser(session.sub), getMetadata(session.sub)]);
    const u = res.user;
    data = {
      givenName: u.human?.profile?.givenName ?? "",
      familyName: u.human?.profile?.familyName ?? "",
      nickName: u.human?.profile?.nickName ?? "",
      preferredLanguage: u.human?.profile?.preferredLanguage ?? "",
      email: u.human?.email?.email ?? session.email ?? "",
      emailVerified: u.human?.email?.isVerified ?? false,
      userId: u.userId,
      createdAt: u.details?.creationDate ?? "",
      passwordChanged: u.human?.passwordChanged ?? "",
      avatar: meta["avatar"] ?? null,
    };
  } catch (err) {
    console.error("account page: failed to load profile", err);
    return (
      <>
        <PanelHeader title="Account Settings" backHref="/" />
        <p className="rounded-xl bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
          Could not load your profile. Please try again later.
        </p>
      </>
    );
  }

  return (
    <>
      <PanelHeader title="Account Settings" backHref="/" />
      <ProfileForm initial={data} />
    </>
  );
}