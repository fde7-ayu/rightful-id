import { PanelHeader } from "@/components/account-shell";
import { ConnectionsSection } from "@/components/connections-section";

export const dynamic = "force-dynamic";
export const metadata = { title: "Connections" };

/** Connections page: external identity providers linked to the account. */
export default function ConnectionsPage() {
  return (
    <>
      <PanelHeader title="Connections" description="Sign-in accounts from other providers linked to your Rightful ID." />
      <ConnectionsSection />
    </>
  );
}