import type { StageState } from "@/components/journey-path";
import type { Tone } from "@/components/ui";

/* Mock data for design review: Ikeja Zone, seen by its local counsellor. */

export type WaitingOn = "You" | "Candidate" | "Pastor" | "Sister";

export interface CandidateRow {
  id: string;
  name: string;
  ref: string;
  journey: "Brother" | "Sister";
  stages: StageState[];
  stageIndex: number;
  stageName: string;
  status: string;
  statusTone: Tone;
  waitingOn: WaitingOn;
  pastor: string;
  lastActivity: string;
  overdue?: string;
  tags: ("needs_you" | "overdue" | "pastor" | "counselling" | "screening" | "documents")[];
}

const B = (s: string): StageState[] =>
  [...s].map((c) => ({ d: "done", a: "action", r: "returned", w: "waiting", l: "locked" })[c] as StageState);

/* Stage strings follow the Update v2 journey (src/lib/journey.ts):
   brother (14): pastor meeting decision form consent intention response couple nuclear date counselling formC attire announcements
   sister  (13): pastor meeting decision form consent response couple nuclear date counselling formC attire announcements */
const row = (
  id: string,
  name: string,
  ref: string,
  journey: CandidateRow["journey"],
  stages: string,
  stageName: string,
  status: string,
  statusTone: Tone,
  waitingOn: WaitingOn,
  pastor: string,
  lastActivity: string,
  tags: CandidateRow["tags"] = [],
  overdue?: string,
): CandidateRow => {
  const states = B(stages.padEnd(journey === "Brother" ? 14 : 13, "l"));
  const firstOpen = states.findIndex((x) => x !== "done");
  return { id, name, ref, journey, stages: states, stageIndex: firstOpen < 0 ? states.length - 1 : firstOpen, stageName, status, statusTone, waitingOn, pastor, lastActivity, tags, overdue };
};

export const candidates: CandidateRow[] = [
  row("c1", "Chiamaka Eze", "FD-3M8T2W", "Sister", "dda", "Counsellor’s decision", "Awaiting Counsellor Decision", "action", "You", "Pastor Grace Bello", "Yesterday", ["needs_you", "screening"]),
  row("c2", "Daniel Okoro", "FD-9Q4H7L", "Brother", "dddda", "Parental consent letter", "Consent Under Review", "action", "You", "Pastor Samuel Adeyemi", "5 hours ago", ["needs_you", "documents"]),
  row("c3", "Funke Adebayo", "FD-2X6N8R", "Sister", "da", "Initial counsellor meeting", "Appointment Requested", "action", "You", "Pastor Grace Bello", "Yesterday", ["needs_you", "screening"]),
  row("c13", "Sade Lawal", "FD-6K1M9B", "Sister", "ddda", "Full registration form", "Photo ID to verify", "action", "You", "Pastor Michael Ade", "2 hours ago", ["needs_you", "documents"]),
  row("c14", "Seyi Ogunleye", "FD-2R5V8C", "Brother", "dddddddda", "Nuclear introduction and letter", "Letter Under Review", "action", "You", "Pastor John Ojo", "Today", ["needs_you", "documents"]),
  row("c15", "Wale Adisa", "FD-9B3N4P", "Brother", "ddddddddddwdaw", "Attire approval", "Due Sat 17 Oct", "action", "You", "Pastor Samuel Adeyemi", "Today", ["needs_you", "counselling"]),
  row("c16", "Ronke Bello", "FD-4T7H2L", "Sister", "dddddddddwdaw", "Attire approval", "Due Sat 17 Oct", "action", "You", "Pastor Grace Bello", "Today", ["needs_you", "counselling"]),
  row("c4", "Emeka Nwosu", "FD-5T1K9P", "Brother", "w", "Pastor referral", "Awaiting Pastor", "wait", "Pastor", "Pastor John Ojo", "9 days ago", ["overdue", "pastor"], "9 days"),
  row("c11", "Olumide Bankole", "FD-7P8M1N", "Brother", "w", "Pastor referral", "Awaiting Pastor", "wait", "Pastor", "Pastor Grace Bello", "8 days ago", ["overdue", "pastor"], "8 days"),
  row("c6", "Ifeoma Chukwu", "FD-8W3D5M", "Sister", "r", "Pastor referral", "Further Information Required", "bad", "You", "Pastor Michael Ade (Zonal)", "3 days ago", ["needs_you", "pastor"]),
  row("c5", "Tunde Bakare", "FD-7K3P9Q", "Brother", "ddddr", "Parental consent letter", "Returned for Correction", "bad", "Candidate", "Pastor Samuel Adeyemi", "Yesterday"),
  row("c10", "Zainab Yusuf", "FD-3H2G6S", "Sister", "ddddda", "Response to the proposal", "Awaiting Candidate", "wait", "Candidate", "Pastor Michael Ade", "2 days ago"),
  row("c17", "Tobi Ogundipe", "FD-7C4J1Q", "Brother", "dddddddddaw", "Wedding date", "Pending Confirmation", "action", "You", "Pastor Samuel Adeyemi", "Today", ["needs_you"]),
  row("c7", "Kunle Ajayi", "FD-4R7B2Y", "Brother", "ddddddddddww", "Marriage counselling, session 2 of 5", "In Progress", "info", "You", "Pastor Samuel Adeyemi", "4 days ago", ["counselling"]),
  row("c8", "Bisi Martins", "FD-6J9C4V", "Sister", "dddddddddww", "Marriage counselling, session 2 of 5", "In Progress", "info", "You", "Pastor Grace Bello", "4 days ago", ["counselling"]),
  row("c12", "Femi Adeola", "FD-8N2K4R", "Brother", "w", "Pastor referral", "Awaiting Pastor", "wait", "Pastor", "Pastor Grace Bello", "Today"),
  row("c9", "Segun Afolabi", "FD-1L5F8Z", "Brother", "", "Sign-up: email not verified", "OTP Pending", "wait", "Candidate", "Pastor John Ojo", "6 days ago", ["overdue"], "6 days"),
];

export const metrics: {
  label: string;
  value: number;
  note?: string;
  tone?: Tone;
  href: string;
}[] = [
  { label: "Awaiting Pastor referral", value: 4, note: "2 overdue", tone: "bad", href: "/staff/candidates?filter=pastor" },
  { label: "Initial meetings to arrange", value: 1, href: "/staff/appointments" },
  { label: "Screening decisions", value: 1, note: "Oldest 1 day", href: "/staff/candidates?filter=screening" },
  { label: "Documents to review", value: 4, note: "Oldest yesterday", href: "/staff/documents" },
  { label: "Overdue actions", value: 3, note: "Oldest 9 days", tone: "bad", href: "/staff/candidates?filter=overdue" },
  { label: "Milestones in the next 2 weeks", value: 4, note: "Form C, attire, announcements", href: "/staff#milestones" },
  { label: "Couples in counselling", value: 2, note: "4 candidates", href: "/staff/cases?status=active" },
  { label: "Completed", value: 12, note: "This year", href: "/staff/cases?status=completed" },
];
