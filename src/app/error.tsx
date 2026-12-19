"use client";

/** Generic error boundary for the portal — light MC²-style card. */
export default function PortalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex min-h-dvh items-center justify-center bg-[#f6f6f4] px-4 py-10">
      <div className="w-full max-w-md rounded-[24px] border border-black/[0.08] bg-white p-8 shadow-[0_20px_60px_-20px_rgba(22,22,21,0.18)]">
        <p className="mb-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#c14b41]">Rightful ID</p>
        <h1 className="text-2xl font-bold tracking-tight text-[#161615]">Something went wrong</h1>
        <p className="mt-2 text-sm leading-relaxed text-[#161615]/60">
          {error.message || "An unexpected error occurred."}
        </p>
        <button
          type="button"
          onClick={reset}
          className="mt-6 w-full rounded-full bg-[#0a0a0a] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#2a2a28]"
        >
          Try again
        </button>
      </div>
    </div>
  );
}