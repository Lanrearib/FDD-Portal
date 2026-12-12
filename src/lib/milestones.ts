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
