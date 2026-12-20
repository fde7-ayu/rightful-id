import { PanelHeader } from "@/components/account-shell";
import { ActivitySection } from "@/components/activity-section";

export const dynamic = "force-dynamic";
export const metadata = { title: "Activity" };

/** Activity page: recent account changes and active sessions. */
export default function ActivityPage() {
  return (
    <>
      <PanelHeader title="Activity" description="Where you are signed in and recent changes to your account." />
      <ActivitySection />
    </>
  );
}