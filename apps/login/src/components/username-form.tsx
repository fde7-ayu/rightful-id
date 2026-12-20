"use client";

import { sendLoginname } from "@/lib/actions/loginname";
import { handleServerActionResponse } from "@/lib/client-utils";
import { useSettledAction } from "@/lib/settled-action";
import { UserIcon, UserPlusIcon } from "@heroicons/react/24/outline";
import { LoginSettings } from "@zitadel/proto/zitadel/settings/v2/login_settings_pb";
import { useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { Alert } from "./alert";
import { Button, ButtonVariants } from "./button";
import { TextInput } from "./input";
import { Spinner } from "./spinner";
import { Translated } from "./translated";

type Inputs = {
  loginName: string;
};

type Props = {
  loginName: string | undefined;
  requestId: string | undefined;
  loginSettings: LoginSettings | undefined;
  organization?: string;
  defaultOrganization?: string;
  suffix?: string;
  hideSuffix?: boolean;
  submit: boolean;
  allowRegister: boolean;
};

export function UsernameForm({
  loginName,
  requestId,
  organization,
  defaultOrganization,
  suffix,
  hideSuffix,
  loginSettings,
  submit,
  allowRegister,
}: Props) {
  const { register, handleSubmit, formState } = useForm<Inputs>({
    mode: "onChange",
    defaultValues: {
      loginName: loginName ? loginName : "",
    },
  });

  const t = useTranslations("loginname");

  const router = useRouter();
  const runAction = useSettledAction();

  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>("");

  const submitLoginName = useCallback(
    async (values: Inputs, organization?: string) => {
      setLoading(true);

      try {
        const res = await runAction(() =>
          sendLoginname({
            loginName: values.loginName,
            organization,
            defaultOrganization,
            requestId,
            suffix,
          }),
        );

        handleServerActionResponse(res, router, setError);
        return res;
      } catch {
        setError(t("errors.internalError"));
      } finally {
        setLoading(false);
      }
    },
    [defaultOrganization, requestId, suffix, router, runAction, t],
  );

  useEffect(() => {
    if (submit && loginName) {
      // When we navigate to this page, we always want to be redirected if submit is true and the parameters are valid.
      submitLoginName({ loginName }, organization);
    }
  }, [submit, loginName, organization, submitLoginName]);

  let inputLabel = t("labels.loginname");
  if (loginSettings?.disableLoginWithEmail && loginSettings?.disableLoginWithPhone) {
    inputLabel = t("labels.username");
  } else if (loginSettings?.disableLoginWithEmail) {
    inputLabel = t("labels.usernameOrPhoneNumber");
  } else if (loginSettings?.disableLoginWithPhone) {
    inputLabel = t("labels.usernameOrEmail");
  }

  return (
    <>
      <form className="flex w-full flex-col gap-4">
        <div className="">
          <TextInput
            type="text"
            autoComplete="username"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            autoFocus
            {...register("loginName", { required: t("required.loginName") })}
            label={inputLabel}
            data-testid="username-text-input"
            icon={<UserIcon className="h-[18px] w-[18px]" />}
            suffix={hideSuffix ? undefined : suffix}
          />
        </div>

        {error && (
          <div className="" data-testid="error">
            <Alert>{error}</Alert>
          </div>
        )}
        <div className="flex w-full flex-row items-center gap-3">
          <Button
            data-testid="submit-button"
            type="submit"
            className="h-11 w-full flex-1 text-[15px] font-medium"
            variant={ButtonVariants.Primary}
            disabled={loading || !formState.isValid}
            onClick={handleSubmit((e) => submitLoginName(e, organization))}
          >
            {loading && <Spinner className="mr-2 h-5 w-5" />}
            <Translated i18nKey="submit" namespace="loginname" />
          </Button>
        </div>
        {allowRegister && (
          <button
            type="button"
            onClick={() => {
              const registerParams = new URLSearchParams();
              if (organization) {
                registerParams.append("organization", organization);
              }
              if (requestId) {
                registerParams.append("requestId", requestId);
              }

              router.push("/register?" + registerParams);
            }}
            disabled={loading}
            data-testid="register-button"
            className="auth-register flex w-full items-center justify-center gap-2 border border-[#161615]/10 bg-white px-4 py-2.5 text-sm font-semibold text-[#161615] transition-colors hover:border-[#13694b]/40 hover:text-[#13694b] disabled:opacity-50 dark:border-white/10 dark:bg-white/5 dark:text-[#ecebe6] dark:hover:border-[#4cc38a]/40 dark:hover:text-[#4cc38a]"
          >
            <UserPlusIcon className="h-[18px] w-[18px]" />
            <Translated i18nKey="register" namespace="loginname" />
          </button>
        )}
      </form>
    </>
  );
}
