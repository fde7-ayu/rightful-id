import { Avatar } from "@/components/avatar";
import { getComponentRoundness } from "@/lib/theme";
import { ChevronDownIcon } from "@heroicons/react/24/outline";
import Link from "next/link";
import { Translated } from "./translated";

// Helper function to get user avatar container roundness from theme
function getUserAvatarRoundness(): string {
  return getComponentRoundness("avatarContainer");
}

type Props = {
  loginName?: string;
  displayName?: string;
  showDropdown: boolean;
  searchParams?: Record<string | number | symbol, string | undefined>;
};

export function UserAvatar({ loginName, displayName, showDropdown, searchParams }: Props) {
  const params = new URLSearchParams({});
  const userAvatarRoundness = getUserAvatarRoundness();

  if (searchParams?.sessionId) {
    params.set("sessionId", searchParams.sessionId);
  }

  if (searchParams?.organization) {
    params.set("organization", searchParams.organization);
  }

  if (searchParams?.requestId) {
    params.set("requestId", searchParams.requestId);
  }

  if (searchParams?.loginName) {
    params.set("loginName", searchParams.loginName);
  }

  return (
    <div
      className={`flex h-full max-w-full min-w-0 flex-row items-center self-start border border-[#e2e1dc] bg-white p-1 shadow-[0_1px_2px_#1616150d] dark:border-white/[0.12] dark:bg-white/[0.04] dark:shadow-none ${userAvatarRoundness}`}
    >
      <div>
        <Avatar size="small" name={displayName ?? loginName ?? ""} loginName={loginName ?? ""} />
      </div>
      <span className="ml-2.5 max-w-[250px] min-w-0 overflow-hidden pr-3 text-[14px] font-medium text-ellipsis whitespace-nowrap text-[#161615] dark:text-[#ecebe6]">
        {loginName}
      </span>
      <span className="flex-grow"></span>
      {showDropdown && (
        <Link
          href={"/accounts?" + params}
          className={`ml-2 flex h-7 w-7 shrink-0 items-center justify-center text-[#56554f] transition-colors hover:bg-[#1616150d] hover:text-[#161615] dark:text-[#b5b3ad] dark:hover:bg-white/10 dark:hover:text-[#ecebe6] ${userAvatarRoundness}`}
        >
          {/* Rightful ID fork: a name for the icon-only link (opens the account picker) */}
          <span className="sr-only">
            <Translated i18nKey="title" namespace="accounts" />
          </span>
          <ChevronDownIcon className="h-4 w-4" aria-hidden="true" />
        </Link>
      )}
    </div>
  );
}
