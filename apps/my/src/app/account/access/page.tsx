import { redirect } from "next/navigation";
import { PanelHeader } from "@/components/account-shell";
import { AccessView } from "@/components/access-view";
import { Notice } from "@/components/ui";
import { getSessionUser } from "@/lib/session";
import { getUserAccess, type AppAccess, type UserAccess } from "@/lib/zitadel";
import { listProjectApps } from "@/lib/zitadel-admin";

export const dynamic = "force-dynamic";
export const metadata = { title: "Access & Roles" };

/** Access page: the organizations, projects, apps and roles the signed-in user has. */
export default async function AccessPage() {
  const session = await getSessionUser();
  if (!session) redirect("/login?redirect=/account/access");

  let access: UserAccess | null = null;
  let apps: AppAccess[] = [];
  try {
    access = await getUserAccess(session);
  } catch (err) {
    console.error("access page failed:", err instanceof Error ? err.message : err);
  }
  if (access) {
    // App launch links are a convenience: a failure here must not hide roles.
    apps = await listProjectApps(access).catch((err) => {
      console.error("access page: apps failed:", err instanceof Error ? err.message : err);
      return [];
    });
  }

  return (
    <>
      <PanelHeader
        title="Access & Roles"
        description="Organizations, projects and apps you can use, and your role in each."
      />
      {access ? (
        <AccessView access={access} apps={apps} />
      ) : (
        <Notice tone="error" title="Could not load your access information">
          Please reload the page in a moment. If this keeps happening, sign out and sign in again.
        </Notice>
      )}
    </>
  );
}
