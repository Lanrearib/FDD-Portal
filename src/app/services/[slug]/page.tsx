import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { PublicShell } from "@/components/public-shell";
import { ServiceDetail } from "@/components/service-views";
import { serviceBySlug, services } from "@/lib/services";

export const generateStaticParams = () => services.map((s) => ({ slug: s.slug }));

export async function generateMetadata({ params }: PageProps<"/services/[slug]">): Promise<Metadata> {
  const s = serviceBySlug((await params).slug);
  return { title: s?.title ?? "Service" };
}

export default async function ServicePage({ params }: PageProps<"/services/[slug]">) {
  const s = serviceBySlug((await params).slug);
  if (!s) notFound();
  return (
    <PublicShell>
      <div className="mx-auto max-w-[1100px] px-4 pt-10 sm:px-6 lg:pt-14">
        <Link href="/services" className="inline-flex items-center gap-1 text-[14px] text-ink-2 hover:text-ink">
          <ChevronLeft className="size-4" aria-hidden />
          All services
        </Link>
        <div className="mt-6">
          <ServiceDetail s={s} />
        </div>
      </div>
    </PublicShell>
  );
}
