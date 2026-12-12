import type { Metadata } from "next";
import { PageHeader, PortalFrame } from "@/components/portal/portal-frame";
import { getPersona } from "@/lib/portal";
import { AppointmentFlow } from "./appointment-flow";

export const metadata: Metadata = { title: "Appointments" };

export default async function AppointmentPage() {
  const persona = await getPersona();
  return (
    <PortalFrame persona={persona}>
      <PageHeader
        title="Appointments"
        description={
          persona.appointment?.couple
            ? `Your couple appointment with ${persona.counsellor.name}. It’s one meeting for you and ${persona.appointment.couple.partner}, and each of you books your own place.`
            : `Meet ${persona.counsellor.name}, the marriage counsellor for ${persona.zone}. Your initial meeting comes after your Pastor refers you, and before the full registration form.`
        }
      />
      <AppointmentFlow persona={persona} />
    </PortalFrame>
  );
}
