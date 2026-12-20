"use client";

import { clearSession } from "@/lib/actions/session";
import { useSettledAction } from "@/lib/settled-action";
import { timestampDate } from "@zitadel/client";
import { Session } from "@zitadel/proto/zitadel/session/v2/session_pb";
import moment from "moment";
import { useLocale, useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Alert } from "./alert";
import { Avatar } from "./avatar";
import { isSessionPrimaryFactorAndLifetimeValid } from "./session-item";
import { Translated } from "./translated";

export function SessionClearItem({ session, reload }: { session: Session; reload: () => void }) {
  const currentLocale = useLocale();
  moment.locale(currentLocale === "zh" ? "zh-cn" : currentLocale);
  const t = useTranslations("error");

  const [_loading, setLoading] = useState<boolean>(false);
  // the list leaves for the post logout redirect URI right after the session is cleared
  const runAction = useSettledAction();

  /**
   * Returns true when the session was removed (server-side and from the cookie).
   * On failure the error is shown and the card must stay in the list.
   */
  async function clearSessionId(id: string): Promise<boolean> {
    setLoading(true);
    setError(null);
    try {
      const response = await runAction(() => clearSession({ sessionId: id }));
      if (response && "error" in response && response.error) {
        setError(response.error);
        return false;
      }
      return true;
    } catch {
      setError(t("couldNotClearSession"));
      return false;
    } finally {
      setLoading(false);
    }
  }

  const { valid, verifiedAt } = isSessionPrimaryFactorAndLifetimeValid(session);

  const [error, setError] = useState<string | null>(null);

  // TODO: To we have to call this?
  useRouter();

  return (
    <>
      <button
        onClick={async () => {
          if (await clearSessionId(session.id)) {
            reload();
          }
        }}
        className="auth-row group flex min-h-16 w-full flex-row items-center px-4 py-3 text-left"
      >
        <div className="shrink-0 pr-3.5">
          <Avatar
            size="small"
            loginName={session.factors?.user?.loginName as string}
            name={session.factors?.user?.displayName ?? ""}
          />
        </div>

        <div className="flex min-w-0 flex-col items-start overflow-hidden">
          <span className="max-w-full truncate text-[14px] font-medium">{session.factors?.user?.displayName}</span>
          <span className="auth-row-sub max-w-full truncate text-[13px]">{session.factors?.user?.loginName}</span>
          {valid ? (
            <span className="auth-row-sub mt-0.5 text-[12px]">
              {verifiedAt && (
                <Translated
                  i18nKey="verifiedAt"
                  namespace="logout"
                  data={{ time: moment(timestampDate(verifiedAt)).fromNow() }}
                />
              )}
            </span>
          ) : (
            verifiedAt && (
              <span className="auth-row-sub mt-0.5 text-[12px]">
                <Translated i18nKey="expired" namespace="accounts" />{" "}
                {session.expirationDate && moment(timestampDate(session.expirationDate)).fromNow()}
              </span>
            )
          )}
        </div>

        <span className="flex-grow"></span>
        <div className="relative flex flex-row items-center">
          <div className="mr-6 hidden items-center justify-center rounded-full border border-[#ebb3ac] bg-[#f8dad6]/60 px-2.5 py-0.5 text-[12px] font-medium text-[#8a1d15] group-hover:flex group-focus-visible:flex dark:border-[#f47a6b]/30 dark:bg-[#f47a6b]/10 dark:text-[#ebb3ac]">
            <Translated i18nKey="clear" namespace="logout" />
          </div>

          {valid ? (
            <div className="absolute right-0 mx-2 h-2 w-2 transform rounded-full bg-[#13694b] shadow-[0_0_0_3px_#13694b1f] dark:bg-[#4cc38a] dark:shadow-[0_0_0_3px_#4cc38a29]"></div>
          ) : (
            <div className="absolute right-0 mx-2 h-2 w-2 transform rounded-full bg-[#c8372d] shadow-[0_0_0_3px_#c8372d1f] dark:bg-[#f47a6b] dark:shadow-[0_0_0_3px_#f47a6b29]"></div>
          )}
        </div>
      </button>
      {error && <Alert>{error}</Alert>}
    </>
  );
}
