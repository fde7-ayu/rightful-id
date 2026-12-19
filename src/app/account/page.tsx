import { redirect } from "next/navigation";
import { PortalShell } from "@/components/portal-shell";
import { getSessionUser } from "@/lib/session";

export const dynamic = "force-dynamic";
export const metadata = { title: "My Account" };

function initials(name?: string, email?: string): string {
  const source = name?.trim() || email?.split("@")[0] || "?";
  const parts = source.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
  return source.slice(0, 2).toUpperCase();
}

/** Shows the signed-in user's profile. Without a valid session, redirect
 * to the sign-in flow. */
export default async function AccountPage() {
  const user = await getSessionUser();
  if (!user) {
    redirect("/login");
  }

  return (
    <PortalShell>
      <div className="card">
        <div className="profile-avatar" aria-hidden="true">
          {initials(user.name, user.email)}
        </div>
        <p className="eyebrow">My Account</p>
        <h1 className="title">{user.name ?? "Signed in"}</h1>

        <dl className="profile-list">
          <div className="profile-row">
            <dt>Email</dt>
            <dd>{user.email ?? "—"}</dd>
          </div>
          <div className="profile-row">
            <dt>Email verified</dt>
            <dd>
              {user.emailVerified ? (
                <span className="badge badge-ok">Verified</span>
              ) : (
                <span className="badge badge-warn">Not verified</span>
              )}
            </dd>
          </div>
          <div className="profile-row">
            <dt>Account ID</dt>
            <dd>{user.sub}</dd>
          </div>
        </dl>

        <div className="actions">
          <form action="/logout" method="post">
            <button type="submit" className="btn btn-danger">
              Sign out
            </button>
          </form>
        </div>
      </div>
      <p className="footnote">Session is stored locally and expires automatically.</p>
    </PortalShell>
  );
}
