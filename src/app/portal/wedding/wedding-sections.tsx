"use client";

import clsx from "clsx";
import { AlertTriangle, CalendarHeart, Check, ChevronLeft, ChevronRight, Clock, FileText, Lock, Megaphone, RotateCcw, Send, Video } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { FileDrop } from "@/components/file-drop";
import { Field, Textarea } from "@/components/form";
import { useStageUpdate } from "@/components/portal/stage-context";
import { Button, Card, StatusPill, type Tone } from "@/components/ui";
import { blackoutDates, bookedDates, calendarDay, monthGrid, type DayStatus } from "@/lib/church-calendar";
import { announcementPlan, attireOverdue, daysBetween, formatDay, MOCK_TODAY, weddingMilestones, type AttireStatus } from "@/lib/milestones";
import type { AttireItem, DateStatus, LetterStatus, Persona } from "@/lib/portal-data";

function Section({ id, title, status, tone, children }: { id?: string; title: string; status?: string; tone?: Tone; children: React.ReactNode }) {
  return (
    <section id={id} className="mt-7 scroll-mt-6" aria-label={title}>
      <Card className="p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="t-h2">{title}</h2>
          {status && <StatusPill tone={tone ?? "neutral"}>{status}</StatusPill>}
        </div>
        {children}
      </Card>
    </section>
  );
}

function Locked({ children }: { children: React.ReactNode }) {
  return (
    <p className="mt-3 flex items-start gap-3 text-[14.5px] leading-relaxed text-ink-2">
      <Lock className="mt-1 size-4 shrink-0 text-faint" aria-hidden />
      <span>{children}</span>
    </p>
  );
}

/** Shows where a status sits in its sequence (Update v2 §3 status lists). */
function Ladder({ steps, current }: { steps: string[]; current: string }) {
  const at = steps.indexOf(current);
  return (
    <ol className="mt-5 flex flex-wrap items-center gap-x-2 gap-y-2 text-[13px]" aria-label="Progress">
      {steps.map((s, i) => (
        <li key={s} className="flex items-center gap-2">
          <span
            aria-current={i === at ? "step" : undefined}
            className={clsx(
              "inline-flex h-7 items-center gap-1.5 rounded-full px-3",
              i < at ? "bg-ok-soft text-ok" : i === at ? "bg-primary font-medium text-white" : "bg-sunken text-muted",
            )}
          >
            {i < at && <Check className="size-3.5" strokeWidth={2.75} aria-hidden />}
            {s}
          </span>
          {i < steps.length - 1 && <span className="h-px w-3 bg-line-strong" aria-hidden />}
        </li>
      ))}
    </ol>
  );
}

/* ---------------- Nuclear introduction and the brother’s letter ---------------- */

const letterTone: Record<LetterStatus, Tone> = {
  "Not Submitted": "action",
  Submitted: "wait",
  "Under Review": "wait",
  Approved: "ok",
  "Returned for Correction": "bad",
};

export function NuclearSection({ persona }: { persona: Persona }) {
  const updateStage = useStageUpdate();
  const n = persona.nuclear;
  const [letter, setLetter] = useState<LetterStatus>(n?.letter ?? "Not Submitted");
  const [file, setFile] = useState<File | null>(null);
  const [note, setNote] = useState("");
  const [error, setError] = useState<string | null>(null);
  const partner = persona.partner?.firstName ?? "your partner";
  const brother = persona.gender === "brother";

  if (!n)
    return (
      <Section title="Nuclear introduction">
        <Locked>
          Follows your couple appointment. {brother ? "After it, you send a short letter to your counsellor." : "After it, the brother sends a short letter to your counsellor."}
        </Locked>
      </Section>
    );

  const label = letter === "Not Submitted" ? (brother ? "Letter to send" : "Awaiting the brother’s letter") : letter;
  return (
    <Section title="Nuclear introduction" status={label} tone={letterTone[letter]}>
      <p className="mt-2 max-w-[60ch] text-[14.5px] leading-relaxed text-ink-2">
        Held on {n.heldOn} with {brother ? `${partner}’s` : "your"} family.{" "}
        {brother
          ? `Your letter to ${persona.counsellor.name} confirms it took place.${letter === "Approved" ? "" : ` Once approved, you and ${partner} choose your wedding date.`}`
          : `${partner} sends a short letter to ${persona.counsellor.name}. Once approved, you choose your wedding date together.`}
      </p>
      {letter !== "Not Submitted" && <Ladder steps={["Submitted", "Under Review", "Approved"]} current={letter === "Returned for Correction" ? "Under Review" : letter} />}

      {letter === "Returned for Correction" && n.returnNote && (
        <p className="mt-4 rounded-[14px] bg-bad-soft/60 p-3.5 text-[14px] leading-relaxed">{n.returnNote}</p>
      )}

      {brother && (letter === "Not Submitted" || letter === "Returned for Correction") && (
        <form
          noValidate
          className="mt-6 space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            if (!file) return setError("Choose your letter to upload.");
            setLetter("Submitted");
            updateStage("nuclear", { state: "waiting", status: "Letter Submitted", detail: "Sent just now", waitingOn: persona.counsellor.name });
          }}
        >
          <FileDrop label="Your letter" file={file} onChange={(f) => { setFile(f); setError(null); }} error={error} />
          <Field label="A note for your counsellor" optional>
            <Textarea rows={2} value={note} onChange={(e) => setNote(e.target.value)} />
          </Field>
          <Button type="submit" size="lg">
            <Send className="size-4" aria-hidden />
            Send letter
          </Button>
        </form>
      )}

      {(letter === "Submitted" || letter === "Under Review") && (
        <p className="mt-5 flex items-center gap-3 rounded-[14px] bg-sunken/70 p-3.5 text-[13.5px] text-ink-2">
          <Clock className="size-4 shrink-0 text-muted" aria-hidden />
          {persona.counsellor.name} reviews it, usually within two working days. You’ll be emailed either way.
        </p>
      )}
      {letter === "Approved" && (
        <p className="mt-5 flex items-center gap-3 text-[14px] text-ink-2">
          <FileText className="size-4 shrink-0 text-muted" aria-hidden />
          Letter approved by {persona.counsellor.name}.
        </p>
      )}
    </Section>
  );
}

/* ---------------- Wedding date from the church calendar ---------------- */

const dayStyle: Record<DayStatus, string> = {
  available: "bg-surface font-semibold ring-1 ring-line-strong hover:ring-primary",
  booked: "bg-bad-soft/50 text-bad/70 line-through",
  blackout: "bg-sunken text-faint line-through",
  sunday: "text-faint",
  not_offered: "text-faint",
  too_soon: "text-faint",
};

const MONTHS: [number, number][] = [
  [2026, 12],
  [2027, 1],
  [2027, 2],
  [2027, 3],
];

function Calendar({ selected, onSelect }: { selected: string | null; onSelect: (d: string) => void }) {
  const [m, setM] = useState(1);
  const [y, mo] = MONTHS[m];
  const title = formatDay(`${y}-${String(mo).padStart(2, "0")}-01`, { month: "long", year: "numeric" });
  const cells = monthGrid(y, mo);
  return (
    <div className="mt-5 max-w-[480px] rounded-[16px] p-4 ring-1 ring-line sm:p-5">
      <div className="flex items-center justify-between">
        <Button variant="ghost" size="icon" aria-label="Previous month" disabled={m === 0} onClick={() => setM((x) => x - 1)}>
          <ChevronLeft className="size-4" aria-hidden />
        </Button>
        <p className="text-[15px] font-semibold" aria-live="polite">
          {title}
        </p>
        <Button variant="ghost" size="icon" aria-label="Next month" disabled={m === MONTHS.length - 1} onClick={() => setM((x) => x + 1)}>
          <ChevronRight className="size-4" aria-hidden />
        </Button>
      </div>
      <div className="mt-3 grid grid-cols-7 gap-1 text-center text-[12px] text-muted" aria-hidden>
        {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => (
          <span key={d}>{d}</span>
        ))}
      </div>
      <div className="mt-1 grid grid-cols-7 gap-1" role="grid" aria-label={title}>
        {cells.map((c, i) =>
          !c ? (
            <span key={`b${i}`} />
          ) : (
            <button
              key={c.date}
              type="button"
              disabled={c.status !== "available"}
              aria-pressed={selected === c.date}
              aria-label={`${formatDay(c.date, { weekday: "long", day: "numeric", month: "long" })}${c.status === "available" ? ", available" : c.reason ? `, ${c.reason.toLowerCase()}` : ", not offered"}`}
              title={c.reason}
              onClick={() => onSelect(c.date)}
              className={clsx(
                "flex h-11 items-center justify-center rounded-[10px] text-[14px] tabular-nums transition-colors disabled:cursor-not-allowed",
                selected === c.date ? "bg-primary font-semibold text-white ring-primary" : dayStyle[c.status],
              )}
            >
              {Number(c.date.slice(8))}
            </button>
          ),
        )}
      </div>
      <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-[12.5px] text-ink-2">
        <li className="flex items-center gap-2">
          <span className="size-3.5 rounded-[4px] bg-surface ring-1 ring-line-strong" aria-hidden /> Available
        </li>
        <li className="flex items-center gap-2">
          <span className="size-3.5 rounded-[4px] bg-bad-soft" aria-hidden /> Another wedding
        </li>
        <li className="flex items-center gap-2">
          <span className="size-3.5 rounded-[4px] bg-sunken" aria-hidden /> Church event
        </li>
        <li className="text-muted">Weddings aren’t held on Sundays.</li>
      </ul>
    </div>
  );
}

const dateTone: Record<DateStatus, Tone> = { Choose: "action", Proposed: "wait", "Pending Confirmation": "wait", Confirmed: "ok" };

export function DateSection({ persona, forced }: { persona: Persona; forced?: DateStatus }) {
  const updateStage = useStageUpdate();
  const c = persona.dateChoice;
  const [status, setStatus] = useState<DateStatus>(forced ?? c?.status ?? "Choose");
  const [date, setDate] = useState<string | null>(c?.date ?? (forced ? "2027-01-23" : null));
  const [selected, setSelected] = useState<string | null>(null);
  const partner = persona.partner?.firstName ?? "your partner";
  const long = (d: string) => formatDay(d, { weekday: "long", day: "numeric", month: "long", year: "numeric" });

  if (!c)
    return (
      <Section title="Wedding date">
        <Locked>Chosen from the church calendar once your nuclear-introduction letter is approved, as marriage counselling begins.</Locked>
      </Section>
    );

  if (status === "Choose") {
    const m = selected ? weddingMilestones(selected) : null;
    const info = selected ? calendarDay(selected) : null;
    return (
      <Section title="Choose your wedding date" status="Choose a Date" tone="action">
        <p className="mt-2 max-w-[60ch] text-[14.5px] leading-relaxed text-ink-2">
          Only dates the church has approved can be chosen. Dates already taken by another wedding, or kept for church
          events, are crossed out. {partner} agrees the date with you before your counsellor confirms it with the church.
        </p>
        <Calendar selected={selected} onSelect={setSelected} />
        {selected && m && (
          <div className="animate-rise mt-5 rounded-[16px] bg-sunken/60 p-4 sm:p-5">
            <p className="text-[13px] text-muted">You’ve chosen</p>
            <p className="text-[18px] font-semibold">{long(selected)}</p>
            {info?.reason && <p className="text-[13px] text-muted">{info.reason}</p>}
            <dl className="mt-4 grid gap-x-6 gap-y-2 text-[13.5px] sm:grid-cols-2">
              <div className="flex justify-between gap-3">
                <dt className="text-ink-2">Form C sent by</dt>
                <dd className="font-medium">{formatDay(m.formC)}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-ink-2">Attire videos due</dt>
                <dd className="font-medium">{formatDay(m.attire)}</dd>
              </div>
              <div className="flex justify-between gap-3 sm:col-span-2">
                <dt className="text-ink-2">Announcement Sundays</dt>
                <dd className="font-medium">{m.announcementSundays.map((d) => formatDay(d, { day: "numeric", month: "short" })).join(", ")}</dd>
              </div>
            </dl>
            <Button
              size="lg"
              className="mt-5"
              onClick={() => {
                setDate(selected);
                setStatus("Proposed");
                updateStage("date", { state: "waiting", status: "Proposed", detail: `${formatDay(selected)}, waiting for ${partner} to agree`, waitingOn: partner });
              }}
            >
              <CalendarHeart className="size-4" aria-hidden />
              Propose this date to {partner}
            </Button>
          </div>
        )}
      </Section>
    );
  }

  const conflict = date && (bookedDates[date] || blackoutDates[date]);
  return (
    <Section title="Wedding date" status={status} tone={dateTone[status]}>
      <p className="mt-3 text-[22px] font-semibold tracking-[-0.01em]">{date && long(date)}</p>
      <Ladder steps={["Proposed", "Pending Confirmation", "Confirmed"]} current={status} />
      <p className="mt-4 max-w-[60ch] text-[14.5px] leading-relaxed text-ink-2">
        {status === "Proposed" && `${partner} has been asked to agree this date. Once they do, ${persona.counsellor.name} confirms it against the church calendar.`}
        {status === "Pending Confirmation" && `You and ${partner} have both agreed. ${persona.counsellor.name} is confirming it with the church office, usually within two working days.`}
        {status === "Confirmed" && "Confirmed on the church calendar. Every other wedding milestone is now worked out from this date."}
      </p>
      {conflict && (
        <p role="alert" className="mt-4 rounded-[14px] bg-bad-soft/60 p-3.5 text-[14px]">
          This date can’t be confirmed: {conflict.toLowerCase()}. Please choose another.
        </p>
      )}
      {status !== "Confirmed" && (
        <Button
          variant="ghost"
          className="mt-4"
          onClick={() => {
            setStatus("Choose");
            setSelected(null);
            updateStage("date", { state: "action", status: "Choose a Date", detail: "From the church calendar", waitingOn: undefined });
          }}
        >
          <RotateCcw className="size-4" aria-hidden />
          Choose a different date
        </Button>
      )}
      {status === "Confirmed" && date && (
        <ol className="mt-5 space-y-2 text-[13.5px]">
          {(() => {
            const m = weddingMilestones(date);
            return [
              ["Form C (Marriage Registry)", formatDay(m.formC)],
              ["Attire videos due", formatDay(m.attire)],
              ["Announcement Sundays", m.announcementSundays.map((d) => formatDay(d, { day: "numeric", month: "short" })).join(", ")],
            ].map(([k, v]) => (
              <li key={k} className="flex justify-between gap-3 border-b border-line/70 pb-2">
                <span className="text-ink-2">{k}</span>
                <span className="font-medium">{v}</span>
              </li>
            ));
          })()}
        </ol>
      )}
      {status !== "Confirmed" && (
        <p className="mt-5 text-[12.5px] text-muted">
          Prototype views:{" "}
          {(["proposed", "pending", "confirmed"] as const).map((k, i) => (
            <span key={k}>
              {i > 0 && " · "}
              <Link href={`/portal/wedding?preview=${k}`} className="underline underline-offset-2">
                {k}
              </Link>
            </span>
          ))}
        </p>
      )}
    </Section>
  );
}

/* ---------------- Form C (Marriage Registry) ---------------- */

export function FormCSection({ persona }: { persona: Persona }) {
  if (!persona.weddingDate || !persona.formC) return null;
  const due = weddingMilestones(persona.weddingDate).formC;
  const sent = persona.formC.sentOn;
  const days = daysBetween(MOCK_TODAY, due);
  return (
    <Section id="form-c" title="Form C (Marriage Registry)" status={sent ? "Sent" : "Upcoming"} tone={sent ? "ok" : "info"}>
      <p className="mt-2 max-w-[60ch] text-[14.5px] leading-relaxed text-ink-2">
        {sent
          ? `${persona.counsellor.name} sent Form C to you both on ${sent}. Take it to the Marriage Registry, and ask your counsellor if anything is unclear.`
          : `${persona.counsellor.name} sends Form C to you both six weeks before your wedding, by ${formatDay(due, { weekday: "long", day: "numeric", month: "long" })}${days > 0 ? `, in ${days} days` : ""}. You don’t need to do anything until then.`}
      </p>
    </Section>
  );
}

/* ---------------- Attire videos ---------------- */

const attireTone: Record<AttireStatus, Tone> = {
  "Pending Submission": "action",
  Submitted: "wait",
  "Under Review": "wait",
  Approved: "ok",
  "Correction Required": "bad",
};

export function AttireSection({ persona }: { persona: Persona }) {
  const updateStage = useStageUpdate();
  const [items, setItems] = useState<AttireItem[]>(persona.attire ?? []);
  const [open, setOpen] = useState<number | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);
  if (!persona.weddingDate || !persona.attire) return null;
  const due = weddingMilestones(persona.weddingDate).attire;
  const days = daysBetween(MOCK_TODAY, due);
  const overdue = attireOverdue(persona.weddingDate, items.map((x) => x.status));
  const approved = items.filter((x) => x.status === "Approved").length;
  const partner = persona.partner?.firstName ?? "your partner";

  return (
    <Section id="attire" title="Attire videos" status={overdue ? "Overdue" : `${approved} of 3 approved`} tone={overdue ? "bad" : approved === 3 ? "ok" : "info"}>
      <p className="mt-2 max-w-[60ch] text-[14.5px] leading-relaxed text-ink-2">
        A short video of each outfit, front and back, due {formatDay(due, { weekday: "long", day: "numeric", month: "long" })}
        {days > 0 ? `, in ${days} days` : days === 0 ? ", today" : ""}. Your counsellor approves each one or asks for a change.
      </p>
      {overdue && (
        <p role="alert" className="mt-4 flex gap-3 rounded-[14px] bg-bad-soft/60 p-3.5 text-[14px]">
          <AlertTriangle className="mt-0.5 size-4 shrink-0 text-bad" aria-hidden />
          The deadline has passed. Please upload what’s left as soon as you can. Your announcement dates stay the same.
        </p>
      )}
      <ul className="mt-5 divide-y divide-line/80 rounded-[14px] ring-1 ring-line">
        {items.map((a, i) => {
          const mine = a.by === persona.gender;
          const canUpload = mine && (a.status === "Pending Submission" || a.status === "Correction Required");
          return (
            <li key={a.item} className="p-4">
              <div className="flex flex-wrap items-center gap-3">
                <Video className="size-4 shrink-0 text-muted" aria-hidden />
                <div className="min-w-0 flex-1">
                  <p className="text-[14.5px] font-medium">{a.item}</p>
                  <p className="text-[12.5px] text-muted">
                    {a.when
                      ? `${mine ? "You" : partner} uploaded it ${a.when.replace(/^Yesterday/, "yesterday").replace(/^\d/, "on $&")}`
                      : mine
                        ? "You upload this"
                        : `${partner} uploads this`}
                  </p>
                </div>
                <StatusPill tone={attireTone[a.status]}>{a.status}</StatusPill>
                {canUpload && open !== i && (
                  <Button size="sm" onClick={() => { setOpen(i); setFile(null); setError(null); }}>
                    Upload video
                  </Button>
                )}
              </div>
              {a.note && <p className="mt-3 rounded-[12px] bg-bad-soft/50 p-3 text-[13.5px]">{a.note}</p>}
              {open === i && (
                <form
                  noValidate
                  className="animate-rise mt-4 space-y-3"
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!file) return setError("Choose a video to upload.");
                    const next = items.map((x, j) => (j === i ? { ...x, status: "Submitted" as const, when: "just now", note: undefined } : x));
                    setItems(next);
                    setOpen(null);
                    const left = next.filter((x) => x.status === "Pending Submission" || x.status === "Correction Required").length;
                    updateStage("attire", {
                      state: left ? "action" : "waiting",
                      status: left ? "Awaiting Candidate" : "Under Review",
                      detail: `${next.filter((x) => x.status === "Approved").length} of 3 approved, ${left} still to upload`,
                      waitingOn: left ? undefined : persona.counsellor.name,
                    });
                  }}
                >
                  <FileDrop kind="video" label={`${a.item} video`} hint="MP4 or MOV, up to 100 MB" maxMb={100} file={file} onChange={(f) => { setFile(f); setError(null); }} error={error} />
                  <div className="flex gap-2">
                    <Button type="submit">Send video</Button>
                    <Button variant="ghost" onClick={() => setOpen(null)}>
                      Cancel
                    </Button>
                  </div>
                </form>
              )}
            </li>
          );
        })}
      </ul>
    </Section>
  );
}

/* ---------------- Announcements ---------------- */

export function AnnouncementsSection({ persona }: { persona: Persona }) {
  if (!persona.weddingDate) return null;
  const plan = announcementPlan(persona.weddingDate);
  const day = (d: string) => formatDay(d, { weekday: "short", day: "numeric", month: "short" });
  return (
    <Section id="announcements" title="Announcements" status={plan.status} tone={plan.status === "Completed" ? "ok" : plan.status === "In Progress" ? "info" : "neutral"}>
      <p className="mt-2 max-w-[60ch] text-[14.5px] leading-relaxed text-ink-2">
        Your wedding is announced in church on the three Sundays before it, set by your confirmed wedding date.
      </p>
      <dl className="mt-5 grid gap-3 text-[13.5px] sm:grid-cols-4">
        {[
          ["Starts", day(plan.start)],
          ["Ends", day(plan.end)],
          ["Runs for", `${plan.weeks} weeks`],
          ["Wedding", day(persona.weddingDate)],
        ].map(([k, v]) => (
          <div key={k} className="rounded-[14px] bg-sunken/70 p-3">
            <dt className="text-muted">{k}</dt>
            <dd className="mt-0.5 font-semibold">{v}</dd>
          </div>
        ))}
      </dl>
      <ol className="mt-5 space-y-2.5">
        {plan.items.map((x) => (
          <li key={x.key} className="flex items-center gap-3 text-[14px]">
            <span className={clsx("flex size-7 shrink-0 items-center justify-center rounded-full", x.status === "Done" ? "bg-ok-soft text-ok" : x.status === "Today" ? "bg-primary text-white" : "bg-sunken text-muted")}>
              {x.status === "Done" ? <Check className="size-3.5" strokeWidth={3} aria-hidden /> : x.key.startsWith("sunday") ? <Megaphone className="size-3.5" aria-hidden /> : <Clock className="size-3.5" aria-hidden />}
            </span>
            <div className="min-w-0 flex-1">
              <p className="font-medium">{x.label}</p>
              {x.notify && <p className="text-[12.5px] text-muted">{x.notify}</p>}
            </div>
            <span className="text-ink-2 tabular-nums">{day(x.date)}</span>
            <span className="sr-only">{x.status}</span>
          </li>
        ))}
      </ol>
      <p className="mt-5 text-[12.5px] text-muted">These dates come from the calendar only. Late attire is followed up separately and never moves them.</p>
    </Section>
  );
}
