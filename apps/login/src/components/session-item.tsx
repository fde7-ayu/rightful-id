"use client";

import { sendLoginname } from "@/lib/actions/loginname";
import { clearSession, continueWithSession, ContinueWithSessionCommand } from "@/lib/actions/session";
import { handleServerActionResponse } from "@/lib/client-utils";
import { useSettledAction } from "@/lib/settled-action";
import { XCircleIcon } from "@heroicons/react/24/outline";
import * as Tooltip from "@radix-ui/react-tooltip";
import { Timestamp, timestampDate } from "@zitadel/client";
import { Session } from "@zitadel/proto/zitadel/session/v2/session_pb";
import moment from "moment";
import { useLocale, useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import React, { useRef, useState } from "react";
import { Alert } from "./alert";
import { Avatar } from "./avatar";
import { Translated } from "./translated";

export function isSessionPrimaryFactorAndLifetimeValid(session: Partial<Session>): {
  valid: boolean;
  verifiedAt?: Timestamp;
} {
  const validPassword = session?.factors?.password?.verifiedAt;
  const validPasskey = session?.factors?.webAuthN?.verifiedAt;
  const validIDP = session?.factors?.intent?.verifiedAt;

  const stillValid = session.expirationDate ? timestampDate(session.expirationDate) > new Date() : true;

  const verifiedAt = validPassword || validPasskey || validIDP;
  const valid = !!((validPassword || validPasskey || validIDP) && stillValid);

  return { valid, verifiedAt };
}

export function SessionItem({ session, reload, requestId }: { session: Session; reload: () => void; requestId?: string }) {
  const currentLocale = useLocale();
  moment.locale(currentLocale === "zh" ? "zh-cn" : currentLocale);
  const t = useTranslations("error");

  const [_loading, setLoading] = useState<boolean>(false);

  /**
   * Returns true when the session was removed (server-side and from the cookie).
   * On failure the error is shown and the card must stay in the list.
   */
  async function clearSessionId(id: string): Promise<boolean> {
    setLoading(true);
    setError(null);
    try {
      const response = await clearSession({ sessionId: id });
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

  const router = useRouter();
  const runAction = useSettledAction();
  const continuing = useRef(false);

  return (
    <>
      <Tooltip.Root delayDuration={300}>
        <Tooltip.Trigger asChild>
          <button
            onClick={async () => {
              // one request per card at a time: a second click while the first one waits
              // would complete the same auth request twice
              if (continuing.current) {
                return;
              }
              continuing.current = true;
              setLoading(true);
              try {
                if (valid && session?.factors?.user) {
                  const command: ContinueWithSessionCommand = { sessionId: session.id, requestId };

                  const callbackResponse = await runAction(() => continueWithSession(command));

                  handleServerActionResponse(callbackResponse, router, (e) => setError(e));
                } else if (session.factors?.user) {
                  const command = {
                    loginName: session.factors?.user?.loginName,
                    organization: session.factors.user.organizationId,
                    requestId: requestId,
                  };
                  const res = await runAction(() => sendLoginname(command));

                  handleServerActionResponse(res, router, (e) => setError(e));
                }
              } catch {
                setError("An internal error occurred");
              } finally {
                continuing.current = false;
                setLoading(false);
              }
            }}
            className="group flex min-h-16 w-full flex-row items-center rounded-xl border border-[#e2e1dc] bg-white px-4 py-3 text-left shadow-[0_1px_2px_#1616150d] transition-colors hover:border-[#c9c8c2] hover:bg-[#f7f7f4] dark:border-white/[0.12] dark:bg-white/[0.04] dark:shadow-none dark:hover:border-white/25 dark:hover:bg-white/[0.07]"
          >
            <div className="shrink-0 pr-3.5">
              <Avatar
                size="small"
                loginName={session.factors?.user?.loginName as string}
                name={session.factors?.user?.displayName ?? ""}
              />
            </div>

            <div className="flex min-w-0 flex-col items-start overflow-hidden">
              <span className="max-w-full truncate text-[14px] font-medium text-[#161615] dark:text-[#ecebe6]">
                {session.factors?.user?.displayName}
              </span>
              <span className="max-w-full truncate text-[13px] text-[#56554f] dark:text-[#b5b3ad]">
                {session.factors?.user?.loginName}
              </span>
              {valid ? (
                <span className="mt-1 inline-flex items-center gap-1 rounded-full border border-[#a9cfbe] bg-[#d6e9e0]/60 px-2 py-px text-[11.5px] font-medium text-[#0d4a35] dark:border-[#4cc38a]/40 dark:bg-[#4cc38a]/10 dark:text-[#a9cfbe]">
                  <Translated i18nKey="verified" namespace="accounts" />{" "}
                  {verifiedAt && moment(timestampDate(verifiedAt)).fromNow()}
                </span>
              ) : (
                verifiedAt && (
                  <span className="mt-1 inline-flex items-center gap-1 rounded-full border border-[#e2c48a] bg-[#f5e4c3]/60 px-2 py-px text-[11.5px] font-medium text-[#6a4100] dark:border-[#e9b04a]/35 dark:bg-[#e9b04a]/10 dark:text-[#f2cb85]">
                    <Translated i18nKey="expired" namespace="accounts" />{" "}
                    {session.expirationDate && moment(timestampDate(session.expirationDate)).fromNow()}
                  </span>
                )
              )}
            </div>

            <span className="flex-grow"></span>
            <div className="relative flex flex-row items-center">
              {valid ? (
                <div className="absolute right-6 mx-2 h-2 w-2 transform rounded-full bg-[#13694b] shadow-[0_0_0_3px_#13694b1f] transition-all group-hover:right-6 sm:right-0 dark:bg-[#4cc38a] dark:shadow-[0_0_0_3px_#4cc38a29]"></div>
              ) : (
                <div className="absolute right-6 mx-2 h-2 w-2 transform rounded-full bg-[#c8372d] shadow-[0_0_0_3px_#c8372d1f] transition-all group-hover:right-6 sm:right-0 dark:bg-[#f47a6b] dark:shadow-[0_0_0_3px_#f47a6b29]"></div>
              )}

              <XCircleIcon
                className="h-5 w-5 text-[#7c7b75] opacity-60 transition-all group-hover:block hover:opacity-100 sm:hidden dark:text-[#b5b3ad]"
                onClick={async (event: React.MouseEvent) => {
                  event.preventDefault();
                  event.stopPropagation();
                  if (await clearSessionId(session.id)) {
                    reload();
                  }
                }}
              />
            </div>
          </button>
        </Tooltip.Trigger>
        {valid && session.expirationDate && (
          <Tooltip.Portal>
            <Tooltip.Content
              className="z-50 rounded-lg bg-[#161615] px-3 py-2 text-xs font-medium text-white shadow-[0_8px_24px_#16161533] select-none dark:bg-[#ecebe6] dark:text-[#0c0c0b]"
              sideOffset={5}
            >
              Expires {moment(timestampDate(session.expirationDate)).fromNow()}
              <Tooltip.Arrow className="fill-[#161615] dark:fill-[#ecebe6]" />
            </Tooltip.Content>
          </Tooltip.Portal>
        )}
      </Tooltip.Root>
      {error && <Alert>{error}</Alert>}
    </>
  );
}
