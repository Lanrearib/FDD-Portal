import { CalendarDays, Check, CircleSlash, Clock, Lock, MessageCircle } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { PageHeader, PortalFrame } from "@/components/portal/portal-frame";
import { Avatar, ButtonLink, Card, StatusPill, type Tone } from "@/components/ui";
import { STATUS } from "@/lib/journey";
import { getPersona } from "@/lib/portal";
import type { DecisionOutcome } from "@/lib/portal-data";

export const metadata: Metadata = { title: "Counsellor’s decision" };

const PREVIEWS: DecisionOutcome[] = ["awaiting", "approved", "further", "not_approved"];

function Outcome({ icon, tone, status, title, children }: { icon: ReactNode; tone: Tone; status: string; title: string; children: ReactNode }) {
  const bg = { ok: "bg-ok-soft text-ok", wait: "bg-wait-soft text-wait", bad: "bg-bad-soft text-bad", neutral: "bg-sunken text-muted", info: "bg-info-soft text-info", action: "bg-peach-soft text-primary-strong" }[tone];
  return (
    <Card className="mt-7 p-6">
      <div className="flex gap-4">
        <span className={`flex size-11 shrink-0 items-center justify-center rounded-full ${bg}`}>{icon}</span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="t-h2">{title}</h2>
            <StatusPill tone={tone}>{status}</StatusPill>
          </div>
          <div className="mt-2 space-y-4 text-[14.5px] leading-relaxed text-ink-2">{children}</div>
        </div>
      </div>
    </Card>
  );
}

export default async function DecisionPage({ searchParams }: PageProps<"/portal/decision">) {
  const p = await getPersona();
  const { preview } = await searchParams;
  // Prototype: ?preview= shows each possible outcome. Labels and consequences are to be confirmed (Update v2 §3).
  const outcome = PREVIEWS.find((x) => x === preview) ?? p.decision.outcome;
  const quote = p.decision.note ? (
    <figure className="rounded-[14px] bg-sunken/70 p-4">
      <blockquote className="text-ink">“{p.decision.note}”</blockquote>
      <figcaption className="mt-2 flex items-center gap-2 text-[12.5px] text-muted">
        <Avatar name={p.counsellor.name} size={22} />
        {p.counsellor.name}
      </figcaption>
    </figure>
  ) : null;

  return (
    <PortalFrame persona={p}>
      <PageHeader
        title="Counsellor’s decision"
        description={`After your initial meeting, ${p.counsellor.name} records whether you can proceed. Your full registration form opens only once you’re approved.`}
      />

      {outcome === "not_yet" && (
        <Outcome icon={<Lock className="size-5" aria-hidden />} tone="neutral" status="Not Started" title="Not yet">
          <p>The decision follows your initial meeting with the Marriage Counsellor.</p>
          <ButtonLink href={p.pastor.referral.state === "referred" ? "/portal/appointment" : "/portal/pastor"} variant="secondary">
            {p.pastor.referral.state === "referred" ? "Book your initial meeting" : "See your Pastor referral"}
          </ButtonLink>
        </Outcome>
      )}

      {outcome === "awaiting" && (
        <Outcome icon={<Clock className="size-5" aria-hidden />} tone="wait" status={STATUS.awaitingDecision} title="Your counsellor is considering your meeting">
          <p>
            {p.counsellor.name} will record a decision, usually within two working days. We’ll email you, and this page and your
            journey will update.
          </p>
          <p className="text-[13.5px] text-muted">There’s nothing you need to do in the meantime.</p>
        </Outcome>
      )}

      {outcome === "approved" && (
        <Outcome icon={<Check className="size-5" strokeWidth={2.5} aria-hidden />} tone="ok" status="Approve to Proceed" title="You’re approved to proceed">
          <p>
            {p.counsellor.name} approved you{p.decision.when ? ` on ${p.decision.when}` : ""}. Your full registration form is now open.
          </p>
          {quote}
          <ButtonLink href="/portal/form">{p.form.status === "submitted" ? "View your registration form" : "Open the registration form"}</ButtonLink>
        </Outcome>
      )}

      {outcome === "further" && (
        <Outcome icon={<MessageCircle className="size-5" aria-hidden />} tone="action" status="Further Discussion Required" title="Your counsellor would like to talk further">
          <p>
            Before deciding, {p.counsellor.name} would like another conversation with you. Please book a further meeting. Your full
            registration form stays closed until a decision is made.
          </p>
          <div className="flex flex-wrap gap-2">
            <ButtonLink href="/portal/appointment">
              <CalendarDays className="size-4" aria-hidden />
              Book a further meeting
            </ButtonLink>
            <ButtonLink href="/portal/messages" variant="secondary">
              Message your counsellor
            </ButtonLink>
          </div>
        </Outcome>
      )}

      {outcome === "not_approved" && (
        <Outcome icon={<CircleSlash className="size-5" aria-hidden />} tone="bad" status="Not Approved to Proceed" title="You can’t proceed at this time">
          <p>
            After your initial meeting, {p.counsellor.name} hasn’t approved you to proceed with the marriage process for now. Your
            registration form stays closed and no further steps will open.
          </p>
          <p>If you’d like to understand the decision or talk about what comes next, please contact your counsellor or your Pastor.</p>
          <ButtonLink href="/portal/messages" variant="secondary">
            Message your counsellor
          </ButtonLink>
        </Outcome>
      )}

      <p className="mt-8 flex flex-wrap gap-x-3 gap-y-1 text-[13px] text-muted">
        Prototype: preview each outcome:
        {PREVIEWS.map((x) => (
          <Link key={x} href={`/portal/decision?preview=${x}`} className="underline underline-offset-4 hover:text-ink">
            {{ awaiting: "Awaiting", approved: "Approved", further: "Further discussion", not_approved: "Not approved" }[x as Exclude<DecisionOutcome, "not_yet">]}
          </Link>
        ))}
      </p>
    </PortalFrame>
  );
}
