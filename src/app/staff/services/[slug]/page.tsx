import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { ServiceDetail } from "@/components/service-views";
import { serviceBySlug, services } from "@/lib/services";

export const generateStaticParams = () => services.map((s) => ({ slug: s.slug }));

export async function generateMetadata({ params }: PageProps<"/staff/services/[slug]">): Promise<Metadata> {
  const s = serviceBySlug((await params).slug);
  return { title: s?.title ?? "Service" };
}

const user = { name: "Sis. Ngozi Okafor", firstName: "Ngozi", subtitle: "Counsellor, Ikeja Zone" };

export default async function StaffService({ params }: PageProps<"/staff/services/[slug]">) {
  const s = serviceBySlug((await params).slug);
  if (!s) notFound();
  return (
    <AppShell user={user} variant="staff">
      <div className="mx-auto max-w-[1000px]">
        <Link href="/staff/services" className="inline-flex items-center gap-1 text-[14px] text-ink-2 hover:text-ink">
          <ChevronLeft className="size-4" aria-hidden />
          All services
        </Link>
        <div className="mt-6">
          <ServiceDetail s={s} staff />
        </div>
      </div>
    </AppShell>
  );
}
