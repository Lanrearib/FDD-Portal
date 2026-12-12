import clsx from "clsx";
import { Check, ChevronRight, Lock } from "lucide-react";
import Link from "next/link";
import { StatusPill, type Tone } from "./ui";

export type StageState = "done" | "action" | "returned" | "waiting" | "locked";

export interface StageView {
  key: string;
  title: string;
  state: StageState;
  /** PRD §6.4 status vocabulary, e.g. "Pending Pastor". */
  status: string;
  /** One line of context: a date, a name, what happened. */
  detail?: string;
  /** For locked stages: what must happen first. */
  lockReason?: string;
  /** Overrides the status colour, e.g. neutral for a closed proposal. */
  tone?: Tone;
  /** Who the stage is waiting on, when it isn't the candidate. */
  waitingOn?: string;
  href?: string;
  /** Group heading, e.g. "Getting approved". Stages with phases render grouped. */
  phase?: string;
}

const stateTone: Record<StageState, Tone> = {
  done: "ok",
  action: "action",
  returned: "bad",
  waiting: "wait",
  locked: "neutral",
};

type Item = { stage: StageView; index: number };

function phasesOf(stages: StageView[]) {
  const groups: { phase: string; items: Item[] }[] = [];
  stages.forEach((stage, index) => {
    const phase = stage.phase ?? "";
    const last = groups[groups.length - 1];
    if (last && last.phase === phase) last.items.push({ stage, index });
    else groups.push({ phase, items: [{ stage, index }] });
  });
  return groups;
}

function StageList({ stages, items, focusIndex }: { stages: StageView[]; items: Item[]; focusIndex: number }) {
  return (
    <ol className="relative pt-1">
      {items.map(({ stage, index: i }, n) => {
        const isFocus = i === focusIndex;
        const isLast = n === items.length - 1;
        const nextDone = stages[i + 1]?.state === "done";
        return (
          <li key={stage.key} className="relative flex gap-3.5 pb-1">
            {!isLast && (
              <span
                aria-hidden
                className={clsx(
                  "absolute top-8 bottom-0 left-[13.5px] w-px",
                  stage.state === "done" && nextDone
                    ? "bg-primary"
                    : stage.state === "done"
                      ? "bg-line-strong"
                      : "border-l border-dashed border-line-strong",
                )}
              />
            )}
            <div className="pt-0.5">
              <Node state={stage.state} index={i} />
            </div>
            <div className={clsx("-mt-1 mb-3 min-w-0 flex-1 rounded-[14px] px-3 py-2", isFocus && "bg-surface shadow-card ring-1 ring-line/70")}>
              <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
                <p className={clsx("text-[14px] leading-snug font-medium", stage.state === "locked" ? "text-muted" : "text-ink")}>
                  <span className="sr-only">Stage {i + 1}: </span>
                  {stage.title}
                </p>
                {stage.state !== "locked" && <StatusPill tone={stage.tone ?? stateTone[stage.state]}>{stage.status}</StatusPill>}
              </div>
              {stage.state === "locked" ? (
                <p className="mt-0.5 text-[12.5px] leading-snug text-faint">{stage.lockReason}</p>
              ) : (
                stage.detail && <p className="mt-0.5 text-[12.5px] leading-snug text-muted">{stage.detail}</p>
              )}
              {stage.waitingOn && stage.state !== "done" && stage.state !== "locked" && (
                <p className="mt-1 text-[12px] font-medium text-wait">Waiting on {stage.waitingOn}</p>
              )}
              {isFocus && stage.href && (
                <Link
                  href={stage.href}
                  className="mt-2 inline-flex text-[13px] font-medium text-ink underline decoration-line-strong underline-offset-4 hover:decoration-ink"
                >
                  {stage.state === "waiting" ? "See details" : "Go to this step"}
                </Link>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
}

function Node({ state, index }: { state: StageState; index: number }) {
  const base = "relative z-10 flex size-7 shrink-0 items-center justify-center rounded-full text-[12px] font-semibold";
  if (state === "done")
    return (
      <span className={clsx(base, "bg-primary text-white")}>
        <Check className="size-3.5" strokeWidth={3} aria-hidden />
      </span>
    );
  if (state === "action" || state === "returned")
    return (
      <span
        className={clsx(
          base,
          "pulse-ring text-white",
          state === "returned" ? "bg-bad" : "bg-peach",
        )}
      >
        {index + 1}
      </span>
    );
  if (state === "waiting")
    return <span className={clsx(base, "bg-wait-soft text-wait ring-2 ring-wait/40")}>{index + 1}</span>;
  return (
    <span className={clsx(base, "border border-dashed border-line-strong bg-frame text-faint")}>
      <Lock className="size-3" aria-hidden />
    </span>
  );
}

export function JourneyPath({
  stages,
  className,
  title = "Your journey",
}: {
  stages: StageView[];
  className?: string;
  title?: string;
}) {
  const doneCount = stages.filter((s) => s.state === "done").length;
  // Focus the stage that needs the candidate; otherwise the first incomplete one.
  const actionIndex = stages.findIndex((s) => s.state === "action" || s.state === "returned");
  const focusIndex = actionIndex >= 0 ? actionIndex : stages.findIndex((s) => s.state !== "done");

  return (
    <div className={className}>
      <div className="mb-5 flex items-end justify-between gap-3">
        <div>
          <h2 className="t-h2">{title}</h2>
          <p className="mt-1 text-[13px] text-muted">
            {doneCount} of {stages.length} stages complete
          </p>
        </div>
        <div
          className="relative size-11"
          role="img"
          aria-label={`${Math.round((doneCount / stages.length) * 100)}% complete`}
        >
          <svg viewBox="0 0 44 44" className="size-11 -rotate-90">
            <circle cx="22" cy="22" r="18" fill="none" stroke="var(--color-line)" strokeWidth="4" />
            {doneCount > 0 && <circle
              cx="22"
              cy="22"
              r="18"
              fill="none"
              stroke="var(--color-ink)"
              strokeWidth="4"
              strokeLinecap="round"
              strokeDasharray={`${(doneCount / stages.length) * 113.1} 113.1`}
            />}
          </svg>
          <span
            aria-hidden
            className="absolute inset-0 flex items-center justify-center text-[11px] font-semibold tabular-nums"
          >
            {doneCount}/{stages.length}
          </span>
        </div>
      </div>

      {stages.some((s) => s.phase) ? (
        <div className="space-y-2">
          {phasesOf(stages).map((group) => {
            const holdsFocus = group.items.some((x) => x.index === focusIndex);
            const allDone = group.items.every((x) => x.stage.state === "done");
            const summary = allDone
              ? `All ${group.items.length} steps complete`
              : holdsFocus
                ? `${group.items.filter((x) => x.stage.state === "done").length} of ${group.items.length} complete`
                : `${group.items.length} steps, opening later`;
            return (
              <details key={group.phase} open={holdsFocus} className="group/phase rounded-[14px]">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-3 rounded-[12px] px-1 py-2 [&::-webkit-details-marker]:hidden">
                  <span className="flex items-center gap-2">
                    <ChevronRight className="size-4 text-faint transition-transform group-open/phase:rotate-90" aria-hidden />
                    <span className={clsx("text-[13.5px] font-semibold", !holdsFocus && !allDone && "text-muted")}>{group.phase}</span>
                  </span>
                  <span className={clsx("text-[12px]", allDone ? "text-ok" : "text-muted")}>{summary}</span>
                </summary>
                <StageList stages={stages} items={group.items} focusIndex={focusIndex} />
              </details>
            );
          })}
        </div>
      ) : (
        <StageList stages={stages} items={stages.map((stage, index) => ({ stage, index }))} focusIndex={focusIndex} />
      )}
    </div>
  );
}
