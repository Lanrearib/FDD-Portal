import type { Metadata } from "next";
import { AppShell } from "@/components/app-shell";
import { ServiceGrid } from "@/components/service-views";
import { services } from "@/lib/services";

export const metadata: Metadata = { title: "Department services" };

const user = { name: "Sis. Ngozi Okafor", firstName: "Ngozi", subtitle: "Counsellor, Ikeja Zone" };

export default function StaffServices() {
  return (
    <AppShell user={user} variant="staff">
      <div className="mx-auto max-w-[1000px]">
        <h1 className="t-h1">Department services</h1>
        <p className="mt-2 max-w-[62ch] text-[15.5px] leading-relaxed text-ink-2">
          Other services the department runs. These are placeholders: each page lists what was agreed in the review
          and what still needs confirming before any workflow is built.
        </p>
        <ServiceGrid items={services} base="/staff/services" />
      </div>
    </AppShell>
  );
}
