import { redirect } from "next/navigation";

/**
 * Rightful ID fork: the sign-in form moved to the domain root (``/``). This
 * route is kept ONLY as a compatibility redirect so that existing OAuth/SAML
 * flow redirects (which target ``/loginname?requestId=...``), device-flow and
 * account-picker links, and any bookmarked ``/loginname`` URLs keep working.
 * All query parameters are forwarded verbatim to ``/``.
 */
export default async function Page(props: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const searchParams = await props.searchParams;

  // Only the query string is carried over; the target is always the fixed,
  // same-origin path "/" (basePath is added by redirect()), so nothing in the
  // request can choose where this redirect goes. Repeated keys are kept as
  // repeated keys instead of being joined into one comma-separated value.
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(searchParams ?? {})) {
    if (Array.isArray(value)) {
      value.forEach((v) => params.append(key, v));
    } else if (value !== undefined) {
      params.set(key, value);
    }
  }

  const qs = params.toString();
  redirect(qs ? `/?${qs}` : "/");
}
