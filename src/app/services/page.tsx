import type { Metadata } from "next";
import { PublicShell } from "@/components/public-shell";
import { ServiceGrid } from "@/components/service-views";
import { services } from "@/lib/services";

export const metadata: Metadata = { title: "Department services" };

export default function ServicesPage() {
  return (
    <PublicShell>
      <div className="mx-auto max-w-[1100px] px-4 pt-12 sm:px-6 lg:pt-16">
        <h1 className="t-h1">Department services</h1>
        <p className="mt-4 max-w-[60ch] text-[16px] leading-relaxed text-ink-2">
          Besides the marriage process and counselling, the Family Development Department runs these services. How
          each one will work in the portal is still being agreed, so most pages say only what we know so far.
        </p>
        <ServiceGrid items={services} base="/services" />
      </div>
    </PublicShell>
  );
}
