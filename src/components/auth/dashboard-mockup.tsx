/**
 * Rightful ID fork — decorative product panel shown on the right half of the
 * sign-in card. MC²-UI-inspired polish: hairline borders, soft elevation,
 * pill-shaped chips and a gentle float animation. Purely presentational:
 * aria-hidden, no data, no interactivity.
 */
const BAR_HEIGHTS = [38, 52, 44, 66, 58, 74, 62, 84, 70, 92, 78, 100];

function Bar({ h, active }: { h: number; active?: boolean }) {
  return (
    <span
      className={
        active
          ? "w-full rounded-t-[4px] bg-gradient-to-t from-[#13694b] to-[#2f9e77] dark:from-[#2f9e77] dark:to-[#4cc38a]"
          : "w-full rounded-t-[4px] bg-[#dcdfe9] transition-colors dark:bg-white/15"
      }
      style={{ height: `${h}%` }}
    />
  );
}

function SidebarRow({ active, w }: { active?: boolean; w: string }) {
  return (
    <div
      className={
        active
          ? "flex items-center gap-2 rounded-lg bg-[#eef0f7] px-2 py-1.5 dark:bg-white/10"
          : "flex items-center gap-2 px-2 py-1.5"
      }
    >
      <span
        className={
          active
            ? "h-2.5 w-2.5 rounded-[4px] bg-[#13694b] dark:bg-[#4cc38a]"
            : "h-2.5 w-2.5 rounded-[4px] bg-[#c9ccd9] dark:bg-white/25"
        }
      />
      <span
        className={active ? "h-1.5 rounded bg-[#9ba0b5]" : "h-1.5 rounded bg-[#d9dce8] dark:bg-white/20"}
        style={{ width: w }}
      />
    </div>
  );
}

export function DashboardMockup() {
  return (
    <div aria-hidden="true" className="absolute inset-0 overflow-hidden">
      {/* soft glows */}
      <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-white/40 blur-3xl dark:bg-white/5" />
      <div className="absolute -bottom-28 -left-20 h-72 w-72 rounded-full bg-[#13694b]/10 blur-3xl" />

      {/* main window */}
      <div className="absolute left-1/2 top-1/2 w-[88%] -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-[22px] border border-black/[0.06] bg-white shadow-[0_30px_70px_-20px_rgba(28,34,90,0.45)] dark:border-white/10 dark:bg-[#17171c] dark:shadow-[0_30px_70px_-20px_rgba(0,0,0,0.7)]">
        <div className="flex h-[330px]">
          {/* sidebar */}
          <div className="hidden w-[34%] flex-col gap-1 border-r border-[#ececf2] p-3 sm:flex dark:border-white/10">
            <div className="flex items-center gap-2 px-2 pb-3 pt-1">
              <span className="flex h-5 w-5 items-center justify-center rounded-md bg-[#16161a] text-[9px] font-bold text-white dark:bg-white dark:text-black">
                R
              </span>
              <span className="h-2 w-16 rounded bg-[#c9ccd9] dark:bg-white/25" />
            </div>
            <SidebarRow active w="62%" />
            <SidebarRow w="48%" />
            <SidebarRow w="56%" />
            <SidebarRow w="40%" />
            <SidebarRow w="52%" />
            <div className="mt-auto flex items-center gap-2 px-2 pb-1">
              <span className="h-4 w-4 rounded-full bg-[#d9dce8] dark:bg-white/20" />
              <span className="h-1.5 w-16 rounded bg-[#d9dce8] dark:bg-white/20" />
            </div>
          </div>

          {/* main area */}
          <div className="flex flex-1 flex-col gap-2.5 p-3.5">
            {/* topbar */}
            <div className="flex items-center justify-between">
              <span className="h-2 w-14 rounded bg-[#c9ccd9] dark:bg-white/25" />
              <div className="flex items-center gap-1.5">
                <span className="h-4 w-12 rounded-full bg-[#eef0f7] dark:bg-white/10" />
                <span className="h-4 w-4 rounded-full bg-[#d9dce8] dark:bg-white/20" />
              </div>
            </div>
            {/* stat cards */}
            <div className="grid grid-cols-3 gap-2">
              {[
                { label: "w-10", value: "w-12", delta: "bg-[#bfe3d2] dark:bg-[#4cc38a]/30" },
                { label: "w-12", value: "w-10", delta: "bg-[#bfe3d2] dark:bg-[#4cc38a]/30" },
                { label: "w-9", value: "w-14", delta: "bg-[#f3d3ce] dark:bg-[#f47a6b]/30" },
              ].map((c, i) => (
                <div key={i} className="rounded-xl border border-[#ececf2] p-2 dark:border-white/10">
                  <span className={`mb-1.5 block h-1.5 rounded bg-[#d9dce8] dark:bg-white/20 ${c.label}`} />
                  <span className={`mb-1.5 block h-2.5 rounded bg-[#16161a]/80 dark:bg-white/80 ${c.value}`} />
                  <span className={`block h-1.5 w-8 rounded-full ${c.delta}`} />
                </div>
              ))}
            </div>
            {/* chart */}
            <div className="flex flex-1 flex-col rounded-xl border border-[#ececf2] p-2.5 dark:border-white/10">
              <div className="mb-2 flex items-center justify-between">
                <span className="h-1.5 w-16 rounded bg-[#d9dce8] dark:bg-white/20" />
                <span className="h-1.5 w-8 rounded bg-[#d9dce8] dark:bg-white/20" />
              </div>
              <div className="relative flex flex-1 items-end gap-1.5">
                <span className="absolute inset-x-0 top-1/3 h-px bg-[#ececf2] dark:bg-white/10" />
                <span className="absolute inset-x-0 top-2/3 h-px bg-[#ececf2] dark:bg-white/10" />
                {BAR_HEIGHTS.map((h, i) => (
                  <Bar key={i} h={h} active={i === BAR_HEIGHTS.length - 2} />
                ))}
              </div>
            </div>
            {/* table rows */}
            <div className="flex flex-col gap-1.5">
              {[0, 1, 2].map((i) => (
                <div key={i} className="flex items-center gap-2">
                  <span className="h-3.5 w-3.5 rounded-full bg-[#d9dce8] dark:bg-white/20" />
                  <span className="h-1.5 w-24 rounded bg-[#d9dce8] dark:bg-white/20" />
                  <span className="ml-auto h-1.5 w-10 rounded-full bg-[#ececf2] dark:bg-white/10" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* floating logo chip */}
      <div className="auth-float absolute right-5 top-5 flex h-12 w-12 items-center justify-center rounded-2xl border border-black/[0.06] bg-white shadow-[0_14px_35px_-10px_rgba(28,34,90,0.4)] dark:border-white/10 dark:bg-[#17171c]">
        <svg viewBox="0 0 48 48" className="h-6 w-6 text-[#16161a] dark:text-[#ecebe6]" fill="none" aria-hidden="true">
          <rect x="2.5" y="2.5" width="43" height="43" rx="12" stroke="currentColor" strokeWidth="4" />
          <circle cx="24" cy="18.5" r="6.5" fill="currentColor" />
          <path d="M20.9 23.5 L18.2 37.5 L29.8 37.5 L27.1 23.5 Z" fill="currentColor" />
        </svg>
      </div>

      {/* floating stat chip */}
      <div className="auth-float-slow absolute bottom-7 left-3 rounded-2xl border border-black/[0.06] bg-white p-3 shadow-[0_14px_35px_-10px_rgba(28,34,90,0.4)] dark:border-white/10 dark:bg-[#17171c] md:left-6">
        <p className="mb-1 text-[9px] font-medium uppercase tracking-wide text-[#9ba0b5] dark:text-gray-500">Sessions</p>
        <p className="text-sm font-semibold text-[#16161a] dark:text-[#ecebe6]">12,450</p>
        <div className="mt-1.5 flex items-end gap-0.5">
          {[30, 55, 40, 70, 60, 90].map((h, i) => (
            <span key={i} className="w-1 rounded-sm bg-[#13694b]/70 dark:bg-[#4cc38a]/70" style={{ height: `${h * 0.18}px` }} />
          ))}
        </div>
      </div>
    </div>
  );
}