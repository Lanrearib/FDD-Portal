"use client";

import { Check, Eye, Mail, Send, UserRoundCog } from "lucide-react";
import { useState } from "react";
import { Field, Select, Textarea } from "@/components/form";
import { Modal } from "@/components/modal";
import { useStageUpdate } from "@/components/portal/stage-context";
import { useToast } from "@/components/toast";
import { Avatar, Button, ButtonLink, Card, StatusPill } from "@/components/ui";
import type { Persona } from "@/lib/portal-data";
import { zonalPastorFor, zones } from "@/lib/reference";

const reasons = ["Travelling or away for a long period", "On leave", "Recently transferred", "Can’t be reached", "Another reason"];

export function ReferralPanel({ persona }: { persona: Persona }) {
  const r = persona.pastor.referral;
  const zonal = zonalPastorFor(zones.find((z) => z.name === persona.zone)?.id ?? "");
  const [pastor, setPastor] = useState(persona.pastor.name);
  const [resent, setResent] = useState(false);
  const [modal, setModal] = useState(false);
  const [reason, setReason] = useState("");
  const [note, setNote] = useState("");
  const [error, setError] = useState<string | null>(null);
  const updateStage = useStageUpdate();
  const { toast, toastNode } = useToast();
  const referred = r.state === "referred";

  const timeline = [
    { icon: Mail, label: `Referral link sent to ${persona.pastor.name}`, when: r.linkSent },
    ...(r.opened ? [{ icon: Eye, label: "Your Pastor opened the link", when: r.opened }] : []),
    ...(r.referredOn ? [{ icon: Check, label: "Referred you to the Marriage Counsellor", when: r.referredOn }] : []),
  ];

  return (
    <div className="mt-7 space-y-5">
      <Card className="p-5 sm:p-6">
        <div className="flex flex-wrap items-center gap-4">
          <Avatar name={pastor} size={52} />
          <div className="min-w-[180px] flex-1">
            <p className="text-[12.5px] text-muted">{pastor === persona.pastor.name ? "Your Pastor" : `Standing in for ${persona.pastor.name}`}</p>
            <p className="text-[18px] font-semibold tracking-[-0.01em]">{pastor}</p>
            <p className="text-[13px] text-ink-2">
              {persona.church}, {persona.zone}
            </p>
          </div>
          <StatusPill tone={referred ? "ok" : "wait"}>{referred ? "Referred" : "Awaiting Pastor"}</StatusPill>
        </div>

        <ol className="mt-6 space-y-3 border-t border-line/80 pt-5">
          {timeline.map((t) => {
            const Icon = t.icon;
            return (
              <li key={t.label} className="flex items-center gap-3 text-[14px]">
                <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-sunken text-ink-2">
                  <Icon className="size-4" aria-hidden />
                </span>
                <span className="flex-1">{t.label}</span>
                <span className="text-[13px] text-muted tabular-nums">{t.when}</span>
              </li>
            );
          })}
          {resent && (
            <li className="flex items-center gap-3 text-[14px]">
              <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-sunken text-ink-2">
                <Send className="size-4" aria-hidden />
              </span>
              <span className="flex-1">Link sent again to {pastor}</span>
              <span className="text-[13px] text-muted">Just now</span>
            </li>
          )}
        </ol>

        {!referred && (
          <div className="mt-6 flex flex-wrap gap-2">
            <Button
              variant="secondary"
              disabled={resent}
              onClick={() => {
                setResent(true);
                toast(`Referral link sent again to ${pastor}.`);
              }}
            >
              <Send className="size-4" aria-hidden />
              {resent ? "Link sent again" : "Send the link again"}
            </Button>
            {zonal && pastor === persona.pastor.name && (
              <Button variant="ghost" onClick={() => { setReason(""); setNote(""); setError(null); setModal(true); }}>
                <UserRoundCog className="size-4" aria-hidden />
                My Pastor is unavailable
              </Button>
            )}
          </div>
        )}
      </Card>

      <Card className="p-5 sm:p-6">
        <h2 className="t-h2">{referred ? "Next: meet the Marriage Counsellor" : "What happens next"}</h2>
        <ol className="mt-4 space-y-3 text-[14.5px] leading-relaxed text-ink-2">
          <li className="flex gap-3">
            <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-sunken text-[12px] font-semibold text-ink">1</span>
            Speak to your Pastor about your intention. They refer you to the Marriage Counsellor using the private link we sent.
          </li>
          <li className="flex gap-3">
            <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-sunken text-[12px] font-semibold text-ink">2</span>
            Book an initial meeting with {persona.counsellor.name}, the Marriage Counsellor for {persona.zone}. The counsellor asks a few
            preliminary questions.
          </li>
          <li className="flex gap-3">
            <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-sunken text-[12px] font-semibold text-ink">3</span>
            When the counsellor approves you to proceed, your full registration form opens.
          </li>
        </ol>
        {referred && (
          <ButtonLink href="/portal/appointment" className="mt-6">
            Book your initial meeting
          </ButtonLink>
        )}
      </Card>

      <Modal
        open={modal}
        onClose={() => setModal(false)}
        title="Ask the Zonal Pastor instead?"
        description={`${zonal?.name}, the Zonal Pastor for ${persona.zone}, can refer you instead. ${persona.pastor.name} stays on your record, and the change is recorded.`}
        footer={
          <>
            <Button variant="ghost" onClick={() => setModal(false)}>
              Cancel
            </Button>
            <Button
              onClick={() => {
                if (!reason) return setError("Choose a reason.");
                setModal(false);
                setPastor(zonal!.name);
                setResent(false);
                updateStage("pastor", { detail: `Referral link sent to ${zonal!.name} (Zonal Pastor) just now`, waitingOn: zonal!.name });
                toast(`Referral link sent to ${zonal!.name}.`);
              }}
            >
              Send link to the Zonal Pastor
            </Button>
          </>
        }
      >
        <div className="space-y-5">
          <Field label="Why is your Pastor unavailable?" error={error}>
            <Select value={reason} onChange={(e) => { setReason(e.target.value); setError(null); }}>
              <option value="">Choose a reason</option>
              {reasons.map((x) => (
                <option key={x}>{x}</option>
              ))}
            </Select>
          </Field>
          <Field label="Anything the counsellor should know?" optional>
            <Textarea rows={3} value={note} onChange={(e) => setNote(e.target.value)} />
          </Field>
        </div>
      </Modal>
      {toastNode}
    </div>
  );
}
