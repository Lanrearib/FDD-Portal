import type { Metadata } from "next";
import { PageHeader, PortalFrame } from "@/components/portal/portal-frame";
import { getPersona } from "@/lib/portal";
import { RegistrationForm } from "./registration-form";

export const metadata: Metadata = { title: "Registration form" };

export default async function FormPage() {
  const persona = await getPersona();
  return (
    <PortalFrame persona={persona}>
      <PageHeader
        title="Full registration form"
        description="Your remaining details and a photo ID. The form opens once the Marriage Counsellor approves you to proceed."
      />
      <RegistrationForm persona={persona} />
    </PortalFrame>
  );
}
