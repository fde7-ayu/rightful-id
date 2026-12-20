"use client";

import { AuthShell } from "@/components/auth/auth-shell";
import { Button } from "@/components/button";
import { Translated } from "@/components/translated";
import { useEffect } from "react";

export default function Error({ error, reset }: any) {
  useEffect(() => {
    console.log("logging error:", error);
  }, [error]);

  return (
    <AuthShell>
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-semibold tracking-tight">
          <Translated i18nKey="title" namespace="error" />
        </h1>
        <p className="ztdl-p">{error?.message}</p>
      </div>

      <div className="flex w-full flex-col gap-3">
        <Button data-i18n-key="error.tryagain" onClick={() => reset()} className="w-full">
          <Translated i18nKey="tryagain" namespace="error" />
        </Button>
      </div>
    </AuthShell>
  );
}