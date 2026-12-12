/*
  Candidate portal mock data: personas covering the journey in the order set by the
  Marriage Counsellor review (Update v2): Pastor referral, initial counsellor meeting and
  approval come before the full form. In production these views are derived from
  workflow events (PRD §6.4), never from the candidate ticking boxes.
*/

import type { StageView } from "@/components/journey-path";
import type { Tone } from "@/components/ui";
import { buildJourney, done, STATUS } from "./journey";
import { formatDay, weddingMilestones, type AttireStatus } from "./milestones";

export type PersonaId = "new" | "funke" | "chiamaka" | "adaeze" | "tunde" | "daniel" | "zainab" | "yemi" | "seyi" | "tobi" | "kunle" | "ronke";

export interface NextAction {
  tone: Tone;
  status: string;
  due?: string;
  title: string;
  body: string;
  quote?: { text: string; author: string; when: string };
  primary: { label: string; href: string; icon: "upload" | "reply" | "calendar" | "heart" | "id" | "pastor" | "form" | "clock" };
  secondary?: { label: string; href: string };
  footnote?: string;
}

export interface Check {
  label: string;
  meta: string;
  tone: Tone;
  state: "done" | "pending" | "action";
}

export interface AppointmentView {
  status: "required" | "requested" | "scheduled" | "completed";
  kind: string;
  day?: string; // "23"
  month?: string; // "Oct"
  weekday?: string; // "Thu"
  dateLabel?: string; // "Thu 23 Oct"
  time?: string;
  mode?: string;
  location?: string;
  with: string;
  note?: string;
  /** Couple appointment: one shared appointment that each candidate books (Update v2 §2.1 step 9). */
  couple?: { partner: string; partnerBooked: boolean; partnerSlot?: string; youBooked: boolean };
}

/** The brother’s letter to the Marriage Counsellor after the nuclear introduction (Update v2 §3). */
export type LetterStatus = "Not Submitted" | "Submitted" | "Under Review" | "Approved" | "Returned for Correction";

/** One of the three attire videos (Update v2 §2.1 step 14). */
export interface AttireItem {
  item: "Bride’s gown" | "Groom’s suit" | "Chief bridesmaid’s outfit";
  /** Who uploads it. */
  by: "brother" | "sister";
  status: AttireStatus;
  when?: string;
  note?: string;
}

/** Wedding date chosen from the church calendar (Update v2 §3). */
export type DateStatus = "Choose" | "Proposed" | "Pending Confirmation" | "Confirmed";

export interface Update {
  icon: "alert" | "calendar" | "file" | "shield" | "mail" | "heart" | "check";
  tone: "bad" | "info" | "ok" | "neutral";
  title: string;
  body: string;
  when: string;
}

export interface Message {
  id: string;
  from: "counsellor" | "candidate" | "system";
  author: string;
  body: string;
  when: string;
}

export interface DocVersion {
  version: number;
  fileName: string;
  uploaded: string;
  status: "Submitted" | "Under Review" | "Accepted" | "Re-upload Required";
  note?: string;
}

export interface PastProposal {
  ref: string;
  started: string;
  closed: string;
  outcome: string;
  tone: Tone;
  summary: string;
}

export interface Session {
  title: string;
  description: string;
  status: "completed" | "scheduled" | "not_scheduled";
  when?: string;
  where?: string;
  note?: string;
}

/** The counsellor's decision after the initial meeting (Update v2 §3). */
export type DecisionOutcome = "not_yet" | "awaiting" | "approved" | "further" | "not_approved";

export interface Persona {
  id: PersonaId;
  name: string;
  firstName: string;
  gender: "brother" | "sister";
  profileRef: string;
  proposalRef: string;
  email: string;
  phone: string;
  dob: string;
  church: string;
  zone: string;
  area: string;
  registered: string;
  profileConfirmed: string;
  overallStatus: { label: string; tone: Tone };
  counsellor: { name: string; office: string; address: string };
  pastor: {
    name: string;
    church: string;
    status: string;
    tone: Tone;
    /** Referral to the Marriage Counsellor (Update v2 §2.1 step 2). */
    referral: { state: "awaiting" | "referred"; linkSent: string; opened?: string; referredOn?: string };
  };
  stages: StageView[];
  decision: { outcome: DecisionOutcome; when?: string; note?: string };
  /** The full registration form: locked until the counsellor approves (Update v2 §2.1 step 5). */
  form: { status: "locked" | "available" | "submitted"; submittedOn?: string };
  /** Shown at the top of Home when something has just opened up. */
  notice?: { title: string; body: string; href: string; cta: string };
  /** Confirmed wedding date, ISO day; the anchor for date-driven milestones. */
  weddingDate?: string;
  partner?: { name: string; firstName: string };
  nuclear?: { heldOn: string; letter: LetterStatus; returnNote?: string };
  dateChoice?: { status: DateStatus; date?: string; proposedBy?: string };
  /** Form C (Marriage Registry): the counsellor sends it six weeks before the wedding. */
  formC?: { sentOn?: string };
  attire?: AttireItem[];
  next: NextAction;
  checks: Check[];
  appointment: AppointmentView | null;
  identity: { status: "not_started" | "submitted" | "verified" | "rejected"; docType?: string; when?: string; note?: string };
  consent: {
    status: "locked" | "not_uploaded" | "submitted" | "under_review" | "accepted" | "reupload_required";
    lockReason?: string;
    due?: string;
    returnNote?: { text: string; author: string; when: string };
    versions: DocVersion[];
  };
  updates: Update[];
  messages: Message[];
  unread: number;
  proposal:
    | { kind: "locked"; reason: string }
    | { kind: "share_intention"; code: string }
    | { kind: "awaiting_sister"; code: string; sharedOn: string }
    | { kind: "respond"; partnerFirstName: string; code: string; sharedOn: string; caseRef: string }
    | { kind: "active"; partnerFirstName: string; caseRef: string; acceptedOn: string };
  history: PastProposal[];
  sessions?: Session[];
}

const counsellor = {
  name: "Sis. Ngozi Okafor",
  office: "Ikeja Zone Family Office",
  address: "14 Allen Avenue, Ikeja",
};

/* ---------------- Femi: waiting for his Pastor's referral ---------------- */

const femi: Persona = {
  id: "new",
  name: "Femi Adeola",
  firstName: "Femi",
  gender: "brother",
  profileRef: "FD-8N2K4R",
  proposalRef: "APP-26-0431",
  email: "femi.adeola@example.com",
  phone: "+234 803 555 0178",
  dob: "",
  church: "Ogba",
  zone: "Ikeja Zone",
  area: "Lagos Area",
  registered: "15 Oct 2026",
  profileConfirmed: "15 Oct 2026",
  overallStatus: { label: STATUS.awaitingPastor, tone: "wait" },
  counsellor,
  pastor: {
    name: "Pastor Grace Bello",
    church: "Ogba",
    status: "Link sent today",
    tone: "wait",
    referral: { state: "awaiting", linkSent: "Today, 10:16" },
  },
  stages: buildJourney("brother", {
    pastor: { state: "waiting", status: STATUS.awaitingPastor, detail: "Referral link sent to Pastor Grace Bello today", waitingOn: "Pastor Grace Bello" },
  }),
  decision: { outcome: "not_yet" },
  form: { status: "locked" },
  next: {
    tone: "wait",
    status: STATUS.awaitingPastor,
    title: "Speak to Pastor Grace Bello",
    body: "Your Pastor has a private link to refer you to the Marriage Counsellor. Once they have, you’ll book an initial meeting with Sis. Ngozi Okafor. There’s nothing else to fill in yet.",
    primary: { label: "See your referral", href: "/portal/pastor", icon: "pastor" },
    secondary: { label: "Ask a question", href: "/portal/messages" },
    footnote: "The full registration form opens after the counsellor approves you to proceed.",
  },
  checks: [
    { label: "Pastor Grace Bello", meta: "Referral link sent today", tone: "wait", state: "pending" },
    { label: "Initial counsellor meeting", meta: "Opens after your referral", tone: "neutral", state: "pending" },
    { label: "Approval to proceed", meta: "After your initial meeting", tone: "neutral", state: "pending" },
  ],
  appointment: null,
  identity: { status: "not_started" },
  consent: { status: "locked", lockReason: "Opens when your registration form is complete.", versions: [] },
  updates: [
    { icon: "mail", tone: "neutral", title: "Referral link sent to your Pastor", body: "Pastor Grace Bello has a private link to refer you to the Marriage Counsellor.", when: "Today, 10:16" },
    { icon: "check", tone: "ok", title: "Email verified", body: "femi.adeola@example.com", when: "Today, 10:15" },
    { icon: "shield", tone: "neutral", title: "Account created", body: "Your reference is FD-8N2K4R.", when: "Today, 10:12" },
  ],
  messages: [
    {
      id: "m1",
      from: "counsellor",
      author: "Sis. Ngozi Okafor",
      body: "Welcome, Femi. I’m the marriage counsellor for Ikeja Zone. Once Pastor Grace Bello refers you, we’ll meet for an initial conversation. Write to me here if anything is unclear.",
      when: "Today, 10:20",
    },
  ],
  unread: 1,
  proposal: { kind: "locked", reason: "You can share your intention once your consent letter is accepted." },
  history: [],
};

/* ---------------- Funke: referred, must book her initial meeting ---------------- */

const funke: Persona = {
  id: "funke",
  name: "Funke Adebayo",
  firstName: "Funke",
  gender: "sister",
  profileRef: "FD-2X6N8R",
  proposalRef: "APP-26-0409",
  email: "funke.adebayo@example.com",
  phone: "+234 807 555 0151",
  dob: "",
  church: "Ogba",
  zone: "Ikeja Zone",
  area: "Lagos Area",
  registered: "10 Oct 2026",
  profileConfirmed: "10 Oct 2026",
  overallStatus: { label: STATUS.appointmentRequiredCounsellor, tone: "action" },
  counsellor,
  pastor: {
    name: "Pastor Grace Bello",
    church: "Ogba",
    status: "Referred you on 13 Oct",
    tone: "ok",
    referral: { state: "referred", linkSent: "10 Oct, 18:02", opened: "12 Oct, 07:40", referredOn: "13 Oct, 08:15" },
  },
  stages: buildJourney("sister", {
    pastor: done("Pastor Grace Bello referred you on 13 Oct"),
    meeting: { state: "action", status: STATUS.appointmentRequiredCounsellor, detail: "Book a time with Sis. Ngozi Okafor" },
  }),
  decision: { outcome: "not_yet" },
  form: { status: "locked" },
  next: {
    tone: "action",
    status: STATUS.appointmentRequiredCounsellor,
    title: "Book your initial meeting with Sis. Ngozi Okafor",
    body: "Pastor Grace Bello has referred you to the Marriage Counsellor. Choose a time for a first conversation; the counsellor will ask a few preliminary questions.",
    primary: { label: "Book a meeting", href: "/portal/appointment", icon: "calendar" },
    secondary: { label: "Ask a question", href: "/portal/messages" },
    footnote: "If none of the open times suit you, you can send your preferred times instead.",
  },
  checks: [
    { label: "Pastor Grace Bello", meta: "Referred you on 13 Oct", tone: "ok", state: "done" },
    { label: "Initial counsellor meeting", meta: "Book a time", tone: "action", state: "action" },
    { label: "Approval to proceed", meta: "After your initial meeting", tone: "neutral", state: "pending" },
  ],
  appointment: { status: "required", kind: "Initial counsellor meeting", with: "Sis. Ngozi Okafor" },
  identity: { status: "not_started" },
  consent: { status: "locked", lockReason: "Opens when your registration form is complete.", versions: [] },
  updates: [
    { icon: "check", tone: "ok", title: "Your Pastor referred you", body: "Pastor Grace Bello referred you to Sis. Ngozi Okafor, the Marriage Counsellor.", when: "Mon 13 Oct, 08:15" },
    { icon: "mail", tone: "neutral", title: "Referral link sent to your Pastor", body: "Pastor Grace Bello", when: "Fri 10 Oct, 18:02" },
  ],
  messages: [
    { id: "m1", from: "counsellor", author: "Sis. Ngozi Okafor", body: "Hello Funke, Pastor Grace Bello has referred you to me. Please book a time for our first conversation.", when: "13 Oct, 09:00" },
  ],
  unread: 1,
  proposal: { kind: "locked", reason: "You can respond to a proposal once your consent letter is accepted." },
  history: [],
};

/* ---------------- Chiamaka: met the counsellor, waiting for the decision ---------------- */

const chiamaka: Persona = {
  id: "chiamaka",
  name: "Chiamaka Eze",
  firstName: "Chiamaka",
  gender: "sister",
  profileRef: "FD-3M8T2W",
  proposalRef: "APP-26-0428",
  email: "chiamaka.eze@example.com",
  phone: "+234 806 555 0190",
  dob: "",
  church: "Ogba",
  zone: "Ikeja Zone",
  area: "Lagos Area",
  registered: "6 Oct 2026",
  profileConfirmed: "6 Oct 2026",
  overallStatus: { label: STATUS.awaitingDecision, tone: "wait" },
  counsellor,
  pastor: {
    name: "Pastor Grace Bello",
    church: "Ogba",
    status: "Referred you on 8 Oct",
    tone: "ok",
    referral: { state: "referred", linkSent: "6 Oct, 20:11", opened: "7 Oct, 06:52", referredOn: "8 Oct, 07:30" },
  },
  stages: buildJourney("sister", {
    pastor: done("Pastor Grace Bello referred you on 8 Oct"),
    meeting: done("Held yesterday with Sis. Ngozi Okafor"),
    decision: { state: "waiting", status: STATUS.awaitingDecision, detail: "Usually within two working days", waitingOn: "Sis. Ngozi Okafor" },
  }),
  decision: { outcome: "awaiting" },
  form: { status: "locked" },
  next: {
    tone: "wait",
    status: STATUS.awaitingDecision,
    title: "Sis. Ngozi Okafor is considering your initial meeting",
    body: "Thank you for meeting yesterday. The counsellor will record whether you can proceed. You’ll hear by email and here; there’s nothing you need to do in the meantime.",
    primary: { label: "See the decision step", href: "/portal/decision", icon: "clock" },
    secondary: { label: "Message your counsellor", href: "/portal/messages" },
  },
  checks: [
    { label: "Pastor Grace Bello", meta: "Referred you on 8 Oct", tone: "ok", state: "done" },
    { label: "Initial counsellor meeting", meta: "Held yesterday", tone: "ok", state: "done" },
    { label: "Approval to proceed", meta: "Awaiting the counsellor", tone: "wait", state: "pending" },
  ],
  appointment: {
    status: "completed",
    kind: "Initial counsellor meeting",
    day: "14",
    month: "Oct",
    weekday: "Tue",
    dateLabel: "Tuesday 14 October",
    time: "10:00 to 10:45",
    mode: "In person",
    location: "Ikeja Zone Family Office",
    with: "Sis. Ngozi Okafor",
  },
  identity: { status: "not_started" },
  consent: { status: "locked", lockReason: "Opens when your registration form is complete.", versions: [] },
  updates: [
    { icon: "calendar", tone: "ok", title: "Initial meeting held", body: "With Sis. Ngozi Okafor.", when: "Tue 14 Oct, 10:50" },
    { icon: "check", tone: "ok", title: "Your Pastor referred you", body: "Pastor Grace Bello referred you to the Marriage Counsellor.", when: "Wed 8 Oct, 07:30" },
  ],
  messages: [
    { id: "m1", from: "counsellor", author: "Sis. Ngozi Okafor", body: "Thank you for coming in today, Chiamaka. I’ll be in touch shortly about next steps.", when: "14 Oct, 11:02" },
  ],
  unread: 0,
  proposal: { kind: "locked", reason: "You can respond to a proposal once your consent letter is accepted." },
  history: [],
};

/* ---------------- Adaeze: approved; the full form has just opened ---------------- */

const adaeze: Persona = {
  id: "adaeze",
  name: "Adaeze Obi",
  firstName: "Adaeze",
  gender: "sister",
  profileRef: "FD-5D7F3A",
  proposalRef: "APP-26-0421",
  email: "adaeze.obi@example.com",
  phone: "+234 803 555 0199",
  dob: "",
  church: "Ikeja Central",
  zone: "Ikeja Zone",
  area: "Lagos Area",
  registered: "1 Oct 2026",
  profileConfirmed: "1 Oct 2026",
  overallStatus: { label: STATUS.formAvailable, tone: "action" },
  counsellor,
  pastor: {
    name: "Pastor Samuel Adeyemi",
    church: "Ikeja Central",
    status: "Referred you on 3 Oct",
    tone: "ok",
    referral: { state: "referred", linkSent: "1 Oct, 19:40", opened: "2 Oct, 08:05", referredOn: "3 Oct, 09:10" },
  },
  stages: buildJourney("sister", {
    pastor: done("Pastor Samuel Adeyemi referred you on 3 Oct"),
    meeting: done("Held 9 Oct with Sis. Ngozi Okafor"),
    decision: done("Approved to proceed on 13 Oct"),
    form: { state: "action", status: STATUS.formAvailable, detail: "Your details and a photo ID" },
  }),
  decision: { outcome: "approved", when: "13 Oct", note: "Lovely to meet you, Adaeze. You’re approved to proceed; the full form is now open." },
  form: { status: "available" },
  notice: {
    title: "Your full registration form is now open",
    body: "Sis. Ngozi Okafor approved you to proceed on 13 October.",
    href: "/portal/form",
    cta: "Open the form",
  },
  next: {
    tone: "action",
    status: STATUS.formAvailable,
    title: "Complete your full registration form",
    body: "The counsellor approved you to proceed, so the full form is open. It asks for your remaining personal details and a photo ID, and takes about ten minutes.",
    primary: { label: "Open the form", href: "/portal/form", icon: "form" },
    secondary: { label: "Ask a question", href: "/portal/messages" },
    footnote: "Your answers are saved as you go.",
  },
  checks: [
    { label: "Pastor Samuel Adeyemi", meta: "Referred you on 3 Oct", tone: "ok", state: "done" },
    { label: "Initial counsellor meeting", meta: "Held 9 Oct", tone: "ok", state: "done" },
    { label: "Approval to proceed", meta: "Approved 13 Oct", tone: "ok", state: "done" },
  ],
  appointment: {
    status: "completed",
    kind: "Initial counsellor meeting",
    day: "9",
    month: "Oct",
    weekday: "Thu",
    dateLabel: "Thursday 9 October",
    time: "14:00 to 14:45",
    mode: "Video call",
    with: "Sis. Ngozi Okafor",
  },
  identity: { status: "not_started" },
  consent: { status: "locked", lockReason: "Opens when your registration form is complete.", versions: [] },
  updates: [
    { icon: "check", tone: "ok", title: "Approved to proceed", body: "Sis. Ngozi Okafor approved you after your initial meeting. The full form is open.", when: "Mon 13 Oct, 16:40" },
    { icon: "calendar", tone: "ok", title: "Initial meeting held", body: "Video call with Sis. Ngozi Okafor.", when: "Thu 9 Oct, 14:50" },
    { icon: "check", tone: "ok", title: "Your Pastor referred you", body: "Pastor Samuel Adeyemi referred you to the Marriage Counsellor.", when: "Fri 3 Oct, 09:10" },
  ],
  messages: [
    { id: "m1", from: "counsellor", author: "Sis. Ngozi Okafor", body: "Lovely to meet you, Adaeze. You’re approved to proceed; the full form is now open in your portal.", when: "13 Oct, 16:42" },
  ],
  unread: 1,
  proposal: { kind: "locked", reason: "You can respond to a proposal once your consent letter is accepted." },
  history: [],
};

/* ---------------- Tunde: consent letter returned ---------------- */

const tunde: Persona = {
  id: "tunde",
  name: "Tunde Bakare",
  firstName: "Tunde",
  gender: "brother",
  profileRef: "FD-7K3P9Q",
  proposalRef: "APP-26-0418",
  email: "tunde.bakare@example.com",
  phone: "+234 802 555 0133",
  dob: "18 January 1995",
  church: "Ikeja Central",
  zone: "Ikeja Zone",
  area: "Lagos Area",
  registered: "27 Sep 2026",
  profileConfirmed: "27 Sep 2026",
  overallStatus: { label: "Validated", tone: "ok" },
  counsellor,
  pastor: {
    name: "Pastor Samuel Adeyemi",
    church: "Ikeja Central",
    status: "Referred you on 29 Sep",
    tone: "ok",
    referral: { state: "referred", linkSent: "27 Sep, 18:36", opened: "28 Sep, 07:10", referredOn: "29 Sep, 08:15" },
  },
  stages: buildJourney("brother", {
    pastor: done("Pastor Samuel Adeyemi referred you on 29 Sep"),
    meeting: done("Held 2 Oct with Sis. Ngozi Okafor"),
    decision: done("Approved to proceed on 2 Oct"),
    form: done("Submitted 3 Oct, photo ID verified"),
    consent: { state: "returned", status: STATUS.returned, detail: "Signature missing. Upload a new letter by Tue 21 Oct." },
  }),
  decision: { outcome: "approved", when: "2 Oct" },
  form: { status: "submitted", submittedOn: "3 Oct" },
  next: {
    tone: "bad",
    status: "Returned for Correction",
    due: "Tue 21 Oct",
    title: "Upload a new parental consent letter",
    body: "Your counsellor reviewed the letter you uploaded on 6 Oct and needs a corrected copy before your intention can be shared.",
    quote: {
      text: "Thank you for sending this. The letter needs your parents’ signatures and the date it was written. A photo of the signed page is fine.",
      author: "Sis. Ngozi Okafor",
      when: "14 Oct",
    },
    primary: { label: "Upload new letter", href: "/portal/documents", icon: "upload" },
    secondary: { label: "Ask a question", href: "/portal/messages" },
    footnote: "PDF, JPG or PNG, up to 5 MB",
  },
  checks: [
    { label: "Pastor Samuel Adeyemi", meta: "Referred you on 29 Sep", tone: "ok", state: "done" },
    { label: "Initial counsellor meeting", meta: "Held 2 Oct", tone: "ok", state: "done" },
    { label: "Approval to proceed", meta: "Approved 2 Oct", tone: "ok", state: "done" },
  ],
  appointment: {
    status: "completed",
    kind: "Initial counsellor meeting",
    day: "2",
    month: "Oct",
    weekday: "Thu",
    dateLabel: "Thursday 2 October",
    time: "10:00 to 10:45",
    mode: "In person",
    location: "Ikeja Zone Family Office, 14 Allen Avenue",
    with: "Sis. Ngozi Okafor",
  },
  identity: { status: "verified", docType: "National ID card", when: "30 Sep" },
  consent: {
    status: "reupload_required",
    due: "Tue 21 Oct",
    returnNote: {
      text: "Thank you for sending this. The letter needs your parents’ signatures and the date it was written. A photo of the signed page is fine.",
      author: "Sis. Ngozi Okafor",
      when: "14 Oct",
    },
    versions: [
      { version: 1, fileName: "consent-letter-bakare.pdf", uploaded: "6 Oct, 19:42", status: "Re-upload Required", note: "Signature and date missing." },
    ],
  },
  updates: [
    { icon: "alert", tone: "bad", title: "Consent letter returned", body: "Sis. Ngozi Okafor asked for a signed and dated copy.", when: "Tue 14 Oct, 16:20" },
    { icon: "file", tone: "neutral", title: "You uploaded your consent letter", body: "consent-letter-bakare.pdf, version 1", when: "Mon 6 Oct, 19:42" },
    { icon: "check", tone: "ok", title: "Registration form submitted", body: "Your photo ID was verified.", when: "Fri 3 Oct, 20:10" },
    { icon: "check", tone: "ok", title: "Approved to proceed", body: "Sis. Ngozi Okafor approved you after your initial meeting.", when: "Thu 2 Oct, 11:05" },
  ],
  messages: [
    { id: "m1", from: "counsellor", author: "Sis. Ngozi Okafor", body: "Welcome, Tunde. I’m the marriage counsellor for Ikeja Zone. Write to me here whenever you have a question.", when: "27 Sep, 18:40" },
    { id: "m2", from: "system", author: "Portal", body: "You’re approved to proceed. Your full registration form is open.", when: "2 Oct, 11:05" },
    { id: "m3", from: "counsellor", author: "Sis. Ngozi Okafor", body: "Thank you for sending your consent letter. It needs your parents’ signatures and the date it was written. A photo of the signed page is fine.", when: "14 Oct, 16:20" },
    { id: "m4", from: "counsellor", author: "Sis. Ngozi Okafor", body: "Once it’s accepted, you’ll be able to share your intention with the sister.", when: "14 Oct, 16:22" },
  ],
  unread: 2,
  proposal: { kind: "locked", reason: "You can share your intention once your consent letter is accepted." },
  history: [],
};

/* ---------------- Daniel: ready to share his intention ---------------- */

const daniel: Persona = {
  id: "daniel",
  name: "Daniel Okoro",
  firstName: "Daniel",
  gender: "brother",
  profileRef: "FD-9Q4H7L",
  proposalRef: "APP-26-0402",
  email: "daniel.okoro@example.com",
  phone: "+234 803 555 0142",
  dob: "21 February 1997",
  church: "Ikeja Central",
  zone: "Ikeja Zone",
  area: "Lagos Area",
  registered: "22 Sep 2026",
  profileConfirmed: "22 Sep 2026",
  overallStatus: { label: "Validated", tone: "ok" },
  counsellor,
  pastor: {
    name: "Pastor Samuel Adeyemi",
    church: "Ikeja Central",
    status: "Referred you on 24 Sep",
    tone: "ok",
    referral: { state: "referred", linkSent: "22 Sep, 18:31", opened: "23 Sep, 06:58", referredOn: "24 Sep, 09:12" },
  },
  stages: buildJourney("brother", {
    pastor: done("Pastor Samuel Adeyemi referred you on 24 Sep"),
    meeting: done("Held 26 Sep"),
    decision: done("Approved to proceed on 26 Sep"),
    form: done("Submitted 27 Sep, passport verified"),
    consent: done("Version 2 accepted today"),
    intention: { state: "action", status: "Awaiting Candidate", detail: "Share your code and confirm" },
  }),
  decision: { outcome: "approved", when: "26 Sep" },
  form: { status: "submitted", submittedOn: "27 Sep" },
  next: {
    tone: "action",
    status: "Awaiting Candidate",
    title: "Formally share your intention with the sister",
    body: "Your checks and consent letter are complete. Speak with the sister as the church guides, give her your proposal code, then confirm here that you have done so.",
    primary: { label: "Get your proposal code", href: "/portal/proposal", icon: "heart" },
    secondary: { label: "Ask your counsellor first", href: "/portal/messages" },
  },
  checks: [
    { label: "Pastor Samuel Adeyemi", meta: "Referred you on 24 Sep", tone: "ok", state: "done" },
    { label: "Initial counsellor meeting", meta: "Held 26 Sep", tone: "ok", state: "done" },
    { label: "Approval to proceed", meta: "Approved 26 Sep", tone: "ok", state: "done" },
  ],
  appointment: {
    status: "completed",
    kind: "Initial counsellor meeting",
    day: "26",
    month: "Sep",
    weekday: "Fri",
    dateLabel: "Friday 26 September",
    time: "11:00 to 11:45",
    mode: "In person",
    location: "Ikeja Zone Family Office",
    with: "Sis. Ngozi Okafor",
  },
  identity: { status: "verified", docType: "International passport", when: "24 Sep" },
  consent: {
    status: "accepted",
    versions: [
      { version: 1, fileName: "consent-letter-okoro.jpg", uploaded: "4 Oct, 20:15", status: "Re-upload Required", note: "Not dated." },
      { version: 2, fileName: "consent-letter-okoro-v2.pdf", uploaded: "Today, 09:41", status: "Accepted" },
    ],
  },
  updates: [
    { icon: "check", tone: "ok", title: "Consent letter accepted", body: "Version 2, reviewed by Sis. Ngozi Okafor.", when: "Today, 14:05" },
    { icon: "file", tone: "neutral", title: "You uploaded your consent letter", body: "consent-letter-okoro-v2.pdf, version 2", when: "Today, 09:41" },
    { icon: "check", tone: "ok", title: "Approved to proceed", body: "After your initial meeting with Sis. Ngozi Okafor.", when: "Fri 26 Sep, 11:50" },
  ],
  messages: [
    { id: "m1", from: "counsellor", author: "Sis. Ngozi Okafor", body: "Hello Daniel, thank you for your consent letter. It needs to be dated before I can accept it. Please upload a dated copy when you can.", when: "8 Oct, 14:02" },
    { id: "m2", from: "candidate", author: "Daniel Okoro", body: "My parents have now signed and dated it. Thank you for your patience.", when: "Today, 09:43" },
    { id: "m3", from: "system", author: "Portal", body: "Your consent letter has been accepted.", when: "Today, 14:05" },
  ],
  unread: 1,
  proposal: { kind: "share_intention", code: "R4D-9TX" },
  history: [],
};

/* ---------------- Zainab: sister, ready to respond ---------------- */

const zainab: Persona = {
  id: "zainab",
  name: "Zainab Yusuf",
  firstName: "Zainab",
  gender: "sister",
  profileRef: "FD-3H2G6S",
  proposalRef: "APP-26-0397",
  email: "zainab.yusuf@example.com",
  phone: "+234 809 555 0116",
  dob: "9 November 1996",
  church: "Ikeja Central",
  zone: "Ikeja Zone",
  area: "Lagos Area",
  registered: "14 Mar 2025",
  profileConfirmed: "22 Sep 2026",
  overallStatus: { label: "Validated", tone: "ok" },
  counsellor,
  pastor: {
    name: "Pastor Michael Ade",
    church: "Ikeja Central",
    status: "Referred you on 24 Sep",
    tone: "ok",
    referral: { state: "referred", linkSent: "22 Sep, 12:01", opened: "23 Sep, 18:20", referredOn: "24 Sep, 09:30" },
  },
  stages: buildJourney("sister", {
    pastor: done("Pastor Michael Ade referred you on 24 Sep"),
    meeting: done("Held 29 Sep"),
    decision: done("Approved to proceed on 29 Sep"),
    form: done("Reviewed 30 Sep, passport carried over"),
    consent: done("Accepted 11 Oct"),
    response: { state: "action", status: "Awaiting Candidate", detail: "Ibrahim shared his intention on 12 Oct" },
  }),
  decision: { outcome: "approved", when: "29 Sep" },
  form: { status: "submitted", submittedOn: "30 Sep" },
  next: {
    tone: "action",
    status: "Awaiting Candidate",
    title: "Respond to Ibrahim’s proposal",
    body: "Ibrahim formally shared his intention with you on 12 Oct. Your checks are complete, so you can now record your response. Take the time you need to pray it through.",
    primary: { label: "Record your response", href: "/portal/proposal", icon: "heart" },
    secondary: { label: "Talk to your counsellor", href: "/portal/messages" },
    footnote: "Your response is final for this proposal and is shared with Ibrahim through the department.",
  },
  checks: [
    { label: "Pastor Michael Ade", meta: "Referred you on 24 Sep", tone: "ok", state: "done" },
    { label: "Initial counsellor meeting", meta: "Held 29 Sep", tone: "ok", state: "done" },
    { label: "Approval to proceed", meta: "Approved 29 Sep", tone: "ok", state: "done" },
  ],
  appointment: {
    status: "completed",
    kind: "Initial counsellor meeting",
    day: "29",
    month: "Sep",
    weekday: "Mon",
    dateLabel: "Monday 29 September",
    time: "14:00 to 14:45",
    mode: "Video call",
    with: "Sis. Ngozi Okafor",
  },
  identity: { status: "verified", docType: "International passport", when: "March 2025", note: "Carried over from your profile" },
  consent: {
    status: "accepted",
    versions: [{ version: 1, fileName: "consent-letter-yusuf.pdf", uploaded: "9 Oct, 08:30", status: "Accepted" }],
  },
  updates: [
    { icon: "heart", tone: "info", title: "A proposal is waiting for your response", body: "Ibrahim shared his intention and linked his proposal with code K7Q-4MZ.", when: "Sun 12 Oct, 17:02" },
    { icon: "check", tone: "ok", title: "Consent letter accepted", body: "Reviewed by Sis. Ngozi Okafor.", when: "Sat 11 Oct, 10:14" },
    { icon: "check", tone: "ok", title: "Approved to proceed", body: "After your initial meeting with Sis. Ngozi Okafor.", when: "Mon 29 Sep, 14:50" },
    { icon: "check", tone: "ok", title: "Your Pastor referred you", body: "Pastor Michael Ade referred you to the Marriage Counsellor.", when: "Wed 24 Sep, 09:30" },
  ],
  messages: [
    { id: "m1", from: "counsellor", author: "Sis. Ngozi Okafor", body: "Welcome back, Zainab. Your new proposal has its own reference, APP-26-0397. Nothing from your earlier proposal carries into this one.", when: "22 Sep, 12:00" },
    { id: "m2", from: "system", author: "Portal", body: "Your consent letter has been accepted.", when: "11 Oct, 10:14" },
    { id: "m3", from: "counsellor", author: "Sis. Ngozi Okafor", body: "Ibrahim has linked his proposal to yours. There’s no rush to respond. If you’d like to talk anything through first, I’m here.", when: "12 Oct, 17:30" },
  ],
  unread: 1,
  proposal: { kind: "respond", partnerFirstName: "Ibrahim", code: "K7Q-4MZ", sharedOn: "Sunday 12 October", caseRef: "PC-26-0118" },
  history: [
    {
      ref: "APP-25-0212",
      started: "March 2025",
      closed: "May 2025",
      outcome: "Closed: you declined",
      tone: "neutral",
      summary: "This proposal was closed when you declined it. It stays in your history, and nothing from it carried into your current proposal.",
    },
  ],
};

/* ---------------- Kunle: in counselling, wedding date confirmed ---------------- */

const KUNLE_WEDDING = "2026-12-05";
const kunleMilestones = weddingMilestones(KUNLE_WEDDING);

const kunle: Persona = {
  id: "kunle",
  name: "Kunle Ajayi",
  firstName: "Kunle",
  gender: "brother",
  profileRef: "FD-4R7B2Y",
  proposalRef: "APP-26-0350",
  email: "kunle.ajayi@example.com",
  phone: "+234 805 555 0124",
  dob: "4 August 1993",
  church: "Ikeja Central",
  zone: "Ikeja Zone",
  area: "Lagos Area",
  registered: "4 Aug 2026",
  profileConfirmed: "4 Aug 2026",
  overallStatus: { label: "In Progress", tone: "info" },
  counsellor,
  pastor: {
    name: "Pastor Samuel Adeyemi",
    church: "Ikeja Central",
    status: "Referred you on 6 Aug",
    tone: "ok",
    referral: { state: "referred", linkSent: "4 Aug, 21:00", opened: "5 Aug, 07:00", referredOn: "6 Aug, 08:30" },
  },
  stages: buildJourney("brother", {
    pastor: done("Pastor Samuel Adeyemi referred you on 6 Aug"),
    meeting: done("Held 12 Aug"),
    decision: done("Approved to proceed on 12 Aug"),
    form: done("Submitted 14 Aug"),
    consent: done("Accepted 25 Aug"),
    intention: done("Confirmed 30 Aug"),
    response: done("Bisi accepted on 19 Sep"),
    couple: done("Held together on 24 Sep"),
    nuclear: done("Your letter was approved on 30 Sep"),
    date: done(`Saturday ${formatDay(KUNLE_WEDDING, { day: "numeric", month: "long", year: "numeric" })}, confirmed on the church calendar`),
    counselling: { state: "waiting", status: "In Progress", detail: "Session 2 of 5 tomorrow" },
    formC: { state: "waiting", status: "Upcoming", detail: `Due ${formatDay(kunleMilestones.formC)}; the counsellor sends it`, waitingOn: "Sis. Ngozi Okafor" },
    attire: { state: "locked", lockReason: `Videos due by ${formatDay(kunleMilestones.attire)}.` },
    announcements: {
      state: "locked",
      lockReason: `Sundays ${kunleMilestones.announcementSundays.map((d) => formatDay(d, { day: "numeric", month: "short" })).join(", ")}.`,
    },
  }),
  decision: { outcome: "approved", when: "12 Aug" },
  form: { status: "submitted", submittedOn: "14 Aug" },
  weddingDate: KUNLE_WEDDING,
  partner: { name: "Bisi Martins", firstName: "Bisi" },
  nuclear: { heldOn: "Saturday 27 September", letter: "Approved" },
  dateChoice: { status: "Confirmed", date: KUNLE_WEDDING },
  formC: {},
  attire: [
    { item: "Bride’s gown", by: "sister", status: "Pending Submission" },
    { item: "Groom’s suit", by: "brother", status: "Pending Submission" },
    { item: "Chief bridesmaid’s outfit", by: "sister", status: "Pending Submission" },
  ],
  next: {
    tone: "info",
    status: "Scheduled",
    title: "Counselling session 2: Communication and conflict",
    body: "Tomorrow, Thursday 16 October at 11:00, at the Ikeja Zone Family Office with Bisi and Sis. Ngozi Okafor.",
    primary: { label: "View your counselling plan", href: "/portal/counselling", icon: "calendar" },
    secondary: { label: "Message your counsellor", href: "/portal/messages" },
    footnote: "Both of you need to attend each session for it to count.",
  },
  checks: [
    { label: "Pastor Samuel Adeyemi", meta: "Referred you on 6 Aug", tone: "ok", state: "done" },
    { label: "Initial counsellor meeting", meta: "Held 12 Aug", tone: "ok", state: "done" },
    { label: "Approval to proceed", meta: "Approved 12 Aug", tone: "ok", state: "done" },
  ],
  appointment: {
    status: "scheduled",
    kind: "Counselling session 2",
    day: "16",
    month: "Oct",
    weekday: "Thu",
    dateLabel: "Thursday 16 October",
    time: "11:00 to 12:15",
    mode: "In person",
    location: "Ikeja Zone Family Office, 14 Allen Avenue",
    with: "Sis. Ngozi Okafor",
  },
  identity: { status: "verified", docType: "Driver’s licence", when: "6 Aug" },
  consent: {
    status: "accepted",
    versions: [{ version: 1, fileName: "consent-ajayi.pdf", uploaded: "22 Aug, 21:10", status: "Accepted" }],
  },
  updates: [
    { icon: "calendar", tone: "info", title: "Session 2 confirmed", body: "Thu 16 Oct at 11:00, Ikeja Zone Family Office.", when: "Mon 6 Oct, 09:00" },
    { icon: "check", tone: "ok", title: "Session 1 signed off", body: "Foundations of a Christian marriage.", when: "Thu 2 Oct, 13:10" },
    { icon: "calendar", tone: "ok", title: "Wedding date confirmed", body: "Saturday 5 December 2026, on the church calendar.", when: "Thu 2 Oct, 12:30" },
    { icon: "heart", tone: "ok", title: "Bisi accepted your proposal", body: "You booked your couple appointment together.", when: "Fri 19 Sep, 18:45" },
  ],
  messages: [
    { id: "m1", from: "counsellor", author: "Sis. Ngozi Okafor", body: "Congratulations to you both. Our counselling plan has five sessions. I’ll confirm each date here.", when: "19 Sep, 19:00" },
    { id: "m2", from: "system", author: "Portal", body: "Session 2 is confirmed for Thursday 16 October at 11:00.", when: "6 Oct, 09:00" },
  ],
  unread: 0,
  proposal: { kind: "active", partnerFirstName: "Bisi", caseRef: "PC-26-0102", acceptedOn: "19 September" },
  history: [],
  sessions: [
    { title: "Foundations of a Christian marriage", description: "Covenant, roles and expectations.", status: "completed", when: "Thu 2 Oct, 11:00", note: "Signed off by Sis. Ngozi Okafor. Both attended." },
    { title: "Communication and conflict", description: "Listening well and resolving disagreements.", status: "scheduled", when: "Thu 16 Oct, 11:00", where: "Ikeja Zone Family Office" },
    { title: "Finances and stewardship", description: "Budgeting, giving and shared decisions.", status: "not_scheduled" },
    { title: "Family, in-laws and expectations", description: "Building a new household with both families.", status: "not_scheduled" },
    { title: "Final review and sign-off", description: "Your counsellor confirms the plan is complete.", status: "not_scheduled" },
  ],
};

/* ---------------- Yemi: books her place at the couple appointment ---------------- */

const outline: Session[] = [
  { title: "Foundations of a Christian marriage", description: "Covenant, roles and expectations.", status: "not_scheduled" },
  { title: "Communication and conflict", description: "Listening well and resolving disagreements.", status: "not_scheduled" },
  { title: "Finances and stewardship", description: "Budgeting, giving and shared decisions.", status: "not_scheduled" },
  { title: "Family, in-laws and expectations", description: "Building a new household with both families.", status: "not_scheduled" },
  { title: "Final review and sign-off", description: "Your counsellor confirms the programme is complete.", status: "not_scheduled" },
];

const yemi: Persona = {
  id: "yemi",
  name: "Yemi Coker",
  firstName: "Yemi",
  gender: "sister",
  profileRef: "FD-5D2W7K",
  proposalRef: "APP-26-0377",
  email: "yemi.coker@example.com",
  phone: "+234 802 555 0147",
  dob: "18 May 1997",
  church: "Ogba",
  zone: "Ikeja Zone",
  area: "Lagos Area",
  registered: "21 Aug 2026",
  profileConfirmed: "21 Aug 2026",
  overallStatus: { label: "In Progress", tone: "info" },
  counsellor,
  pastor: {
    name: "Pastor Grace Bello",
    church: "Ogba",
    status: "Referred you on 23 Aug",
    tone: "ok",
    referral: { state: "referred", linkSent: "21 Aug, 19:00", opened: "22 Aug, 08:10", referredOn: "23 Aug, 10:00" },
  },
  partner: { name: "Dayo Fashola", firstName: "Dayo" },
  stages: buildJourney("sister", {
    pastor: done("Pastor Grace Bello referred you on 23 Aug"),
    meeting: done("Held 28 Aug"),
    decision: done("Approved to proceed on 28 Aug"),
    form: done("Submitted 30 Aug"),
    consent: done("Accepted 10 Sep"),
    response: done("You accepted Dayo’s proposal on 11 Oct"),
    couple: { state: "action", status: STATUS.appointmentRequired, detail: "Dayo has booked Fri 24 Oct. Book your place." },
  }),
  decision: { outcome: "approved", when: "28 Aug" },
  form: { status: "submitted", submittedOn: "30 Aug" },
  next: {
    tone: "action",
    status: STATUS.appointmentRequired,
    title: "Book your place at the couple appointment",
    body: "You and Dayo meet Sis. Ngozi Okafor together. Dayo has booked Friday 24 October at 15:00. Book your place at the same time, or suggest another.",
    primary: { label: "Book your place", href: "/portal/appointment", icon: "calendar" },
    secondary: { label: "Message your counsellor", href: "/portal/messages" },
    footnote: "Each of you books your own place, so the counsellor knows you’re both coming.",
  },
  checks: [
    { label: "Pastor Grace Bello", meta: "Referred you on 23 Aug", tone: "ok", state: "done" },
    { label: "Initial counsellor meeting", meta: "Held 28 Aug", tone: "ok", state: "done" },
    { label: "Approval to proceed", meta: "Approved 28 Aug", tone: "ok", state: "done" },
  ],
  appointment: {
    status: "required",
    kind: "Couple appointment",
    with: "Sis. Ngozi Okafor",
    couple: { partner: "Dayo", partnerBooked: true, partnerSlot: "c2", youBooked: false },
  },
  identity: { status: "verified", docType: "National ID card", when: "1 Sep" },
  consent: { status: "accepted", versions: [{ version: 1, fileName: "consent-coker.pdf", uploaded: "8 Sep, 20:15", status: "Accepted" }] },
  updates: [
    { icon: "calendar", tone: "info", title: "Dayo booked the couple appointment", body: "Friday 24 October at 15:00. Book your place too.", when: "Tue 14 Oct, 19:30" },
    { icon: "heart", tone: "ok", title: "You accepted Dayo’s proposal", body: "Your next step is the couple appointment.", when: "Sat 11 Oct, 12:00" },
  ],
  messages: [
    { id: "m1", from: "counsellor", author: "Sis. Ngozi Okafor", body: "Congratulations to you both. Please each book your place at our couple appointment.", when: "11 Oct, 13:00" },
  ],
  unread: 0,
  proposal: { kind: "active", partnerFirstName: "Dayo", caseRef: "PC-26-0121", acceptedOn: "11 October" },
  history: [],
};

/* ---------------- Seyi: nuclear introduction held, letter to send ---------------- */

const seyi: Persona = {
  ...yemi,
  id: "seyi",
  name: "Seyi Ogunleye",
  firstName: "Seyi",
  gender: "brother",
  profileRef: "FD-2R5V8C",
  proposalRef: "APP-26-0371",
  email: "seyi.ogunleye@example.com",
  phone: "+234 806 555 0133",
  dob: "2 February 1994",
  church: "Maryland",
  registered: "18 Aug 2026",
  profileConfirmed: "18 Aug 2026",
  pastor: {
    name: "Pastor John Ojo",
    church: "Maryland",
    status: "Referred you on 20 Aug",
    tone: "ok",
    referral: { state: "referred", linkSent: "18 Aug, 20:00", opened: "19 Aug, 07:30", referredOn: "20 Aug, 09:00" },
  },
  partner: { name: "Toyin Bakare", firstName: "Toyin" },
  stages: buildJourney("brother", {
    pastor: done("Pastor John Ojo referred you on 20 Aug"),
    meeting: done("Held 25 Aug"),
    decision: done("Approved to proceed on 25 Aug"),
    form: done("Submitted 27 Aug"),
    consent: done("Accepted 2 Sep"),
    intention: done("Shared on 6 Sep"),
    response: done("Toyin accepted on 27 Sep"),
    couple: done("Held together on 9 Oct"),
    nuclear: { state: "action", status: "Letter to send", detail: "Introduction held Sat 11 Oct. Send your letter." },
  }),
  decision: { outcome: "approved", when: "25 Aug" },
  form: { status: "submitted", submittedOn: "27 Aug" },
  nuclear: { heldOn: "Saturday 11 October", letter: "Not Submitted" },
  next: {
    tone: "action",
    status: "Letter to send",
    title: "Send your letter to the Marriage Counsellor",
    body: "Your nuclear introduction with Toyin’s family was held on Saturday 11 October. Write a short letter to Sis. Ngozi Okafor saying when it took place and who attended.",
    primary: { label: "Upload your letter", href: "/portal/wedding", icon: "upload" },
    secondary: { label: "Ask a question", href: "/portal/messages" },
    footnote: "Once the counsellor approves it, you and Toyin choose your wedding date from the church calendar.",
  },
  checks: [
    { label: "Pastor John Ojo", meta: "Referred you on 20 Aug", tone: "ok", state: "done" },
    { label: "Initial counsellor meeting", meta: "Held 25 Aug", tone: "ok", state: "done" },
    { label: "Approval to proceed", meta: "Approved 25 Aug", tone: "ok", state: "done" },
  ],
  appointment: {
    status: "completed",
    kind: "Couple appointment",
    day: "9",
    month: "Oct",
    weekday: "Thu",
    dateLabel: "Thursday 9 October",
    time: "11:00 to 12:00",
    mode: "In person",
    location: "Ikeja Zone Family Office, 14 Allen Avenue",
    with: "Sis. Ngozi Okafor",
    couple: { partner: "Toyin", partnerBooked: true, youBooked: true },
  },
  identity: { status: "verified", docType: "International passport", when: "28 Aug" },
  consent: { status: "accepted", versions: [{ version: 1, fileName: "consent-ogunleye.pdf", uploaded: "31 Aug, 18:00", status: "Accepted" }] },
  updates: [
    { icon: "check", tone: "ok", title: "Nuclear introduction held", body: "With Toyin’s family. Your letter to the counsellor is next.", when: "Sat 11 Oct, 18:00" },
    { icon: "check", tone: "ok", title: "Couple appointment held", body: "You both attended.", when: "Thu 9 Oct, 12:05" },
  ],
  messages: [
    { id: "m1", from: "counsellor", author: "Sis. Ngozi Okafor", body: "Thank you both for coming in. After your nuclear introduction, please send me your letter here in the portal.", when: "9 Oct, 12:30" },
  ],
  proposal: { kind: "active", partnerFirstName: "Toyin", caseRef: "PC-26-0097", acceptedOn: "27 September" },
};

/* ---------------- Tobi: letter approved, choosing the wedding date ---------------- */

const tobi: Persona = {
  ...seyi,
  id: "tobi",
  name: "Tobi Ogundipe",
  firstName: "Tobi",
  profileRef: "FD-7C4J1Q",
  proposalRef: "APP-26-0352",
  email: "tobi.ogundipe@example.com",
  phone: "+234 803 555 0175",
  dob: "11 June 1992",
  church: "Ikeja Central",
  registered: "6 Aug 2026",
  profileConfirmed: "6 Aug 2026",
  pastor: {
    name: "Pastor Samuel Adeyemi",
    church: "Ikeja Central",
    status: "Referred you on 8 Aug",
    tone: "ok",
    referral: { state: "referred", linkSent: "6 Aug, 20:00", opened: "7 Aug, 07:30", referredOn: "8 Aug, 09:00" },
  },
  partner: { name: "Funmi Alade", firstName: "Funmi" },
  stages: buildJourney("brother", {
    pastor: done("Pastor Samuel Adeyemi referred you on 8 Aug"),
    meeting: done("Held 13 Aug"),
    decision: done("Approved to proceed on 13 Aug"),
    form: done("Submitted 15 Aug"),
    consent: done("Accepted 22 Aug"),
    intention: done("Shared on 26 Aug"),
    response: done("Funmi accepted on 14 Sep"),
    couple: done("Held together on 26 Sep"),
    nuclear: done("Your letter was approved on 13 Oct"),
    date: { state: "action", status: "Choose a Date", detail: "From the church calendar" },
    counselling: { state: "waiting", status: "Starting", detail: "Session 1 on Thu 30 Oct" },
  }),
  decision: { outcome: "approved", when: "13 Aug" },
  form: { status: "submitted", submittedOn: "15 Aug" },
  nuclear: { heldOn: "Saturday 4 October", letter: "Approved" },
  dateChoice: { status: "Choose" },
  next: {
    tone: "action",
    status: "Choose a Date",
    title: "Choose your wedding date",
    body: "Your letter has been approved and counselling is about to begin. Pick a date from the church calendar with Funmi. Every other wedding milestone is worked out from it.",
    primary: { label: "Open the church calendar", href: "/portal/wedding", icon: "calendar" },
    secondary: { label: "See your counselling programme", href: "/portal/counselling" },
    footnote: "Dates already taken, or kept for church events, can’t be chosen.",
  },
  checks: [
    { label: "Pastor Samuel Adeyemi", meta: "Referred you on 8 Aug", tone: "ok", state: "done" },
    { label: "Initial counsellor meeting", meta: "Held 13 Aug", tone: "ok", state: "done" },
    { label: "Approval to proceed", meta: "Approved 13 Aug", tone: "ok", state: "done" },
  ],
  appointment: {
    status: "scheduled",
    kind: "Counselling session 1",
    day: "30",
    month: "Oct",
    weekday: "Thu",
    dateLabel: "Thursday 30 October",
    time: "11:00 to 12:15",
    mode: "In person",
    location: "Ikeja Zone Family Office, 14 Allen Avenue",
    with: "Sis. Ngozi Okafor",
  },
  identity: { status: "verified", docType: "National ID card", when: "16 Aug" },
  consent: { status: "accepted", versions: [{ version: 1, fileName: "consent-ogundipe.pdf", uploaded: "20 Aug, 19:00", status: "Accepted" }] },
  updates: [
    { icon: "check", tone: "ok", title: "Your letter was approved", body: "You can now choose your wedding date.", when: "Mon 13 Oct, 10:00" },
    { icon: "calendar", tone: "info", title: "Counselling session 1 booked", body: "Thu 30 Oct at 11:00.", when: "Mon 13 Oct, 10:05" },
  ],
  messages: [
    { id: "m1", from: "counsellor", author: "Sis. Ngozi Okafor", body: "Your letter is approved, thank you. Please choose a wedding date with Funmi before our first counselling session.", when: "13 Oct, 10:10" },
  ],
  proposal: { kind: "active", partnerFirstName: "Funmi", caseRef: "PC-26-0104", acceptedOn: "14 September" },
  sessions: outline.map((x, i) => (i === 0 ? { ...x, status: "scheduled", when: "Thu 30 Oct, 11:00", where: "Ikeja Zone Family Office" } : x)),
};

/* ---------------- Ronke: wedding in three weeks, attire due ---------------- */

const RONKE_WEDDING = "2026-11-07";
/** Form C went out for the original date; a later change of date doesn't undo it. */
const RONKE_FORM_C_SENT = weddingMilestones(RONKE_WEDDING).formC;

/** Ronke's portal, worked out from her wedding date, so a date the counsellor changes shows here too. */
function makeRonke(wedding: string, change?: { from: string; reason: string }): Persona {
  const ronkeMilestones = weddingMilestones(wedding);
  const longDate = formatDay(wedding, { weekday: "long", day: "numeric", month: "long", year: "numeric" });
  const attireLong = formatDay(ronkeMilestones.attire, { weekday: "long", day: "numeric", month: "long" });
  const persona: Persona = {
  ...yemi,
  id: "ronke",
  name: "Ronke Bello",
  firstName: "Ronke",
  profileRef: "FD-4T7H2L",
  proposalRef: "APP-26-0301",
  email: "ronke.bello@example.com",
  phone: "+234 809 555 0188",
  dob: "14 April 1995",
  registered: "4 Jun 2026",
  profileConfirmed: "4 Jun 2026",
  partner: { name: "Wale Adisa", firstName: "Wale" },
  stages: buildJourney("sister", {
    pastor: done("Pastor Grace Bello referred you on 6 Jun"),
    meeting: done("Held 11 Jun"),
    decision: done("Approved to proceed on 11 Jun"),
    form: done("Submitted 13 Jun"),
    consent: done("Accepted 20 Jun"),
    response: done("You accepted Wale’s proposal on 2 Jul"),
    couple: done("Held together on 10 Jul"),
    nuclear: done("Wale’s letter was approved on 25 Jul"),
    date: done(change ? `${longDate}, confirmed (moved from ${change.from})` : `${longDate}, confirmed on the church calendar`),
    counselling: { state: "waiting", status: "In Progress", detail: "Session 5 of 5 on Wed 22 Oct" },
    formC: done(`Sent ${formatDay(RONKE_FORM_C_SENT)}`),
    attire: { state: "action", status: "Under Review", detail: `1 of 3 approved; due ${formatDay(ronkeMilestones.attire)}` },
    announcements: { state: "waiting", status: "Scheduled", detail: `Starts Sunday ${formatDay(ronkeMilestones.announcementSundays[0], { day: "numeric", month: "short" })}` },
  }),
  decision: { outcome: "approved", when: "11 Jun" },
  form: { status: "submitted", submittedOn: "13 Jun" },
  nuclear: { heldOn: "Saturday 19 July", letter: "Approved" },
  dateChoice: { status: "Confirmed", date: wedding },
  weddingDate: wedding,
  formC: { sentOn: formatDay(RONKE_FORM_C_SENT) },
  attire: [
    { item: "Bride’s gown", by: "sister", status: "Under Review", when: "Yesterday, 19:12" },
    { item: "Groom’s suit", by: "brother", status: "Approved", when: "13 Oct" },
    { item: "Chief bridesmaid’s outfit", by: "sister", status: "Pending Submission" },
  ],
  next: {
    tone: "action",
    status: `Due ${formatDay(ronkeMilestones.attire)}`,
    due: formatDay(ronkeMilestones.attire),
    title: "Upload the chief bridesmaid’s outfit video",
    body: `Attire videos are due three weeks before your wedding, on ${attireLong}. Your gown is with Sis. Ngozi Okafor and Wale’s suit is approved.`,
    primary: { label: "Upload the video", href: "/portal/wedding#attire", icon: "upload" },
    secondary: { label: "See your announcement dates", href: "/portal/wedding#announcements" },
    footnote: "Your announcement Sundays are fixed by your wedding date and don’t change if attire is late.",
  },
  checks: [
    { label: "Pastor Grace Bello", meta: "Referred you on 6 Jun", tone: "ok", state: "done" },
    { label: "Initial counsellor meeting", meta: "Held 11 Jun", tone: "ok", state: "done" },
    { label: "Approval to proceed", meta: "Approved 11 Jun", tone: "ok", state: "done" },
  ],
  appointment: {
    status: "scheduled",
    kind: "Counselling session 5",
    day: "22",
    month: "Oct",
    weekday: "Wed",
    dateLabel: "Wednesday 22 October",
    time: "17:00 to 18:15",
    mode: "Video call",
    with: "Sis. Ngozi Okafor",
  },
  identity: { status: "verified", docType: "National ID card", when: "14 Jun" },
  consent: { status: "accepted", versions: [{ version: 1, fileName: "consent-bello.pdf", uploaded: "18 Jun, 20:00", status: "Accepted" }] },
  updates: [
    { icon: "check", tone: "ok", title: "Groom’s suit approved", body: "Reviewed by Sis. Ngozi Okafor.", when: "Mon 13 Oct, 10:00" },
    { icon: "mail", tone: "info", title: "Wedding formalities notice", body: "Four Sundays to go. Your counsellor and Pastor have been told too.", when: "Sun 11 Oct, 08:00" },
    { icon: "file", tone: "ok", title: "Form C sent", body: "For the Marriage Registry. Check your email.", when: `Sat ${formatDay(RONKE_FORM_C_SENT, { day: "numeric", month: "short" })}, 09:00` },
  ],
  messages: [
    { id: "m1", from: "counsellor", author: "Sis. Ngozi Okafor", body: "Form C is on its way to you both by email. Please take it to the Marriage Registry.", when: "26 Sep, 09:05" },
  ],
  unread: 0,
  proposal: { kind: "active", partnerFirstName: "Wale", caseRef: "PC-26-0064", acceptedOn: "2 July" },
  history: [],
  sessions: outline.map((x, i) => (i < 4 ? { ...x, status: "completed", note: "Signed off. Both attended." } : { ...x, status: "scheduled", when: "Wed 22 Oct, 17:00", where: "Video call" })),
};
  if (!change) return persona;
  const sundays = ronkeMilestones.announcementSundays.map((d) => formatDay(d, { day: "numeric", month: "short" })).join(", ");
  return {
    ...persona,
    updates: [{ icon: "calendar", tone: "info", title: "Your wedding date has changed", body: `Now ${longDate}, moved from ${change.from}. Every date on your Wedding page has moved with it.`, when: "Today" }, ...persona.updates],
    messages: [
      ...persona.messages,
      { id: "m-date", from: "counsellor", author: "Sis. Ngozi Okafor", body: `Your wedding date has changed to ${longDate}. Form C stays sent, and anything already approved stays approved. Your new dates: attire videos by ${formatDay(ronkeMilestones.attire)}, and announcements on ${sundays}.`, when: "Today" },
    ],
    unread: persona.unread + 1,
  };
}

const ronke = makeRonke(RONKE_WEDDING);

/** Personas whose wedding date the counsellor can change in the demo, by proposal case. */
export const rebuildForWeddingDate: Partial<Record<PersonaId, (wedding: string, change: { from: string; reason: string }) => Persona>> = { ronke: makeRonke };

export const personas: Record<PersonaId, Persona> = { new: femi, funke, chiamaka, adaeze, tunde, daniel, zainab, yemi, seyi, tobi, kunle, ronke };
export const personaIds = Object.keys(personas) as PersonaId[];
