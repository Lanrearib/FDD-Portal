"use client";

import clsx from "clsx";
import { Check, Clock, IdCard, Lock } from "lucide-react";
import { useRef, useState } from "react";
import { FileDrop } from "@/components/file-drop";
import { Checkbox, ChoiceCards, Field, Input, Textarea } from "@/components/form";
import { useStageUpdate } from "@/components/portal/stage-context";
import { Button, ButtonLink, Card, StatusPill } from "@/components/ui";
import type { Persona } from "@/lib/portal-data";

type DocType = "passport" | "national_id" | "drivers_licence" | "voters_card";

const docTypes: { value: DocType; title: string; description: string; twoSided: boolean }[] = [
  { value: "passport", title: "International passport", description: "The photo page", twoSided: false },
  { value: "national_id", title: "National ID card", description: "Front and back", twoSided: true },
  { value: "drivers_licence", title: "Driver’s licence", description: "Front and back", twoSided: true },
  { value: "voters_card", title: "Voter’s card", description: "Front and back", twoSided: true },
];

function age(dob: string) {
  const d = new Date(dob);
  if (Number.isNaN(d.getTime())) return -1;
  const now = new Date();
  let a = now.getFullYear() - d.getFullYear();
  const m = now.getMonth() - d.getMonth();
  if (m < 0 || (m === 0 && now.getDate() < d.getDate())) a--;
  return a;
}

/** Locked: shows what must happen first (Update v2 §3 “Full registration form”). */
function Locked({ persona }: { persona: Persona }) {
  return (
    <Card className="mt-7 p-6">
      <div className="flex gap-4">
        <span className="flex size-11 shrink-0 items-center justify-center rounded-full border border-dashed border-line-strong text-faint">
          <Lock className="size-5" aria-hidden />
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="t-h2">This form opens after your counsellor approves you</h2>
          <p className="mt-2 max-w-[58ch] text-[14.5px] leading-relaxed text-ink-2">
            The church asks you to see your Pastor and meet the Marriage Counsellor first. Once {persona.counsellor.name} records
            that you can proceed, this form opens and we’ll let you know.
          </p>
          <ul className="mt-5 space-y-2.5">
            {persona.checks.map((c) => (
              <li key={c.label} className="flex items-center gap-3 text-[14px]">
                <span
                  className={clsx(
                    "flex size-6 shrink-0 items-center justify-center rounded-full",
                    c.state === "done" ? "bg-ok-soft text-ok" : c.state === "action" ? "bg-peach-soft text-primary-strong" : "bg-sunken text-muted",
                  )}
                >
                  {c.state === "done" ? <Check className="size-3.5" strokeWidth={2.75} aria-hidden /> : <Clock className="size-3.5" aria-hidden />}
                </span>
                <span className="flex-1">{c.label}</span>
                <span className="text-[13px] text-muted">{c.meta}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Card>
  );
}

function Submitted({ persona, justNow }: { persona: Persona; justNow?: boolean }) {
  return (
    <Card className="animate-rise mt-7 p-6">
      <div className="flex gap-4">
        <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-ok-soft text-ok">
          <Check className="size-5" strokeWidth={2.5} aria-hidden />
        </span>
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="t-h2">{justNow ? "Thank you, your form is submitted" : "Your registration form is complete"}</h2>
            <StatusPill tone="ok">Completed</StatusPill>
          </div>
          <p className="mt-2 max-w-[58ch] text-[14.5px] leading-relaxed text-ink-2">
            {justNow
              ? `${persona.counsellor.name} will check your photo ID. Your next step is open: upload your parents’ consent letter.`
              : `Submitted ${persona.form.submittedOn}. If your details change, update them on your profile.`}
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            {justNow ? (
              <ButtonLink href="/portal/documents">Upload your consent letter</ButtonLink>
            ) : (
              <ButtonLink href="/portal/profile" variant="secondary">
                View your profile
              </ButtonLink>
            )}
          </div>
        </div>
      </div>
    </Card>
  );
}

export function RegistrationForm({ persona }: { persona: Persona }) {
  const [status, setStatus] = useState(persona.form.status);
  const [f, setF] = useState({ dob: "", address: "", occupation: "" });
  const [type, setType] = useState<DocType | null>(null);
  const [front, setFront] = useState<File | null>(null);
  const [back, setBack] = useState<File | null>(null);
  const [declared, setDeclared] = useState(false);
  const [errors, setErrors] = useState<Record<string, string | undefined>>({});
  const [sending, setSending] = useState(false);
  const top = useRef<HTMLDivElement>(null);
  const updateStage = useStageUpdate();
  const twoSided = docTypes.find((d) => d.value === type)?.twoSided ?? false;

  if (status === "locked") return <Locked persona={persona} />;
  if (status === "submitted") return <Submitted persona={persona} justNow={sending} />;

  const set = (k: keyof typeof f, v: string) => {
    setF((x) => ({ ...x, [k]: v }));
    setErrors((e) => ({ ...e, [k]: undefined }));
  };

  const submit = () => {
    const e: Record<string, string> = {};
    if (!f.dob) e.dob = "Enter your date of birth.";
    else if (age(f.dob) < 18) e.dob = "You must be 18 or older.";
    if (f.address.trim().length < 8) e.address = "Enter your home address.";
    if (!f.occupation.trim()) e.occupation = "Enter your occupation.";
    if (!type) e.type = "Choose the kind of photo ID you’re uploading.";
    if (!front) e.front = twoSided ? "Upload a photo of the front." : "Upload a photo of the photo page.";
    if (twoSided && !back) e.back = "Upload a photo of the back.";
    if (!declared) e.declared = "Please confirm the declaration.";
    setErrors(e);
    if (Object.keys(e).length) {
      requestAnimationFrame(() => document.querySelector<HTMLElement>("[aria-invalid='true']")?.focus());
      return;
    }
    setSending(true);
    setTimeout(() => {
      setStatus("submitted");
      updateStage("form", { state: "done", status: "Completed", detail: "Submitted just now; photo ID with your counsellor" });
      updateStage("consent", { state: "action", status: "Awaiting Candidate", detail: "Upload your parents’ consent letter" });
      top.current?.scrollIntoView({ block: "start" });
    }, 600);
  };

  return (
    <div ref={top} className="scroll-mt-6">
      <form
        noValidate
        className="mt-7 space-y-6"
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
      >
        <Card className="space-y-5 p-5 sm:p-7">
          <h2 className="t-h2">About you</h2>
          <dl className="grid gap-3 rounded-[14px] bg-sunken/70 p-4 text-[14px] sm:grid-cols-2">
            <div>
              <dt className="text-[12.5px] text-muted">Name</dt>
              <dd>{persona.name}</dd>
            </div>
            <div>
              <dt className="text-[12.5px] text-muted">Church</dt>
              <dd>
                {persona.church}, {persona.zone}
              </dd>
            </div>
          </dl>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Date of birth" hint="You must be 18 or older." error={errors.dob}>
              <Input type="date" autoComplete="bday" value={f.dob} max="2008-10-15" onChange={(e) => set("dob", e.target.value)} />
            </Field>
            <Field label="Occupation" hint="For example, teacher or engineer." error={errors.occupation}>
              <Input autoComplete="organization-title" value={f.occupation} onChange={(e) => set("occupation", e.target.value)} />
            </Field>
          </div>
          <Field label="Home address" error={errors.address}>
            <Textarea rows={3} autoComplete="street-address" value={f.address} onChange={(e) => set("address", e.target.value)} />
          </Field>
        </Card>

        <Card className="space-y-5 p-5 sm:p-7">
          <div>
            <h2 className="t-h2">Photo ID</h2>
            <p className="mt-1 text-[14px] text-muted">Checked once by your counsellor and kept with your profile. Never shown to your Pastor or anyone in a proposal.</p>
          </div>
          <ChoiceCards<DocType>
            label="Which ID are you using?"
            value={type}
            onChange={(v) => {
              setType(v);
              setErrors((x) => ({ ...x, type: undefined }));
            }}
            error={errors.type}
            options={docTypes.map((d) => ({ value: d.value, title: d.title, description: d.description, icon: <IdCard className="size-5" aria-hidden /> }))}
          />
          {type && (
            <div className="animate-rise grid gap-5 sm:grid-cols-2">
              <FileDrop label={twoSided ? "Front" : "Photo page"} hint="JPG, PNG or PDF, up to 5 MB" file={front} onChange={(x) => { setFront(x); setErrors((e) => ({ ...e, front: undefined })); }} error={errors.front} />
              {twoSided && (
                <FileDrop label="Back" hint="JPG, PNG or PDF, up to 5 MB" file={back} onChange={(x) => { setBack(x); setErrors((e) => ({ ...e, back: undefined })); }} error={errors.back} />
              )}
            </div>
          )}
        </Card>

        <div className="space-y-6">
          <Checkbox
            checked={declared}
            onChange={(v) => {
              setDeclared(v);
              setErrors((x) => ({ ...x, declared: undefined }));
            }}
            error={errors.declared}
            label="The information I’ve given is true, and the photo ID is my own."
          />
          <Button type="submit" size="lg" disabled={sending}>
            {sending ? "Submitting…" : "Submit registration form"}
          </Button>
        </div>
      </form>
    </div>
  );
}
