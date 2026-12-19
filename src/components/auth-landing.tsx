import { RightfulMarkIcon } from "./icons";
import { CircuitPattern } from "./circuit-pattern";
import { GoogleSignInButton } from "./google-signin-button";

/**
 * Rightful ID — sign-in landing page.
 *
 * Split-screen layout: the left panel carries the brand (mark, wordmark, tagline
 * and a subtle circuit pattern); the right column holds the sign-in card with the
 * email/password form, a "Sign in with Google" button, and supporting links.
 * On mobile it collapses to a single column with the logo shown up top.
 */
export function AuthLanding({ errorMessage }: { errorMessage?: string }) {
  return (
    <div className="flex min-h-screen flex-col md:flex-row">
      {/* ---------------- LEFT — brand panel ---------------- */}
      <aside className="relative hidden overflow-hidden bg-[#0a0a0a] md:flex md:w-[52%] md:flex-col md:justify-between md:p-12 lg:p-16">
        <CircuitPattern />

        {/* wordmark, top-left */}
        <div className="relative z-10 flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#ecebe6]">
            <RightfulMarkIcon className="h-7 w-7" />
          </span>
          <span className="text-xl font-semibold tracking-tight text-[#ecebe6]">
            Rightful<span className="ml-1.5 font-bold tracking-[0.18em] text-[#4cc38a]">ID</span>
          </span>
        </div>

        {/* tagline, center-left */}
        <div className="relative z-10 max-w-md">
          <h1 className="text-4xl font-bold leading-tight tracking-tight text-[#ecebe6] lg:text-5xl">
            One identity.
            <br />
            <span className="text-[#4cc38a]">Every app.</span>
          </h1>
          <p className="mt-5 text-base leading-relaxed text-[#ecebe6]/60">
            Sign in to manage your Rightful ID account — your profile, security and access to
            every connected application, all in one place.
          </p>
        </div>

        {/* footer, bottom-left */}
        <div className="relative z-10 flex items-center gap-2 text-xs text-[#ecebe6]/40">
          <span className="inline-block h-1.5 w-1.5 rounded-full bg-[#4cc38a]" />
          Secured by Rightful ID
        </div>
      </aside>

      {/* ---------------- RIGHT — sign-in column ---------------- */}
      <main className="flex flex-1 items-center justify-center bg-[#f4f3ef] px-6 py-12 md:px-12">
        <div className="w-full max-w-[400px]">
          {/* mobile logo */}
          <div className="mb-8 flex items-center gap-3 md:hidden">
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#0a0a0a]">
              <RightfulMarkIcon className="h-6 w-6" />
            </span>
            <span className="text-lg font-semibold tracking-tight text-[#161615]">
              Rightful<span className="ml-1.5 font-bold tracking-[0.18em] text-[#13694b]">ID</span>
            </span>
          </div>

          <div className="rounded-3xl border border-black/5 bg-white p-8 shadow-[0_20px_60px_-20px_rgba(0,0,0,0.15)] sm:p-10">
            <h2 className="text-2xl font-bold tracking-tight text-[#161615]">Welcome back</h2>
            <p className="mt-2 text-sm text-[#161615]/55">
              Sign in to continue to your Rightful ID account.
            </p>

            {errorMessage && (
              <div className="mt-5 rounded-xl border border-[#e5695e]/30 bg-[#e5695e]/8 px-4 py-3 text-sm font-medium text-[#c14b41]">
                {errorMessage}
              </div>
            )}

            <form action="/api/auth/signin" method="post" className="mt-7 space-y-4">
              <div>
                <label htmlFor="email" className="mb-1.5 block text-sm font-semibold text-[#161615]">
                  Email address
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  placeholder="you@example.com"
                  className="w-full rounded-xl border-2 border-[#161615]/10 bg-[#f4f3ef] px-4 py-3 text-sm text-[#161615] outline-none transition placeholder:text-[#161615]/35 focus:border-[#13694b] focus:bg-white focus:ring-4 focus:ring-[#13694b]/10"
                />
              </div>
              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label htmlFor="password" className="block text-sm font-semibold text-[#161615]">
                    Password
                  </label>
                  <a
                    href="https://auth.rightfulstack.com/password"
                    className="text-xs font-semibold text-[#13694b] hover:underline"
                  >
                    Forgot password?
                  </a>
                </div>
                <input
                  id="password"
                  name="password"
                  type="password"
                  autoComplete="current-password"
                  required
                  placeholder="••••••••"
                  className="w-full rounded-xl border-2 border-[#161615]/10 bg-[#f4f3ef] px-4 py-3 text-sm text-[#161615] outline-none transition placeholder:text-[#161615]/35 focus:border-[#13694b] focus:bg-white focus:ring-4 focus:ring-[#13694b]/10"
                />
              </div>

              <button
                type="submit"
                className="mt-2 w-full rounded-xl bg-[#13694b] px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-[#13694b]/25 transition hover:bg-[#0f5a40] focus:outline-none focus:ring-4 focus:ring-[#13694b]/20"
              >
                Sign in
              </button>
            </form>

            {/* divider */}
            <div className="my-6 flex items-center gap-3">
              <span className="h-px flex-1 bg-[#161615]/10" />
              <span className="text-xs font-medium uppercase tracking-wide text-[#161615]/40">
                or continue with
              </span>
              <span className="h-px flex-1 bg-[#161615]/10" />
            </div>

            {/* Sign in with Google */}
            <GoogleSignInButton />

            <p className="mt-7 text-center text-sm text-[#161615]/55">
              Access is by invitation.{" "}
              <span className="font-semibold text-[#161615]">Need help?</span>
            </p>
          </div>

          <p className="mt-6 text-center text-xs leading-relaxed text-[#161615]/40">
            By signing in you agree to our terms of service and privacy policy.
          </p>
        </div>
      </main>
    </div>
  );
}