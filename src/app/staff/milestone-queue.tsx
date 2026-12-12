"use client";

import clsx from "clsx";
import { BellRing, Check, FileOutput, Megaphone, Shirt } from "lucide-react";
import { useState } from "react";
import { useToast } from "@/components/toast";
import { Button, ButtonLink, StatusPill } from "@/components/ui";
import { daysBetween, formatDay, MOCK_TODAY, weddingMilestones } from "@/lib/milestones";

/* Update v2 §4.4 and §5: date-driven milestones for every couple with a confirmed wedding date. */
const TODAY = MOCK_TODAY;
const couples: { names: string; wedding: string; href: string; attire: string; attireDone?: boolean; caseRef?: string }[] = [
  { names: "Chidi Obi and Ada Nnaji", wedding: "2026-10-31", href: "/staff/candidates", attire: "2 of 3 approved; the chief bridesmaid’s outfit is missing" },
  { names: "Kunle Ajayi and Bisi Martins", wedding: "2026-12-05", href: "/staff/candidates/c7", attire: "0 of 3 videos in" },
  { names: "Wale Adisa and Ronke Bello", wedding: "2026-11-07", href: "/staff/candidates/c15", attire: "1 of 3 approved, 1 to review", caseRef: "PC-26-0064" },
];

type Item = { id: string; kind: "formC" | "attire" | "announcement" | "notice"; title: string; who: string; date: string; href: string; note?: string };

function items(changed: Record<string, string>): Item[] {
  const out: Item[] = [];
  for (const c of couples) {
    const m = weddingMilestones((c.caseRef && changed[c.caseRef]) || c.wedding);
    out.push({ id: `${c.names}-formC`, kind: "formC", title: "Send Form C (Marriage Registry)", who: c.names, date: m.formC, href: c.href });
    if (!c.attireDone) out.push({ id: `${c.names}-attire`, kind: "attire", title: "Attire videos due", who: c.names, date: m.attire, href: c.href, note: c.attire });
    out.push({ id: `${c.names}-formalities`, kind: "notice", title: "Wedding formalities notice", who: c.names, date: m.formalitiesNotice, href: c.href, note: "Sent to you, the Pastor and the couple" });
    m.worshipReminders.forEach((d, i) =>
      out.push({ id: `${c.names}-worship${i}`, kind: "notice", title: `Worship reminder (${i === 0 ? "Friday" : "Saturday"})`, who: c.names, date: d, href: c.href, note: "Tell Worship about Sunday’s first announcement" }),
    );
    m.announcementSundays.forEach((d, i) =>
      out.push({ id: `${c.names}-a${i}`, kind: "announcement", title: `Announcement ${i + 1} of 3`, who: c.names, date: d, href: c.href, note: "Added to the Sunday notices automatically" }),
    );
  }
  // Show the next two weeks, plus anything already overdue that isn't done.
  return out
    .filter((x) => daysBetween(TODAY, x.date) <= 14 && daysBetween(TODAY, x.date) >= (x.kind === "announcement" || x.kind === "notice" ? 0 : -60))
    .sort((a, b) => a.date.localeCompare(b.date));
}

const icons = { formC: FileOutput, attire: Shirt, announcement: Megaphone, notice: BellRing };

/** `changed`: new wedding dates by proposal case, when the counsellor has moved one. */
export function MilestoneQueue({ changed = {} }: { changed?: Record<string, string> }) {
  // Form C send dates (Update v2 §4: record send status and date).
  const [sent, setSent] = useState<Record<string, string>>({ "Wale Adisa and Ronke Bello-formC": "Sat 26 Sept", "Chidi Obi and Ada Nnaji-formC": "Sat 19 Sept" });
  const { toast, toastNode } = useToast();
  const list = items(changed).filter((x) => !(x.kind === "formC" && sent[x.id] && daysBetween(TODAY, x.date) < 0));

  return (
    <section id="milestones" aria-labelledby="milestones-heading" className="mt-6 scroll-mt-6 rounded-card bg-surface p-5 shadow-card ring-1 ring-line/70 sm:p-6">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 id="milestones-heading" className="t-h2">
          Wedding milestones, next two weeks
        </h2>
        <p className="text-[12.5px] text-muted">Dates come from each couple’s confirmed wedding date</p>
      </div>
      <ul className="mt-4 divide-y divide-line/80">
        {list.map((x) => {
          const Icon = icons[x.kind];
          const days = daysBetween(TODAY, x.date);
          const isSent = sent[x.id];
          return (
            <li key={x.id} className="flex flex-wrap items-center gap-3 py-3">
              <span className="w-[92px] shrink-0 tabular-nums">
                <span className="block text-[12.5px] text-muted">{formatDay(x.date, { weekday: "short" })}</span>
                <span className="block text-[14px] font-semibold">{formatDay(x.date, { day: "numeric", month: "short" })}</span>
              </span>
              <span className={clsx("flex size-8 shrink-0 items-center justify-center rounded-full", x.kind === "formC" && !isSent ? "bg-peach-soft text-ink" : "bg-sunken text-ink-2")}>
                <Icon className="size-4" aria-hidden />
              </span>
              <div className="min-w-[180px] flex-1">
                <p className="text-[14px] font-medium">{x.title}</p>
                <p className="text-[13px] text-ink-2">{x.who}</p>
                {x.note && <p className="text-[12.5px] text-muted">{x.note}</p>}
              </div>
              {x.kind === "formC" ? (
                isSent ? (
                  <StatusPill tone="ok">Sent {isSent}</StatusPill>
                ) : (
                  <>
                    {days < 0 && <StatusPill tone="bad">Overdue by {-days} day{days === -1 ? "" : "s"}</StatusPill>}
                    <Button
                      size="sm"
                      onClick={() => {
                        setSent((s) => ({ ...s, [x.id]: "today" }));
                        toast(`Form C sent to ${x.who}.`);
                      }}
                    >
                      <Check className="size-4" strokeWidth={2.5} aria-hidden />
                      Send Form C
                    </Button>
                  </>
                )
              ) : (
                <>
                  <StatusPill tone={days < 0 ? "bad" : x.kind === "attire" || x.kind === "notice" ? "action" : "info"}>
                    {days < 0 ? `Overdue by ${-days} day${days === -1 ? "" : "s"}` : days === 0 ? "Today" : `In ${days} day${days === 1 ? "" : "s"}`}
                  </StatusPill>
                  <ButtonLink href={x.href} size="sm" variant="secondary">
                    Open
                  </ButtonLink>
                </>
              )}
            </li>
          );
        })}
      </ul>
      {toastNode}
    </section>
  );
}
