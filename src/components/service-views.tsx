import { CircleHelp, Eye, Flower2, MapPinned, ShoppingBasket, User, Users } from "lucide-react";
import Link from "next/link";
import { ButtonLink, Card, StatusPill } from "@/components/ui";
import type { Service } from "@/lib/services";

const icons = { flower: Flower2, users: Users, user: User, eye: Eye, basket: ShoppingBasket, map: MapPinned };

export function ServiceGrid({ items, base }: { items: Service[]; base: string }) {
  return (
    <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((s) => {
        const Icon = icons[s.icon];
        return (
          <li key={s.slug}>
            <Link href={`${base}/${s.slug}`} className="group block h-full rounded-card focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink">
              <Card className="flex h-full flex-col p-5 transition-shadow group-hover:ring-line-strong sm:p-6">
                <span className="flex size-10 items-center justify-center rounded-full bg-sunken text-ink-2">
                  <Icon className="size-5" aria-hidden />
                </span>
                <h2 className="t-h3 mt-4">{s.title}</h2>
                <p className="mt-1.5 text-[14px] leading-relaxed text-ink-2">{s.summary}</p>
                <span className="mt-auto pt-4">
                  <StatusPill tone={s.action ? "info" : "neutral"}>{s.action ? "Request open" : "Details being confirmed"}</StatusPill>
                </span>
              </Card>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

export function ServiceDetail({ s, staff = false }: { s: Service; staff?: boolean }) {
  const Icon = icons[s.icon];
  return (
    <div className="max-w-[720px]">
      <span className="flex size-12 items-center justify-center rounded-full bg-sunken text-ink-2">
        <Icon className="size-6" aria-hidden />
      </span>
      <h1 className="t-h1 mt-5">{s.title}</h1>
      <p className="mt-3 text-[16px] leading-relaxed text-ink-2">{s.summary}</p>

      <Card className="mt-8 p-5 sm:p-6">
        <h2 className="t-h3">What we know so far</h2>
        <ul className="mt-3 space-y-2 text-[14.5px] leading-relaxed">
          {s.known.map((k) => (
            <li key={k} className="flex gap-3">
              <span className="mt-2.5 size-1.5 shrink-0 rounded-full bg-primary" aria-hidden />
              {k}
            </li>
          ))}
        </ul>
      </Card>

      <Card className="mt-4 bg-wait-soft/40 p-5 shadow-none sm:p-6">
        <div className="flex items-center gap-2">
          <CircleHelp className="size-4.5 text-wait" aria-hidden />
          <h2 className="t-h3">Being confirmed with the department</h2>
        </div>
        <ul className="mt-3 space-y-2 text-[14.5px] leading-relaxed text-ink-2">
          {s.toConfirm.map((k) => (
            <li key={k} className="flex gap-3">
              <span className="mt-2.5 size-1.5 shrink-0 rounded-full bg-wait" aria-hidden />
              {k}
            </li>
          ))}
        </ul>
        <p className="mt-4 text-[13px] text-muted">
          {staff
            ? "Nothing here is built yet. Please don’t collect records for this service in the portal until the steps are agreed."
            : "Until then, please contact the department office for anything about this service."}
        </p>
      </Card>

      {s.action && !staff && (
        <div className="mt-6">
          <ButtonLink href={s.action.href} size="lg">
            {s.action.label}
          </ButtonLink>
          <p className="mt-2 text-[13px] text-muted">The current request form asks how to reach you; someone will be in touch.</p>
        </div>
      )}
    </div>
  );
}
