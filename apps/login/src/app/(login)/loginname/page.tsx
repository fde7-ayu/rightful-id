import { redirect } from "next/navigation";

/**
 * Rightful ID fork: the sign-in form moved to the domain root (``/``). This
 * route is kept ONLY as a compatibility redirect so that existing OAuth/SAML
 * flow redirects (which target ``/loginname?requestId=...``), device-flow and
 * account-picker links, and any bookmarked ``/loginname`` URLs keep working.
 * All query parameters are forwarded verbatim to ``/``.
 */
export default async function Page(props: { searchParams: Promise<Record<string | number | symbol, string | undefined>> }) {
  const searchParams = await props.searchParams;

  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(searchParams ?? {})) {
    if (value !== undefined) {
      params.set(key, String(value));
    }
  }

  const qs = params.toString();
  redirect(qs ? `/?${qs}` : "/");
}