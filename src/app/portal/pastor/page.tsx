import type { Metadata } from "next";
import { PageHeader, PortalFrame } from "@/components/portal/portal-frame";
import { getPersona } from "@/lib/portal";
import { ReferralPanel } from "./referral-panel";

export const metadata: Metadata = { title: "Pastor referral" };

export default async function PastorPage() {
  const persona = await getPersona();
  return (
    <PortalFrame persona={persona}>
      <PageHeader
        title="Pastor referral"
        description="Your Pastor refers you to the Marriage Counsellor. It’s the first step, and nothing else needs filling in until the counsellor approves you to proceed."
      />
      <ReferralPanel persona={persona} />
    </PortalFrame>
  );
}
