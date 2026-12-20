import { PanelHeader } from "@/components/account-shell";
import { AccessView } from "@/components/access-view";
import { getSessionUser } from "@/lib/session";
import { getUserAccess, getUserApps, type AppAccess, type UserAccess } from "@/lib/db";

export const dynamic = "force-dynamic";
export const metadata = { title: "Access & Roles" };

/** Access page: the organizations, projects, apps and roles the signed-in user has. */
export default async function AccessPage() {
  const session = await getSessionUser();

  let access: UserAccess | null = null;
  let apps: AppAccess[] = [];
  let error = false;
  if (session) {
    try {
      [access, apps] = await Promise.all([getUserAccess(session.sub), getUserApps(session.sub)]);
    } catch (err) {
      console.error("access page failed", err);
      error = true;
    }
  }

  return (
    <>
      <PanelHeader title="Access & Roles" backHref="/account" />
      {error || !access ? (
        <p className="rounded-xl bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
          Could not load your access information right now.
        </p>
      ) : (
        <AccessView access={access} apps={apps} />
      )}
    </>
  );
}
