/*
  The marriage-process journey, in the order set by the Marriage Counsellor review
  (Product Design Update v2, §2.1). One definition drives the candidate tracker and the
  counsellor's views, so both always show the same steps in the same order.

  Pastor referral, the initial counsellor meeting and the counsellor's approval come
  first; the full registration form stays locked until approval.
*/

import type { StageState, StageView } from "@/components/journey-path";

export type Gender = "brother" | "sister";

export type StageKey =
  | "pastor"
  | "meeting"
  | "decision"
  | "form"
  | "consent"
  | "intention"
  | "response"
  | "couple"
  | "nuclear"
  | "date"
  | "counselling"
  | "formC"
  | "attire"
  | "announcements";

export const PHASES = {
  approval: "Getting approved",
  proposal: "Your proposal",
  wedding: "Preparing for the wedding",
} as const;

interface StageDef {
  key: StageKey;
  phase: keyof typeof PHASES;
  title: string | Record<Gender, string>;
  /** Wording for counsellors, where the candidate wording says “you”. */
  staffTitle?: string | Record<Gender, string>;
  href: string;
  /** What must happen first, shown while the step is locked. */
  lockReason: string | Record<Gender, string>;
  /** Counsellor wording for the lock reason, where the candidate wording says “you”. */
  staffLockReason?: string;
  only?: Gender;
}

const DEFS: StageDef[] = [
  { key: "pastor", phase: "approval", title: "Pastor referral", href: "/portal/pastor", lockReason: "Your first step.", staffLockReason: "The first step." },
  {
    key: "meeting",
    phase: "approval",
    title: "Initial counsellor meeting",
    href: "/portal/appointment",
    lockReason: "Opens when your Pastor has referred you to the Marriage Counsellor.",
    staffLockReason: "Opens when their Pastor has referred them.",
  },
  {
    key: "decision",
    phase: "approval",
    title: "Counsellor’s decision",
    href: "/portal/decision",
    lockReason: "The counsellor decides after your initial meeting.",
    staffLockReason: "Recorded after the initial meeting.",
  },
  {
    key: "form",
    phase: "proposal",
    title: "Full registration form",
    href: "/portal/form",
    lockReason: "Opens when the counsellor approves you to proceed.",
  },
  {
    key: "consent",
    phase: "proposal",
    title: "Parental consent letter",
    href: "/portal/documents",
    lockReason: "Opens when your registration form is complete.",
    staffLockReason: "Opens when their photo ID is verified.",
  },
  {
    key: "intention",
    phase: "proposal",
    title: "Share your intention with the sister",
    staffTitle: "Intention shared with the sister",
    href: "/portal/proposal",
    lockReason: "Opens when your consent letter is accepted.",
    staffLockReason: "Opens when his consent letter is accepted.",
    only: "brother",
  },
  {
    key: "response",
    phase: "proposal",
    title: { brother: "The sister’s response", sister: "Respond to the proposal" },
    staffTitle: { brother: "Sister’s response", sister: "Response to the proposal" },
    href: "/portal/proposal",
    lockReason: {
      brother: "Follows after you share your intention.",
      sister: "Opens when your consent letter is accepted and the brother has linked his proposal.",
    },
    staffLockReason: "Follows the brother’s intention.",
  },
  {
    key: "couple",
    phase: "proposal",
    title: "Couple appointment",
    href: "/portal/appointment",
    lockReason: "Opens after a positive response. You each book your place.",
    staffLockReason: "Opens after a positive response. Each of them books a place.",
  },
  {
    key: "nuclear",
    phase: "proposal",
    title: { brother: "Nuclear introduction and your letter", sister: "Nuclear introduction" },
    staffTitle: { brother: "Nuclear introduction and letter", sister: "Nuclear introduction" },
    href: "/portal/wedding",
    lockReason: "Follows your couple appointment.",
    staffLockReason: "Follows the couple appointment.",
  },
  {
    key: "date",
    phase: "wedding",
    title: "Wedding date",
    href: "/portal/wedding",
    lockReason: "Chosen from the church calendar as marriage counselling begins.",
  },
  {
    key: "counselling",
    phase: "wedding",
    title: "Marriage counselling",
    href: "/portal/counselling",
    lockReason: "Begins after the nuclear introduction.",
  },
  {
    key: "formC",
    phase: "wedding",
    title: "Form C (Marriage Registry)",
    href: "/portal/wedding",
    lockReason: "Sent to you six weeks before your wedding date.",
    staffLockReason: "Sent six weeks before the wedding date.",
  },
  {
    key: "attire",
    phase: "wedding",
    title: "Attire approval",
    href: "/portal/wedding",
    lockReason: "Videos due three weeks before your wedding date.",
    staffLockReason: "Videos due three weeks before the wedding date.",
  },
  {
    key: "announcements",
    phase: "wedding",
    title: "Announcements",
    href: "/portal/wedding",
    lockReason: "Made on the three Sundays before your wedding.",
    staffLockReason: "Made on the three Sundays before the wedding.",
  },
];

const pick = <T,>(v: T | Record<Gender, T>, g: Gender): T =>
  typeof v === "object" && v !== null && "brother" in (v as object) ? (v as Record<Gender, T>)[g] : (v as T);

const defaultStatus: Record<StageState, string> = {
  done: "Completed",
  action: "Awaiting Candidate",
  returned: "Returned for Correction",
  waiting: "In Progress",
  locked: "Not Started",
};

export type StagePatch = Partial<Pick<StageView, "state" | "status" | "detail" | "tone" | "waitingOn" | "lockReason">>;

/**
 * Build a candidate's full journey. Give only the steps that have started; every
 * other step is locked and says what unlocks it.
 */
export function buildJourney(
  gender: Gender,
  progress: Partial<Record<StageKey, StagePatch>>,
  audience: "candidate" | "staff" = "candidate",
): StageView[] {
  return DEFS.filter((d) => !d.only || d.only === gender).map((d) => {
    const p = progress[d.key] ?? {};
    const state = p.state ?? "locked";
    return {
      key: d.key,
      phase: PHASES[d.phase],
      title: pick(audience === "staff" && d.staffTitle ? d.staffTitle : d.title, gender),
      href: audience === "staff" ? undefined : d.href,
      state,
      status: p.status ?? defaultStatus[state],
      detail: p.detail,
      tone: p.tone,
      waitingOn: p.waitingOn,
      lockReason: state === "locked" ? (p.lockReason ?? (audience === "staff" && d.staffLockReason ? d.staffLockReason : pick(d.lockReason, gender))) : undefined,
    };
  });
}

/** Shorthand for a completed step. */
export const done = (detail?: string): StagePatch => ({ state: "done", status: "Completed", detail });

/** The statuses the counsellor review asked candidates to see (Update v2, §3). */
export const STATUS = {
  awaitingPastor: "Awaiting Pastor",
  appointmentRequiredCounsellor: "Counsellor Appointment Required",
  awaitingDecision: "Awaiting Counsellor Decision",
  formAvailable: "Form Available",
  consentUnderReview: "Consent Under Review",
  returned: "Returned for Correction",
  awaitingSister: "Awaiting Sister’s Response",
  appointmentRequired: "Appointment Required",
} as const;


/** Stage keys in journey order for a gender. */
export const stageKeys = (gender: Gender): StageKey[] => DEFS.filter((d) => !d.only || d.only === gender).map((d) => d.key);
