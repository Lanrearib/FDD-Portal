import type { Metadata } from "next";
import { PageHeader, PortalFrame } from "@/components/portal/portal-frame";
import { getPersona } from "@/lib/portal";
import type { DateStatus } from "@/lib/portal-data";
import { AnnouncementsSection, AttireSection, DateSection, FormCSection, NuclearSection } from "./wedding-sections";

export const metadata: Metadata = { title: "Wedding" };

const previews: Record<string, DateStatus> = { proposed: "Proposed", pending: "Pending Confirmation", confirmed: "Confirmed" };

export default async function WeddingPage({ searchParams }: PageProps<"/portal/wedding">) {
  const persona = await getPersona();
  const preview = (await searchParams).preview;
  const forced = typeof preview === "string" ? previews[preview] : undefined;
  const partner = persona.partner?.firstName ?? "your partner";
  return (
    <PortalFrame persona={persona}>
      <PageHeader
        title="Wedding"
        description={`Your nuclear introduction, your wedding date from the church calendar, and the milestones worked out from it. You and ${partner} see the same dates.`}
      />
      {persona.weddingDate ? (
        <>
          <DateSection persona={persona} forced={forced} />
          <AttireSection persona={persona} />
          <FormCSection persona={persona} />
          <AnnouncementsSection persona={persona} />
          <NuclearSection persona={persona} />
        </>
      ) : (
        <>
          <NuclearSection persona={persona} />
          <DateSection persona={persona} forced={forced} />
        </>
      )}
    </PortalFrame>
  );
}
