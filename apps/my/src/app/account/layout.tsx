import { redirect } from "next/navigation";
import { AccountShell } from "@/components/account-shell";
import { getSessionUser } from "@/lib/session";
import { getUser, getMetadata } from "@/lib/zitadel";

export const dynamic = "force-dynamic";

/** Shared layout for all /account/* pages: session gate + Craft Science shell
 *  with the user card in the sidebar. */
export default async function AccountLayout({ children }: { children: React.ReactNode }) {
  const session = await getSessionUser();
  if (!session) redirect("/login");

  // Best-effort sidebar identity: fall back to session claims if the core is
  // unreachable so the page still renders.
  let name = session.name ?? "";
  let avatar: string | null = null;
  try {
    const [userRes, meta] = await Promise.all([getUser(session), getMetadata(session).catch(() => ({}) as Record<string, string>)]);
    const profile = userRes.user.human?.profile;
    name = [profile?.givenName, profile?.familyName].filter(Boolean).join(" ") || name;
    avatar = meta["avatar"] ?? null;
  } catch {
    // keep session fallback
  }

  return (
    <AccountShell user={{ name, email: session.email ?? "", avatar }}>
      {children}
    </AccountShell>
  );
}