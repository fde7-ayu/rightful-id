"use client";

import { useState } from "react";
import { GoogleIcon } from "./icons";

/**
 * "Sign in with Google" button.
 *
 * A Google identity provider is not configured on this Zitadel instance yet, so
 * the button cannot complete a real sign-in. Until one is set up, clicking it
 * reveals a friendly inline notice instead of sending the user down a broken
 * OAuth path. Once a Google IdP exists, swap the notice for a link to the
 * authorize endpoint with `idp_id` (or `kc=google`) set.
 */
export function GoogleSignInButton() {
  const [notice, setNotice] = useState(false);

  return (
    <div>
      <button
        type="button"
        onClick={() => setNotice((v) => !v)}
        aria-expanded={notice}
        className="flex w-full items-center justify-center gap-3 rounded-xl border-2 border-[#161615]/10 bg-white px-4 py-3 text-sm font-semibold text-[#161615] transition hover:border-[#161615]/20 hover:bg-[#f4f3ef] focus:outline-none focus:ring-4 focus:ring-[#161615]/5"
      >
        <GoogleIcon className="h-5 w-5" />
        Sign in with Google
      </button>
      {notice && (
        <p className="mt-3 rounded-xl border border-[#161615]/10 bg-[#f4f3ef] px-4 py-3 text-center text-xs leading-relaxed text-[#161615]/60">
          Google sign-in is not available yet. Please sign in with your email address above.
        </p>
      )}
    </div>
  );
}