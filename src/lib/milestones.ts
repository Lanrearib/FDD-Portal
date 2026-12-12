/*
  Date-driven milestones, all anchored on the confirmed wedding date (Update v2, §5).

  - Form C:            six weeks (42 days) before the wedding.
  - Attire:            about three weeks (21 days) before the wedding.
  - Announcements:     the three Sundays immediately before the wedding; the third (final) is the
                       Sunday immediately before the wedding day.
  - Formalities:       four Sundays before the wedding, notify the counsellor, Pastor and couple.
  - Worship reminder:  the Friday and the Saturday immediately before the first announcement Sunday.

  Dates are plain calendar days ("YYYY-MM-DD") so time zones never shift them.
*/

export type ISODay = string;

export interface WeddingMilestones {
  wedding: ISODay;
  formC: ISODay;
  attire: ISODay;
  formalitiesNotice: ISODay;
  worshipReminders: [ISODay, ISODay];
  announcementSundays: [ISODay, ISODay, ISODay];
}

const DAY = 86_400_000;

function toTime(day: ISODay) {
  const [y, m, d] = day.split("-").map(Number);
  return Date.UTC(y, m - 1, d);
}

function toDay(t: number): ISODay {
  return new Date(t).toISOString().slice(0, 10);
}

export const addDays = (day: ISODay, n: number) => toDay(toTime(day) + n * DAY);

/** 0 = Sunday … 6 = Saturday */
export const weekday = (day: ISODay) => new Date(toTime(day)).getUTCDay();

/** The last Sunday strictly before the given day. */
export function sundayBefore(day: ISODay): ISODay {
  const back = weekday(day) === 0 ? 7 : weekday(day);
  return addDays(day, -back);
}

export function weddingMilestones(wedding: ISODay): WeddingMilestones {
  const final = sundayBefore(wedding);
  const first = addDays(final, -14);
  return {
    wedding,
    formC: addDays(wedding, -42),
    attire: addDays(wedding, -21),
    formalitiesNotice: addDays(first, -7),
    worshipReminders: [addDays(first, -2), addDays(first, -1)],
    announcementSundays: [first, addDays(final, -7), final],
  };
}

/** Whole days from `from` to `to` (negative when `to` is earlier). */
export const daysBetween = (from: ISODay, to: ISODay) => Math.round((toTime(to) - toTime(from)) / DAY);

export function formatDay(day: ISODay, opts: Intl.DateTimeFormatOptions = { weekday: "short", day: "numeric", month: "short" }) {
  return new Intl.DateTimeFormat("en-GB", { ...opts, timeZone: "UTC" }).format(new Date(toTime(day)));
}

/** The prototype’s “today”, shared by every mock screen. */
export const MOCK_TODAY: ISODay = "2026-10-15";

export type PlanStatus = "Done" | "Today" | "Upcoming";

export interface PlanItem {
  key: string;
  label: string;
  date: ISODay;
  /** Who is told, for notices and reminders (Update v2 §5). */
  notify?: string;
  status: PlanStatus;
}

const statusOn = (date: ISODay, today: ISODay): PlanStatus => {
  const d = daysBetween(today, date);
  return d < 0 ? "Done" : d === 0 ? "Today" : "Upcoming";
};

/**
 * Announcement management (Update v2 §2.1 step 15, §3, §5): triggered by the confirmed wedding date
 * alone. Attire is deliberately not an input, so late attire can never move these dates.
 */
export function announcementPlan(wedding: ISODay, today: ISODay = MOCK_TODAY) {
  const m = weddingMilestones(wedding);
  const items: PlanItem[] = [
    { key: "formalities", label: "Wedding formalities notice", date: m.formalitiesNotice, notify: "Counsellor, Pastor and the couple" },
    { key: "worship-fri", label: "Worship reminder", date: m.worshipReminders[0], notify: "Counsellor" },
    { key: "worship-sat", label: "Worship reminder", date: m.worshipReminders[1], notify: "Counsellor" },
    ...m.announcementSundays.map((d, i) => ({ key: `sunday-${i + 1}`, label: `Announcement ${i + 1} of 3`, date: d, notify: "Read in church" })),
    { key: "wedding", label: "Wedding day", date: wedding },
  ].map((x) => ({ ...x, status: statusOn(x.date, today) }));
  const [first, , last] = m.announcementSundays;
  const overall =
    daysBetween(today, first) > 0 ? "Scheduled" : daysBetween(today, last) >= 0 ? "In Progress" : "Completed";
  return { start: first, end: last, weeks: 3, items, status: overall as "Scheduled" | "In Progress" | "Completed" };
}

export type AttireStatus = "Pending Submission" | "Submitted" | "Under Review" | "Approved" | "Correction Required";

/** Attire is overdue once the due date has passed and any item is not yet approved. It is only a flag. */
export function attireOverdue(wedding: ISODay, statuses: AttireStatus[], today: ISODay = MOCK_TODAY): boolean {
  return daysBetween(today, weddingMilestones(wedding).attire) < 0 && statuses.some((s) => s !== "Approved");
}
